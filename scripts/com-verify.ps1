# =====================================================================
# scripts/com-verify.ps1 —— 用本机真实 PowerPoint（COM）无窗口打开一个
# .pptx，逐页逐效果回读动画时间线，把结果作为【单个 JSON 对象】输出到
# stdout。这是仓内第一个 PowerShell 脚本。
#
# 硬规矩（计划 05-04 / D-41、D-42、D-48、D-55、D-56）：
#   1. 只在 Windows PowerShell 5.1（powershell.exe）下运行，不使用
#      PowerShell 7 专属语法；
#   2. 本脚本对被测文件【只读】：Presentations.Open 以 ReadOnly 打开、
#      WithWindow 传 $false（无窗口，避免弹窗挂死），打开前后比对文件
#      长度与修改时间，发现被改写就在 errors 里记 'file-rewritten'；
#   3. stdout 是唯一数据源：只允许出现一个 JSON 对象（诊断信息一律走
#      stderr），调用方只需 JSON.parse(stdout) 即可得到全部结构化结果；
#   4. 不执行任何动态构造的命令串；外部输入（-PptxPath / -ReportPath）
#      只作为参数与字面量使用；
#   5. 不做放映（不调用 SlideShowSettings.Run），避免需要交互桌面；
#   6. 族判定来自**产物 XML** 的 presetClass（自己解 pptx 读 slideN.xml），
#      不用 EffectType 数值区间启发式（D5-16）。
#
# 用法（一整行写，不用行连续符）：
#   powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/com-verify.ps1 -PptxPath <deck.pptx> [-ReportPath <report.json>] [-Quiet]
#
# 退出码：0 = 成功读到；非 0 = COM 不可用 / 打不开 / 回读抛错（stdout
# 仍会输出 JSON，errors 里带原因）。
# =====================================================================

param(
  [string]$PptxPath,      # 必填：被测 .pptx（缺省时脚本输出 JSON 错误并退出 2，绝不交互询问）
  [string]$ReportPath,    # 可选：把同样的 JSON 另存一份到该路径
  [switch]$Quiet          # 可选：压掉 stderr 诊断行
)

$ErrorActionPreference = 'Stop'

<#
  诊断行只走 stderr（stdout 必须保持为纯 JSON）。
#>
function Write-Diag {
  param([string]$Message)
  if (-not $Quiet) {
    [Console]::Error.WriteLine($Message)
  }
}

<#
  产物 XML 的 presetClass → 四个族名（D5-16 的族判定落点）。
  这 4 项与 src/animations/registry.ts 的 FAMILY_BY_CLASS 逐项一致：
    entr → in / emph → attention / exit → out / path → path。
  这**不是**「第三份族映射表」：仓内已有的两份都是「presetClass + presetID」的
  103 条组合判定表（registry.ts 的注册表条目、generate-fixture.cjs 的
  FAMILY_BY_PRESET_CLASS）；这里只是 D5-16 要求的那一步「class 名字 → 族名」。
  认不出的 class 一律返回 'unknown'（保留原始值，绝不猜）。
#>
function Get-FamilyFromPresetClass {
  param([string]$PresetClass)
  switch ($PresetClass) {
    'entr' { return 'in' }
    'emph' { return 'attention' }
    'exit' { return 'out' }
    'path' { return 'path' }
    default { return 'unknown' }
  }
}

<#
  读一个 zip 条目的全文（读完即释放流与句柄）。
#>
function Read-ZipEntryText {
  param($Entry)
  $stream = $Entry.Open()
  $reader = New-Object System.IO.StreamReader($stream)
  try {
    return $reader.ReadToEnd()
  }
  finally {
    $reader.Dispose()
    $stream.Dispose()
  }
}

<#
  自己解开被测 .pptx，逐页读出 presetClass 序列（D5-16 的落点）。

  口径：
    - 页序 = ppt/presentation.xml 的 sldIdLst（经 ppt/_rels/presentation.xml.rels
      解析到 ppt/slides/slideN.xml）⇒ 与 PowerPoint 的 Slides.Item(i) 对齐；
    - 页内顺序 = slideN.xml 的**文档序**里带 presetClass 的行为节点顺序
      （MainSequence 的顺序与之逐项一致，2026-12-02 实测 14 页 fixture 14/14）；
    - zip 句柄在函数返回前 Dispose ⇒ 不与后面 COM 以只读方式打开的文件句柄冲突。

  @param {string} PptxPath 被测 .pptx 路径
  @returns {object[]} 逐页的 { Index, Classes }；Classes 是该页的 presetClass 序列
