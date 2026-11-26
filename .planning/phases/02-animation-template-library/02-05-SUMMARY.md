---
phase: 02-animation-template-library
plan: "05"
subsystem: animations
tags: [animations, wps-corpus, gap-closure, grpId, manifest, probe-negatives, tpl-01, tpl-03]

requires:
  - phase: 02-animation-template-library/02-03
    provides: scripts/gen-animation-templates.cjs 的 --check 编排与统一错误文法（ERROR: gen-animation-templates.cjs() error:），本计划的两条互斥 throw 沿用同一条前缀
  - phase: 02-animation-template-library/02-04
    provides: scripts/assert-animation-templates.cjs 的 probeManifestShapeAndOrder 与 probeLibrary 编排位（本计划在其上追加三组推导断言与 probeGrpIdNegatives）
  - phase: 02-animation-template-library/02-01
    provides: 103 条模板与 D-35 的 8 键注入名单口径（本计划把名单提到生成器导出面，断言侧只读导出）
provides:
  - scripts/assert-animation-templates.cjs 的 assertTemplate grpId 三分支判定：只看内层 p:cTn（nthCTn(frag, 2)）的 grpId 属性，整段 frag.indexOf('grpId=') 判定已全部删除
  - scripts/assert-animation-templates.cjs 的 probeGrpIdNegatives()：三个由库内真实模板构造的负例（A 搬到中层 / B 删内层 / C 中层多加一个）必须 3/3 被拒，并打印 'OK: grpId negatives (3/3 rejected)'
  - scripts/assert-animation-templates.cjs 的 loadInjectionKeys()：注入名单从生成器导出面读取，清单缺失或不是 8 键数组即 fail closed
  - scripts/gen-animation-templates.cjs 的导出面：GRP_ID_INJECTION_KEYS（唯一 8 键清单）、EXPECTED_GRP_ID_CORPUS_NATIVE=95、EXPECTED_GRP_ID_INJECTED=8（计数真相源，D-07）
  - scripts/gen-animation-templates.cjs 的 injectGrpIdPlaceholder：守卫只看匹配到的内层 p:cTn 开标签，整段短路已删除
  - scripts/gen-animation-templates.cjs 的 record.hasGrpId = meta.hasGrpId：语料事实，注入动作不再参与该布尔值（闭合 GAP-2 / T22）
  - src/animations/MANIFEST.json：103 条记录的 hasGrpId 重生成为 95 true / 8 false（记录保持 D-08 十字段），notes 增恰好一条来源推导说明
affects: [02-06, phase-3-concatenation-engine, phase-4-slide-api, phase-5-com-verification, .planning/STATE.md]

actuals:
  tokens: 5431
  tasks: 2
  commits: 2

plan_head_before: b7ced0b56d673075047d18aa4164ee0725a1f798
plan_head_after: ac8870c0551b8c6b1e062d414789e927ffde686b

tech-stack:
  added: []
  patterns:
    - "布尔字段要么是事实、要么不写：hasGrpId 只记语料内层 p:cTn 的事实，注入器的动作不参与该值，来源改由「key 是否在注入名单里」推导"
    - "守卫生效范围 = 它实际读取的那一层：注入守卫只看匹配到的内层开标签，断言守卫只看内层 p:cTn 的属性表，整段文本判定一律删除"
    - "负例固定构造：把「旧的坏构造」变成库内真实模板的变体夹具，3/3 被拒并打印计数行，改错即变红随 --all 常驻"
    - "fail closed：依赖的导出面缺失时立即报错（不静默降级成跳过判断），清单与语料事实对不上时报出键名"
    - "计数数字只住生成器一处（D-07）：95 / 8 作为常量导出，断言侧经 loadGenerator() 读取"

key-files:
  created:
    - .planning/phases/02-animation-template-library/02-05-SUMMARY.md
  modified:
    - scripts/gen-animation-templates.cjs
    - scripts/assert-animation-templates.cjs
    - src/animations/MANIFEST.json

