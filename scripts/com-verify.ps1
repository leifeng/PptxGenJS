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
#   5. 不做放映（不调用 SlideShowSettings.Run），避免需要交互桌面。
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
  msoAnimEffect → 四族粗分类区间表（D-75 / D-76）。
  本表只存在于本脚本内：不进库代码、不进期望清单。
  口径（Office 15 实测校准，fixture 逐条核对）：
    - 退场效果与入场效果共用 EffectType 数值（fadeOut 与 fadeIn 同为 10），
      只能靠 Effect.Exit（msoTrue = -1）区分 ⇒ Exit 非 0 一律归 'out'；
    - path 族实测 EffectType=137 ⇒ 100..199 归 'path'；
    - attention 族实测 52/59/63/64/75/80/82 ⇒ 52..99 归 'attention'；
    - 0..51 归 'in'（含个别参数化效果 PowerPoint 映射出的 0）；
    - >= 200 未实测 ⇒ 'unknown'（保留原始枚举，绝不猜）。
#>
function Get-EffectFamily {
  param([int]$EffectType, [int]$ExitFlag)
  if ($ExitFlag -ne 0) { return 'out' }
  if ($EffectType -ge 100 -and $EffectType -le 199) { return 'path' }
  if ($EffectType -ge 52 -and $EffectType -le 99) { return 'attention' }
  if ($EffectType -ge 0 -and $EffectType -le 51) { return 'in' }
  return 'unknown'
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
    for ($j = 1; $j -le $sequence.Count; $j++) {
      $effect = $sequence.Item($j)
      $timing = $effect.Timing
      $effectType = [int]$effect.EffectType
      $exitFlag = 0
      try { $exitFlag = [int]$effect.Exit } catch { $exitFlag = 0 }
      $trigger = Get-TriggerName -TriggerType ([int]$timing.TriggerType)
      $targetShape = $false
      try { $targetShape = ($null -ne $effect.Shape) } catch { $targetShape = $false }

      $effects += [ordered]@{
        effectType = $effectType
        family     = (Get-EffectFamily -EffectType $effectType -ExitFlag $exitFlag)
        trigger    = $trigger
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
    $slides += [ordered]@{ index = $i; effects = $effects }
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