#>
function Get-PptxSlideTimingClasses {
  param([string]$PptxPath)
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $pages = @()
  $zip = [System.IO.Compression.ZipFile]::OpenRead($PptxPath)
  try {
    # ── 页序：presentation.xml → rels → slideN.xml ──────────────────────
    $entryNames = @()
    $presEntry = $zip.GetEntry('ppt/presentation.xml')
    $relsEntry = $zip.GetEntry('ppt/_rels/presentation.xml.rels')
    if (($null -ne $presEntry) -and ($null -ne $relsEntry)) {
      $targets = @{}
      $relsXml = Read-ZipEntryText $relsEntry
      foreach ($relMatch in [regex]::Matches($relsXml, '<Relationship\b[^>]*>')) {
        $idMatch = [regex]::Match($relMatch.Value, 'Id="([^"]+)"')
        $targetMatch = [regex]::Match($relMatch.Value, 'Target="([^"]+)"')
        if ($idMatch.Success -and $targetMatch.Success) {
          $targets[$idMatch.Groups[1].Value] = $targetMatch.Groups[1].Value
        }
      }
      $presXml = Read-ZipEntryText $presEntry
      foreach ($sldMatch in [regex]::Matches($presXml, '<p:sldId\b[^>]*>')) {
        $ridMatch = [regex]::Match($sldMatch.Value, 'r:id="([^"]+)"')
        if (-not $ridMatch.Success) { continue }
        $rid = $ridMatch.Groups[1].Value
        if (-not $targets.ContainsKey($rid)) { continue }
        $target = $targets[$rid]
        if ($target.StartsWith('/')) { $target = $target.Substring(1) }
        $entryNames += ('ppt/' + $target)
      }
    }
    # 兜底：presentation.xml 读不出页序时，按 slideN.xml 的编号升序。
    if ($entryNames.Count -eq 0) {
      $numbers = @()
      foreach ($zipEntry in $zip.Entries) {
        $numMatch = [regex]::Match($zipEntry.FullName, '^ppt/slides/slide([0-9]+)[.]xml$')
        if ($numMatch.Success) { $numbers += [int]$numMatch.Groups[1].Value }
      }
      foreach ($number in ($numbers | Sort-Object)) {
        $entryNames += ('ppt/slides/slide' + $number + '.xml')
      }
    }

    # ── 逐页读 presetClass 序列（文档序） ────────────────────────────────
    foreach ($entryName in $entryNames) {
      $classes = @()
      $entry = $zip.GetEntry($entryName)
      if ($null -ne $entry) {
        $xml = Read-ZipEntryText $entry
        foreach ($classMatch in [regex]::Matches($xml, 'presetClass="([^"]+)"')) {
          $classes += $classMatch.Groups[1].Value
        }
      }
      $pages += [pscustomobject]@{ Index = $pages.Count + 1; Classes = $classes }
    }
    return $pages
  }
  finally {
    $zip.Dispose()
  }
}

<#
  TriggerType 原始枚举 → 名字（D-74：翻译只在本脚本做一次）。
  1 = click（单击时）、2 = with（与上一条同时）、3 = after（上一条之后）。
#>
function Get-TriggerName {
  param([int]$TriggerType)
  switch ($TriggerType) {
    1 { return 'click' }
    2 { return 'with' }
    3 { return 'after' }
    default { return 'unknown' }
  }
}

$available = $false
$slides = @()
$errors = @()
$exitCode = 0
$app = $null
$pres = $null
$stopwatch = [System.Diagnostics.Stopwatch]::StartNew()

if ([string]::IsNullOrWhiteSpace($PptxPath)) {
  $errors += 'missing-pptx-path: -PptxPath is required'
  Write-Diag 'ERROR: -PptxPath is required'
  $result = [ordered]@{ available = $false; slides = @(); errors = $errors }
  $json = $result | ConvertTo-Json -Depth 8 -Compress
  Write-Output $json
  exit 2
}

# ── D5-16：族判定改读**产物 XML** 的 presetClass ────────────────────────
# 顺序：先把整份 deck 的逐页 presetClass 序列读完并释放 zip 句柄，**再**开
# PowerPoint —— 避免与被 COM 以只读方式打开的文件句柄互相干扰。
$slideClasses = @()
try {
  $slideClasses = @(Get-PptxSlideTimingClasses -PptxPath $PptxPath)
  Write-Diag ('xml read: slides={0}' -f $slideClasses.Count)
}
catch {
  $errors += ('xml-read-failed: ' + $_.Exception.Message)
  Write-Diag ('ERROR: xml-read-failed: ' + $_.Exception.Message)
}