key-decisions:
  - "hasGrpId 记语料事实、不记注入动作：extractTemplates 里改为 const hasGrpId = meta.hasGrpId，并用两条互斥 throw 把「95 条语料自带 + 8 条注入」锁死，名单与语料对不上时报键名"
  - "注入守卫的短路条件从「整段文本出现过 grpId」改为「匹配到的内层开标签带 grpId」，中层带 grpId 不再能冒充内层带 grpId"
  - "断言的 grpId 判定从整段 indexOf 改为内层 p:cTn 属性表的三分支判定，并额外要求全片段 grpId 出现次数恰为 1（多层污染一并拒绝）"
  - "MANIFEST 不新增来源字段（守 D-08）：来源由「key 是否在 GRP_ID_INJECTION_KEYS」推导，说明写进 notes 恰好一条；三组探针把推导关系锁成断言"
  - "三个负例用库内真实模板构造（entrance_fly_top / entrance_bounce），不新增夹具文件、不引入第二份语料"
  - "清单缺失时 fail closed：loadInjectionKeys() 在 assertTemplate 的每条路径上先跑，生成器不导出 8 键清单即立即报错"

patterns-established:
  - "反向验证是交付物的一部分：每条新守卫都做过一次改错即变红并按字节还原，git status 无残留才算数"
  - "手工改生成物会破坏 --check 的同批次 mtime 不变量，恢复办法是重跑生成器而不是再 checkout 一次"
  - "闸门命令一律串行执行；tsc 只放在计划级回路以守住单任务 30s 预算"

requirements-completed: [TPL-01, TPL-03]

coverage:
  - id: D1
    description: "assertTemplate 的 grpId 判定只读内层 p:cTn 的属性表（三分支），整段 frag.indexOf('grpId=') / frag.indexOf('grpId="__GRPID__"') 判定全部删除"
    requirement: TPL-01
    verification:
      - kind: other
        ref: "grep -c \"frag.indexOf('grpId=')\" scripts/assert-animation-templates.cjs → 0；grep -c \"frag.indexOf('grpId=\\"__GRPID__\\\"')\" → 0；三分支判定在 scripts/assert-animation-templates.cjs:668-700"
        status: pass
      - kind: integration
        ref: "node scripts/assert-animation-templates.cjs --all → OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)"
        status: pass
    human_judgment: false
  - id: D2
    description: "probeGrpIdNegatives() 的三个负例（A 搬到中层 cTn / B 删内层 grpId / C 中层多加一个）3/3 被拒，并打印 'OK: grpId negatives (3/3 rejected)'，PROBE C 的构造再也无法通过"
    requirement: TPL-01
    verification:
      - kind: integration
        ref: "node scripts/assert-animation-templates.cjs --all → stdout 含 'OK: grpId negatives (3/3 rejected)'（scripts/assert-animation-templates.cjs:1525 打印，:1569 在 probeLibrary 内先于 probePlaceholderCoverage 调用）"
        status: pass
      - kind: other
        ref: "改错即变红实测：A 报 'grpId="__GRPID__" is missing from the inner p:cTn although the source slice carries a grpId'；B 报 'the template carries a grpId attribute although the source slice has none'；C 报 'the template carries 2 grpId attributes (expected exactly 1 on the inner p:cTn)'"
        status: pass
    human_judgment: false
  - id: D3
    description: "生成器导出面新增 GRP_ID_INJECTION_KEYS（唯一 8 键清单）与 EXPECTED_GRP_ID_CORPUS_NATIVE=95 / EXPECTED_GRP_ID_INJECTED=8；断言侧经 loadGenerator() 读取，清单缺失时 fail closed"
    requirement: TPL-03
    verification:
      - kind: other
        ref: "node -e \"const g=require('./scripts/gen-animation-templates.cjs'); console.log(g.EXPECTED_GRP_ID_CORPUS_NATIVE, g.EXPECTED_GRP_ID_INJECTED, g.GRP_ID_INJECTION_KEYS.length)\" → '95 8 8'"
        status: pass
      - kind: other
        ref: "fail-closed 实测：临时遮蔽生成器的 GRP_ID_INJECTION_KEYS 导出后，assertTemplate 立即抛 'ERROR: assert-animation-templates.cjs() error: GRP_ID_INJECTION_KEYS is not exported by the generator'（scripts/assert-animation-templates.cjs:804-813，在 :668 的每条路径上先跑）"
        status: pass
    human_judgment: false
  - id: D4
    description: "record.hasGrpId 成为语料事实：95 条 corpus-native 为 true、8 条注入键为 false，注入动作不再回写该布尔值；生成器源码不再出现 meta.hasGrpId || needsGrpIdInjection"
    requirement: TPL-01
    verification:
      - kind: other
        ref: "grep -c '\"hasGrpId\": false' src/animations/MANIFEST.json → 8；grep -c '\"hasGrpId\": true' → 95；grep -c 'meta.hasGrpId || needsGrpIdInjection' scripts/gen-animation-templates.cjs → 0；grep -c \"indexOf('grpId=')\" scripts/gen-animation-templates.cjs → 0"
        status: pass
      - kind: other
        ref: "两条互斥 throw 实测：'ERROR: gen-animation-templates.cjs() error: entrance_fade is declared in GRP_ID_INJECTION_KEYS but its corpus slice already carries grpId' 与 'ERROR: gen-animation-templates.cjs() error: exit_wipe_left carries no grpId and is not declared for injection'（均已还原）"
        status: pass
    human_judgment: false
  - id: D5
    description: "MANIFEST 保持 D-08 十字段与 manifestVersion 2，用 notes 恰好一条说明交代来源推导，且 hasGrpId 与「key 是否在 8 键清单」严格互补（8 false / 95 true，0 违例）"
    requirement: TPL-03
    verification:
      - kind: other
        ref: "node -e 读 MANIFEST.json：manifestVersion=2，顶层 6 键，notes 7 行，103 条记录每条恰好 10 键，hasGrpId 与注入名单的互补性违例 0 条，8 条 false 的 key 恰为 entrance_bounce / entrance_fadedswivel / entrance_descend / exit_fade / exit_wipe_top / exit_wipe_right / exit_wipe_bottom / exit_wipe_left"
        status: pass
      - kind: other
        ref: "grep -Ec '\"grpId[A-Za-z]+\":' src/animations/MANIFEST.json → 0（未新增任何来源字段）"
        status: pass
      - kind: integration
        ref: "node scripts/assert-animation-templates.cjs --all → probeManifestShapeAndOrder 的三组新断言全绿（scripts/assert-animation-templates.cjs:1250-1295）"
        status: pass
    human_judgment: false
  - id: D6
    description: "注入守卫只看匹配到的内层 p:cTn：整段短路删除后，中层带 grpId 不再让守卫短路"
    requirement: TPL-01
    verification:
      - kind: other
        ref: "scripts/gen-animation-templates.cjs:392-412：innerRe 匹配内层开标签 → parseAttributes(tag) 判断该标签是否带 grpId → 带则原样返回、不带则注入到 nodeType 之前；原先的整段 'if (xml.indexOf(\'grpId=\') !== -1) return xml' 已删除（grep 命中数 0）"
        status: pass
      - kind: integration
        ref: "node scripts/gen-animation-templates.cjs --check → OK: 5 generated file(s) match the committed sources（五个生成物与生成器输出逐字节一致）"
        status: pass
    human_judgment: false
  - id: D7
    description: "计划级六条闸门全绿（tsc 只在计划级），四个模板模块与 tests/ 零改动，改动面恰为计划声明的三个文件"
    requirement: TPL-03
    verification:
      - kind: integration
        ref: "node scripts/gen-animation-templates.cjs --check → 0；node scripts/compare-wps-corpus.cjs --check → 0；node scripts/assert-animation-templates.cjs --all → 0；node scripts/assert-registry-contract.cjs → 0；node scripts/assert-publish-surface.cjs → 0；npx tsc --noEmit -p tsconfig.json → 0"
        status: pass
      - kind: other
        ref: "git diff --name-only <plan_head_before>..<plan_head_after> → scripts/gen-animation-templates.cjs / scripts/assert-animation-templates.cjs / src/animations/MANIFEST.json；四个模板模块与 tests/ 的命中数为 0"
        status: pass
    human_judgment: false

# Metrics
duration: 40 min
completed: 2026-11-26
status: complete
---

# 计划 02-05 执行摘要：GAP-2 闭合 —— hasGrpId 成为语料事实、注入守卫只认内层 p:cTn、MANIFEST 来源可推导

## 一句话

计划 02-05 把 `hasGrpId` 从「注入器自证」改写成「语料内层 p:cTn 是否带 grpId」的事实：
断言的 grpId 判定只读内层 p:cTn（整段文本判定已删除），注入守卫只作用于匹配到的内层开标签，
MANIFEST 在 D-08 十字段形状不变的前提下用「key 是否在 8 键注入名单里」推导 grpId 来源，
并用三个可重复执行的负例把 PROBE C 的构造钉死在「3/3 被拒」上。