try {
  # ── 建立 COM 应用（不可用 ⇒ available=false，供调用方判 SKIPPED） ──────
  $app = New-Object -ComObject PowerPoint.Application
  $available = $true
  # ppAlertsNone = 1：否则修复类弹窗会挂死 harness（T-5-07）。
  $app.DisplayAlerts = 1

  if (-not (Test-Path -LiteralPath $PptxPath -PathType Leaf)) {
    throw "pptx not found: $PptxPath"
  }
  $file = Get-Item -LiteralPath $PptxPath
  $beforeLength = $file.Length
  $beforeMtime = $file.LastWriteTimeUtc

  # FileName / ReadOnly / Untitled / WithWindow —— 第 4 个参数必须 $false。
  $pres = $app.Presentations.Open($file.FullName, $true, $false, $false)

  $slideCount = $pres.Slides.Count
  for ($i = 1; $i -le $slideCount; $i++) {
    $slide = $pres.Slides.Item($i)
    $sequence = $slide.TimeLine.MainSequence
    $effects = @()
    $pageErrors = @()
    # 该页的 presetClass 序列（来自产物 XML，按文档序）。
    $pageClasses = @()
    if ($i -le $slideClasses.Count) {
      $pageClasses = @($slideClasses[$i - 1].Classes)
    }
    # XML 的行为节点数与 COM 的效果数必须一一对应，否则不按位置硬配（D5-16）。
    $familyMismatch = ($pageClasses.Count -ne $sequence.Count)
    if ($familyMismatch) {
      $message = ('family-count-mismatch: page ' + $i + ' (xml ' + $pageClasses.Count + ' vs com ' + $sequence.Count + ')')
      $pageErrors += $message
      $errors += $message
      Write-Diag ('WARN: ' + $message)
    }
    for ($j = 1; $j -le $sequence.Count; $j++) {
      $effect = $sequence.Item($j)
      $timing = $effect.Timing
      $effectType = [int]$effect.EffectType
      $trigger = Get-TriggerName -TriggerType ([int]$timing.TriggerType)
      $targetShape = $false
      try { $targetShape = ($null -ne $effect.Shape) } catch { $targetShape = $false }

      # 族来自产物 XML 的 presetClass（D5-16）：不是 EffectType 数值区间。
      $presetClass = ''
      $family = 'unknown'
      if (-not $familyMismatch) {
        $presetClass = [string]$pageClasses[$j - 1]
        $family = Get-FamilyFromPresetClass -PresetClass $presetClass
      }

      $effects += [ordered]@{
        effectType  = $effectType
        presetClass = $presetClass
        family      = $family
        trigger     = $trigger
        timing     = [ordered]@{
          duration         = [double]$timing.Duration          # 秒（XML 毫秒 ÷ 1000）
          triggerDelayTime = [double]$timing.TriggerDelayTime  # 秒
          repeatCount      = [double]$timing.RepeatCount       # 口径由调用方收敛（D-80）
          autoReverse      = [bool]($timing.AutoReverse)       # 原始读数（行为级常常为 0，D-79）
          accelerate       = [double]$timing.Accelerate        # 0–1 浮点（D-84）
          decelerate       = [double]$timing.Decelerate        # 0–1 浮点（D-84）
        }
        targetShape = $targetShape                             # D-62：只判非空
      }
    }
    $slides += [ordered]@{ index = $i; effects = $effects; errors = $pageErrors }
  }

  # ── D-55：被测文件是否被 PowerPoint 改写（长度或 mtime 变了 ⇒ 产物有伤） ──
  $after = Get-Item -LiteralPath $file.FullName
  if ($after.Length -ne $beforeLength -or $after.LastWriteTimeUtc -ne $beforeMtime) {
    $errors += 'file-rewritten'
    Write-Diag 'WARN: file-rewritten — PowerPoint modified the deck during read-back'
  }

  Write-Diag ('opened in {0} ms; slides={1}' -f $stopwatch.ElapsedMilliseconds, $slideCount)
}
catch {
  $exitCode = 1
  $reason = $_.Exception.Message
  if (-not $available) {
    $errors += ('com-unavailable: ' + $reason)
    Write-Diag ('ERROR: com-unavailable: ' + $reason)
  }
  elseif ($null -eq $pres) {
    $errors += ('open-failed: ' + $reason)
    Write-Diag ('ERROR: open-failed: ' + $reason)
  }
  else {
    $errors += ('read-failed: ' + $reason)
    Write-Diag ('ERROR: read-failed: ' + $reason)
  }
}
finally {
  # ── D-56：严格清理，跑完不留 POWERPNT.EXE 残留 ──────────────────────
  if ($null -ne $pres) {
    try { $pres.Close() } catch { Write-Diag ('WARN: Close failed: ' + $_.Exception.Message) }
  }
  if ($null -ne $app) {
    try { $app.Quit() } catch { Write-Diag ('WARN: Quit failed: ' + $_.Exception.Message) }
  }
  if ($null -ne $pres) {
    try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($pres) | Out-Null } catch { }
  }
  if ($null -ne $app) {
    try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null } catch { }
  }
  $pres = $null
  $app = $null
}

# ── stdout：有且只有一个 JSON 对象（D-48） ────────────────────────────────
$result = [ordered]@{
  available = $available
  slides    = $slides
  errors    = $errors
}
$json = $result | ConvertTo-Json -Depth 8 -Compress
Write-Output $json

if (-not [string]::IsNullOrWhiteSpace($ReportPath)) {
  try {
    [System.IO.File]::WriteAllText($ReportPath, $json + [Environment]::NewLine, (New-Object System.Text.UTF8Encoding($false)))
    Write-Diag ('report written: ' + $ReportPath)
  }
  catch {
    Write-Diag ('WARN: report write failed: ' + $_.Exception.Message)
  }
}

exit $exitCode