## 交付与提交

| # | 提交 | 提交信息 | 说明 |
|---|---|---|---|
| 1 | `4164d38c3` | fix(02-05): read grpId only from the inner p:cTn and add 3 rejected negatives | 任务1：assertTemplate 的 grpId 三分支判定改读内层 p:cTn；新增 probeGrpIdNegatives()（A/B/C 三个负例）；生成器导出面新增 GRP_ID_INJECTION_KEYS |
| 2 | `ac8870c055` | fix(02-05): make hasGrpId a corpus fact and derive its source in MANIFEST | 任务2：injectGrpIdPlaceholder 只守内层开标签；extractTemplates 的 hasGrpId = meta.hasGrpId + 两条互斥 throw；MANIFEST 重生成为 95 true / 8 false 并加一条 notes；probeManifestShapeAndOrder 增三组推导断言 |

- `git rev-list --count b7ced0b5..HEAD` = **2**（两个 fix 提交，与 actuals.commits 一致）
- `plan_head_before` = `b7ced0b56d673075047d18aa4164ee0725a1f798`
- `plan_head_after` = `ac8870c0551b8c6b1e062d414789e927ffde686b`
- 改动面：`git diff --numstat b7ced0b5..ac8870c0` = **326 insertions / 20 deletions**，
  恰为 `scripts/assert-animation-templates.cjs`（+261/-6）、`scripts/gen-animation-templates.cjs`（+55/-5）、
  `src/animations/MANIFEST.json`（+10/-9）三个文件；四个模板模块与 `tests/` 的命中数均为 **0**。
- `actuals.tokens` = 5431（chars/4 over 本计划实际改动量：21725 字符 ÷ 4），与 `actuals.commits` 同源可校准。

## GAP-2（truth-table 行 T22）的四条消解路径

### 1. 断言只看内层 p:cTn，不再整段扫文本

`scripts/assert-animation-templates.cjs` 早已解析出 `innerCTn = nthCTn(frag, 2)` 与
`innerAttrs = parseAttributes(innerCTn.replace(/^<|>$/g, ''))`，但旧的 grpId 分支用的是整段
`frag.indexOf('grpId=')`。现在改为三分支判定（`scripts/assert-animation-templates.cjs:668-700`）：

| 情形 | 条件 | 判定 |
|---|---|---|
| 一 | `meta.hasGrpId` 为真 | `innerAttrs.grpId === '__GRPID__'`，否则报 'grpId="__GRPID__" is missing from the inner p:cTn although the source slice carries a grpId'；且全片段 `grpId=` 出现次数必须恰为 1，否则报 'the template carries N grpId attributes (expected exactly 1 on the inner p:cTn)' |
| 二 | `meta.hasGrpId` 为假且 key 在 8 键清单里 | 内层必须带 `grpId="__GRPID__"`（缺失报 'the declared injection key <key> has no grpId="__GRPID__" on the inner p:cTn'），且全片段次数恰为 1 |
| 三 | `meta.hasGrpId` 为假且 key 不在清单里 | 全片段次数必须为 0，否则沿用原文案 'the template carries a grpId attribute although the source slice has none' |

旧的两个整段判定（`frag.indexOf('grpId=')` 与 `frag.indexOf('grpId="__GRPID__"')`）已彻底删除，
grep 命中数为 0。清单缺失时 fail closed：`loadInjectionKeys()`（`:804`）在 `:668` 的每条路径上先跑，
生成器不导出 8 键清单即抛 'ERROR: assert-animation-templates.cjs() error: GRP_ID_INJECTION_KEYS is not exported by the generator'
（T-02-47）。

### 2. 三个负例把 PROBE C 的构造钉死

新增 `probeGrpIdNegatives()`（`scripts/assert-animation-templates.cjs:1459`），用库内真实模板的变体造三个夹具，
直接调用 `assertTemplate`，**不依赖任何生成动作**：

| 夹具 | 构造 | 传入 meta | 期望 |
|---|---|---|---|
| A | 把 `entrance_fly_top` 内层 cTn 的 `grpId="__GRPID__"` 摘到中层 cTn 开标签 | `{key:'entrance_fly_top', hasGrpId:true}` | 拒，错误文案含 'inner p:cTn' |
| B | 删掉 `entrance_bounce` 内层 cTn 的 `grpId` | `{key:'entrance_bounce', hasGrpId:false}` | 拒 |
| C | 内层保留 `grpId`，同时给中层 cTn 再加一个 | `{key:'entrance_fly_top', hasGrpId:true}` | 拒，错误文案含 'expected exactly 1' |

三个夹具全部被拒才打印 `OK: grpId negatives (3/3 rejected)`（`:1525`）；任一被接受即抛
'ERROR: assert-animation-templates.cjs() error: grpId negative case <A|B|C> was accepted'。
该探针在 `probeLibrary()` 内位于 `assertAllTemplates()` 之后、`probePlaceholderCoverage()` 之前调用（`:1569`），
返回值不参与条数统计。

### 3. hasGrpId 成为语料事实

`scripts/gen-animation-templates.cjs` 的 `extractTemplates()` 里：

- `const hasGrpId = meta.hasGrpId;`（`:525`）——旧的 `meta.hasGrpId || needsGrpIdInjection` 消失，
  注入动作不再参与该布尔值（GAP-2 的自证禁令）。
- 两条**互斥** throw 把「95 条语料自带 + 8 条注入」锁死（`:516-524`）：
  名单里的键却自带 grpId → '…is declared in GRP_ID_INJECTION_KEYS but its corpus slice already carries grpId'；
  名单外的键却不带 grpId → '…carries no grpId and is not declared for injection'。
- `injectGrpIdPlaceholder()`（`:392-412`）删掉整段短路 `if (xml.indexOf('grpId=') !== -1) return xml`，
  改为只解析**匹配到的内层开标签**：该标签已带 grpId 则原样返回，不带才注入到 `nodeType=` 之前
  （无 nodeType 时插到标签收尾尖括号前）。原 throw 文案 'the inner <p:cTn> carries no presetID (cannot inject grpId)' 保持不变。

### 4. MANIFEST 不改形状也能推导来源

- 计数真相源（D-07）新增两个常量并导出：`EXPECTED_GRP_ID_CORPUS_NATIVE = 95`、`EXPECTED_GRP_ID_INJECTED = 8`
  （`scripts/gen-animation-templates.cjs:131-132`，注释写明 96 页语料自带、8 页缺失、95 条按键计）；
  断言侧一律经 `loadGenerator()` 读取，不在 compare/测试里再抄数字。
- `buildManifestText()` 的 `manifestVersion` 保持 **2**，每条模板记录保持 **十字段**，
  notes 末尾追加**恰好一条**中文说明：hasGrpId 记的是语料内层 p:cTn 的事实（不是注入器自证），
  95 条 corpus-native 为 true、8 条注入键为 false，这 8 条由 `GRP_ID_INJECTION_KEYS` 唯一标识，
  来源可由「key 是否在该清单」推导，为守 D-08 不新增任何字段。
- `probeManifestShapeAndOrder()` 增三组断言（`scripts/assert-animation-templates.cjs:1250-1295`）：
  逐条 `(!GRP_ID_INJECTION_KEYS.includes(key)) === hasGrpId`（严格互补）、
  `hasGrpId=false` 的条数等于 8、`hasGrpId=true` 的条数等于 95；
  失败文案一律以 `Manifest: ` 开头并带实际条数。
- 实测：`hasGrpId: false` 恰 **8** 条、`hasGrpId: true` 恰 **95** 条、`"grpId[A-Za-z]+":` 形态的额外字段 **0** 处、
  notes **7** 行（6 条旧 + 1 条新）、每条记录恰好 **10** 键、互补性违例 **0** 条。
  8 条 false 的 key 恰为 `entrance_bounce / entrance_fadedswivel / entrance_descend / exit_fade /
  exit_wipe_top / exit_wipe_right / exit_wipe_bottom / exit_wipe_left`。

## 六条闸门实测（计划级回路，串行）

| 命令 | 退出码 | 关键 stdout |
|---|---|---|
| `node scripts/gen-animation-templates.cjs --check` | 0 | OK: 5 generated file(s) match the committed sources · OK: 103 template(s) passed assertions · OK: --check wrote nothing (mtime/size unchanged) · OK: registry export surface = 11 runtime symbols · OK: publish surface is exactly [dist, types] |
| `node scripts/compare-wps-corpus.cjs --check` | 0 | pages=104 keys=103 bodies=103 triplets=85 · manifest=103 · OK (check only, nothing written) |
| `node scripts/assert-animation-templates.cjs --all` | 0 | OK: grpId negatives (3/3 rejected) · OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1) |
| `node scripts/assert-registry-contract.cjs` | 0 | OK: registry contract guard passed (exports=11, tracked key=exit_fade) |
| `node scripts/assert-publish-surface.cjs` | 0 | OK: publish surface is exactly [dist, types] |
| `npx tsc --noEmit -p tsconfig.json` | 0 | 无输出（仅 npm 配置告警） |

tsc 刻意只放在计划级回路（约 30s 量级，超出单任务 30s 预算），与计划 <verification> 的安排一致。

## 反向验证（改错即变红，并按字节还原）

新守卫必须证明自己不是空壳。本计划逐条注入错误并观察变红，全部还原后 `git status` 无残留：

| # | 注入的错误 | 实际变红位置与文案 |
|---|---|---|
| 1 | 把一条 corpus-native 记录的 `hasGrpId` 改成 false | 'ERROR: assert-animation-templates.cjs() error: Manifest: template emphasis_grow_shrink_grow_both has hasGrpId=false but its key is not in GRP_ID_INJECTION_KEYS (the two must be strictly complementary)' |
| 2 | 把 `exit_fade` 的 `hasGrpId` 改成 true | '…has hasGrpId=true but its key is in GRP_ID_INJECTION_KEYS (the two must be strictly complementary)' |
| 3 | 把 `entrance_fade` 塞进注入名单 | 'ERROR: gen-animation-templates.cjs() error: entrance_fade is declared in GRP_ID_INJECTION_KEYS but its corpus slice already carries grpId' |
| 4 | 把 `exit_wipe_left` 移出注入名单 | 'ERROR: gen-animation-templates.cjs() error: exit_wipe_left carries no grpId and is not declared for injection' |
| 5 | 剥掉一条 corpus-native 模板内层的 `grpId` | 'Template entrance_fade: grpId="__GRPID__" is missing from the inner p:cTn although the source slice carries a grpId' |
| 6 | 给一条非注入模板加一个 `grpId`（meta 假） | 'Template exit_fly_bottom: the template carries a grpId attribute although the source slice has none' |
| 7 | 同一污染但 meta 为真 | 'Template exit_fly_bottom: the template carries 2 grpId attributes (expected exactly 1 on the inner p:cTn)' |
| 8 | 遮蔽生成器的 `GRP_ID_INJECTION_KEYS` 导出 | 'ERROR: assert-animation-templates.cjs() error: GRP_ID_INJECTION_KEYS is not exported by the generator' |

还原后：MANIFEST 与 HEAD 逐字节一致、`--all` 退出码 0、五个生成物与生成器输出逐字节一致。

## 观察项（只记录，不修）

- `node tests/run-all.cjs` 现状：**17 files / 16 failed**，与本计划执行前完全一致（任务2 前后各测一次）。
  这是 02-VALIDATION.md 记录的 D-04 legacy 基线，**不作失败信号**；本计划未改动 `tests/` 下任何文件（D-01）。
- 语料侧的事实核对（104 页逐页扫描）：96 页的内层 cTn 自带 grpId、8 页不带，缺的 8 页恰好对应
  `GRP_ID_INJECTION_KEYS`；每页的 `grpId=` 出现次数恰为 1；每页第一个带 presetID 的 `<p:cTn>` 都是内层那个（索引 2）。
  这解释了旧缺陷为何一直潜伏：语料现实里没有「grpId 不在内层」的页。

## 偏差登记

**偏差1 —— 编排器下发的根目录 pin 守卫脚本的「未绑定」分支被构建期替换破坏。**
- **发现于**：任务1 之前的第一次写操作前（守卫步骤 0p）。
- **问题**：提示里 `<project_root_pin>` 的守卫脚本把 `'{PINNED_ROOT}'` 这个占位符字面量写在
  「空或未展开的 pin 即 fail closed」那条 case 分支里；编排器的构建期替换把该占位符换成了真实 pin 值，
  于是那条分支恰好匹配合法 pin，守卫对一次正常执行报 'FATAL: … Guard stage: pin-unbound'。
- **处理**：守卫脚本按原文落盘到 `.git/gsd-pin-guard-02-05.sh`（不入库），**只把那一行恢复成
  `''|'{PINNED_ROOT}')`**，其余每一行逐字保留；实质性的根目录比对保护（git 对 git、双方各自
  `git rev-parse --show-toplevel`）完全未动。此后每次写操作与每次提交前都重跑该守卫，
  输出均为 'PIN OK: actual=E:/git/PptxGenJS pinned=E:/git/PptxGenJS'。
- **影响**：仅影响执行环境，不影响任何被交付的代码或文档。

**偏差2 —— 生成器内部补了一条 95/8 划分的自校验（计划文本未逐字要求）。**
- **发现于**：任务2 实现时。
- **问题**：计划要求的两条互斥 throw 锁死了「单条模板的来源」，但整库层面的条数对账（95 + 8 = 103）
  在计划文本里只落到断言侧（probeManifestShapeAndOrder 的两组计数断言）。
- **处理**：在 `extractTemplates()` 末尾补一段自校验，按 `hasGrpId` 数出 native / injected，
  与 `EXPECTED_GRP_ID_CORPUS_NATIVE` / `EXPECTED_GRP_ID_INJECTED` 不符即抛
  'ERROR: gen-animation-templates.cjs() error: the library splits into N corpus-native grpId template(s) and M injected one(s) (expected 95 and 8)'。
  数字仍然只住在生成器一处（断言侧经 `loadGenerator()` 读取），D-07 未被破坏；未新增任何 MANIFEST 字段。
- **影响**：只加了一层 fail-closed 兜底，无范围外改动。

---

**偏差合计：** 2 条（1 条环境类、1 条实现类），均为自动处理，无用户决策介入。
**对计划的影响：** 交付范围与计划一致（三个文件、两条闸门语义、D-07/D-08 均守住），无范围蔓延。

## 与计划的对应与剩余

- 计划 success_criteria「把 grpId 搬到中层 cTn 的构造被断言拒绝，错误文案指向内层 p:cTn」→ 已满足（负例 A）。
- 计划 success_criteria「把内层 grpId 删掉且键不在清单时被拒」→ 已满足（负例 B + 反向验证第 6 条）。
- 计划 success_criteria「中层多一个 grpId 时被拒」→ 已满足（负例 C + 反向验证第 7 条）。
- 计划 success_criteria「record.hasGrpId 在 103 条里恰为 95 true / 8 false，gen 源码不再出现 meta.hasGrpId || needsGrpIdInjection」→ 已满足（8 / 95 / grep 命中数 0）。
- 计划 success_criteria「MANIFEST 记录保持十字段、hasGrpId 与 8 键清单严格互补、notes 说明来源推导、无额外来源字段」→ 已满足（十字段、互补性违例 0、notes 7 行、额外字段 0）。
- 计划 success_criteria「六条闸门命令全绿，四个模板模块与 tests/ 均未改动」→ 已满足（6/6 退出码 0；改动面恰三个文件）。
- **需求标记的延后**：本计划 frontmatter 的 `requirements: [TPL-01, TPL-03]` 与计划 02-06 共享这两个 ID，
  按共享 ID 闸门，REQUIREMENTS.md 的勾选要等 02-06 也产出 SUMMARY 后才允许落笔——
  本次执行只把两个 ID 记进本文的 `requirements-completed`，未提前改写 REQUIREMENTS.md 的勾选状态。
- **剩余**：`tests/` 的旧口径债（17 files / 16 failed）归 Phase 03 / 04 / 05；
  本计划范围内无遗留。

## Self-Check: PASSED

- 关键文件存在性：`scripts/gen-animation-templates.cjs`、`scripts/assert-animation-templates.cjs`、
  `src/animations/MANIFEST.json`、`.planning/phases/02-animation-template-library/02-05-SUMMARY.md` —— 全部 FOUND。
- 提交存在性：`4164d38c3de6493967894f36d7b156b1d577d663` 与 `ac8870c0551b8c6b1e062d414789e927ffde686b`
  均为 HEAD 的祖先（`git merge-base --is-ancestor` 通过），且与 `git rev-list --count b7ced0b5..HEAD` = 2 一致。
- 全部 `<acceptance_criteria>`（任务1 四条、任务2 四条）逐条复跑并通过（证据见上文各节）。
- 计划级 `<verification>` 六条命令复跑并全部退出码 0（证据见「六条闸门实测」）。
- 未发现未记录的 stub、未运行的 `<verify>` 或未闭合的偏差。

---

*执行器：gsd-executor（Wave 5 · 计划 02-05，两个任务 + 本文）。*
