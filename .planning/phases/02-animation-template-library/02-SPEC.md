# Phase 02: 动画模板库与效果命名映射 — Specification

**Created:** 2026-11-24
**Ambiguity score:** 0.1090 (gate: ≤ 0.20)
**Requirements:** 11 locked
**Baseline:** as-built —— Phase 02 已于 2026-11-16 完成（ROADMAP 标记 completed，6/6 plans，verification passed），本 SPEC 记录语料重建后的**事实基线**，不是绿地规格。

## Goal

把 WPS/Office 真实语料固化为 103 条占位符化动画模板与一个以实例键为主键的注册表：对外只暴露 6 个查询面，未知效果名/presetKey 一律报错并列出全部 103 个可用名，且生成物与语料的一致性由 `node scripts/gen-animation-templates.cjs --check` 逐字节闸门锁死。

## Background

- **旧口径（已过时）**：2026-11-16 完成本阶段时，规划文档记录的是 117 个效果名 / 168 张模板 / 82 个容器 / 81 个入库 / 87 个新写（ROADMAP、REQUIREMENTS 至今仍是这套数字）。
- **语料重建（现行事实）**：2026-11-20 的重建（commit `9359badf`，分支 `feat/wps-corpus-animation-library`）用真实语料取代手工模板——`specs/wps-office-animation/动画XML配置/` 下的 104 个 `slideNNN` XML 成为唯一权威源；`src/animations/` 的四个模板模块与 `MANIFEST.json` 全部改为生成物；计数变为 **103 条模板 / 104 页语料 / 56-22-24-1**。
- **口径漂移标注（按访谈裁定）**：本 SPEC 取代 ROADMAP.md 与 REQUIREMENTS.md 中的 117/168 旧口径，但**本阶段不修改这两个文件**，取代关系在此标注即可。
- **as-built 实测（本次核对）**：103 条模板，`byClass` 为 entr 56 / emph 22 / exit 24 / path 1，键与正文各 103 个唯一，`source` 全为 `corpus`；103/103 含 `__ID__`/`__SPID__`/`__NODETYPE__`，`__DELAY__` 恰 2 处，`__DUR__` 恰 102 条（唯一缺失者 `entrance_appear`，其 `p:set` 的 `dur="1"` 是字面值），`__GRPID__` 非全覆盖；exit 24/24 含 `style.visibility→hidden` 的 `p:set`，其中恰 10 条另带 `transition="out"`；四个模块正文均无 `<a:t>` / `<p:txBody>`，`p:attrName` 只出现 `ppt_x` / `ppt_y` / `ppt_w` / `ppt_h` / `style.visibility` / `style.rotation` / `r`。
- **遗留残留（已标出，不在本阶段修复）**：`scripts/paths.cjs` 仍导出 `SAMPLE_XML` / `assertSampleExists` 指向未跟踪的 `动画示例.xml`；`src/animations/engine.ts:320`、`:472`、`:1563` 三处注释仍写「117 条效果 / 168 张模板」；`tests/` 下 6 个文件仍断言 117|168 ⇒ `node tests/run-all.cjs` 当前为 **17 files / 16 failed**（典型差异：注册表条目总数 `got 103 expected 117`、`listEffects('out')` `got 24 expected 46`；`animation-templates.test.cjs` 直接抛「未知效果名 "fadeIn"」）。
- **遗留残留的归属裁定（见 R7）**：①–⑤+⑤-b 共享断言属 **Phase 02 契约**，以 `gen:animations:check` 为强制闸门；`tests/` 下仍持旧口径的测试文件由 **Phase 03/04/05** 改写。

## Requirements

1. **语料驱动的模板库**：四个模板模块与 `MANIFEST.json` 只能由 `node scripts/gen-animation-templates.cjs` 从 `specs/wps-office-animation/动画XML配置/` 的 104 页语料生成，产出恰好 103 条模板，按 `presetClass` 分为 entrance.ts(56) / emphasis.ts(22) / exit.ts(24) / path.ts(1)，每条 `source` 恒为 `corpus`。
   - Current: 重建已完成并通过实测（103 条、56-22-24-1、source 全 corpus）；但「只能由生成器产出」目前只靠约定，生成器与断言之外的路径仍可改写生成物。
   - Target: 生成器成为唯一产出路径；语料任何增删都必须重新生成并提交，生成物与语料不一致时由 `--check` 报出而非被手改抹平。
   - Acceptance: 见 **AC-01**（并含 AC-12 – AC-16）。

2. **实例键是唯一主键**：模板与注册表以动画实例键（如 `entrance_fade`、`exit_zoom_out_bottom`、`path_right`）索引；PowerPoint 三元组 `presetClass:presetId:presetSubtype` 降级为模板属性，不再是键；一个实例键恒定命中且仅命中一张模板。
   - Current: 已是实例键索引（103 键 ↔ 103 模板）；三元组降级已落地，`getEffectByPreset('emph', 6)` 因忽略 `presetSubtype` 返回 12 个键。
   - Target: 一键一模板的对应关系写死为契约；键字符集固定为小写 ASCII 字母数字下划线且大小写敏感。
   - Acceptance: 见 **AC-02**（并含 AC-17 – AC-20）。

3. **对外只暴露 6 个查询面**：契约面恰为 `ANIMATION_REGISTRY`、`getRegistryEntry`、`listEffects`、`getTemplateByPresetKey`、`resolveEffect`、`getEffectByPreset`；`DIRECTION_PRESET_MAP`、`deriveDirectionFromParams`、`listParamsKeysForPresetKey`、`validateParamsForPresetKey` 仅为匹配 engine/trigger/validate 签名而保留，**明确不在契约内**。
   - Current: `registry.ts` 导出恰 11 个符号，其中 4 个为空壳（`DIRECTION_PRESET_MAP` 空表、`deriveDirectionFromParams` 恒 `undefined`、`listParamsKeysForPresetKey` 恒 `[]`、`validateParamsForPresetKey` 只对空参数集放行）。
   - Target: 契约面锁定为 6 个；4 个兼容符号保留但在源码与文档中标注为非契约，不得被新增调用方依赖。
   - Acceptance: 见 **AC-03**（并含 AC-21 – AC-25）。

4. **未知即报错**：未知效果名、未知 `presetKey` 一律抛错；错误必须点名被拒值并列出全部 103 个可用取值（不截断）；`__proto__`、`constructor`、`prototype` 三个保留名走原型防御分支；错误前缀统一为 `ERROR: <api>() error: `。
   - Current: 语义已落地并逐字核对（未知名文案说明「效果名大小写敏感」，保留名文案说明「会顺着原型链伪装成注册表条目」）。
   - Target: 把这些语义（文案要点、保留名清单、数量 103、清单不截断、清单字典序、错误前缀）固化为可核对条款。
   - Acceptance: 见 **AC-04**（并含 AC-26 – AC-31）。

5. **只接受 effect 与 type**：`resolveEffect` 的入参面只有 `effect` 与 `type`；`type` 必须与模板家族一致（entr↔in、emph↔attention、exit↔out、path↔path）；`direction` 一律报错（方向已折进动画键名）；`params` 白名单为空，任意参数键都报错。
   - Current: 守卫顺序实测为 **type → direction → params**（type 违规压过 direction，direction 压过 params）；`params: {}` 合法。
   - Target: 固定守卫顺序与四个家族映射；错误文案给出可用 `type` 与可用方向取值。
   - Acceptance: 见 **AC-05**（并含 AC-32 – AC-35）。

6. **生成器独占 + `--check` 闸门**：四个模板模块与 `MANIFEST.json` 只能由生成器产出；`node scripts/gen-animation-templates.cjs --check` 必须报告 5 个生成文件与已提交内容逐字节一致并以退出码 0 结束；重复运行生成器不得改变任何字节。
   - Current: 生成器与 `--check` 已存在（`package.json` scripts：`gen:animations` / `gen:animations:check`），`--check` 只比对不写盘。
   - Target: 生成物集合恰为 5 个文件；生成与校验的幂等性与只读性成为契约条款。
   - Acceptance: 见 **AC-06**（并含 AC-36 – AC-39）。

7. **共享断言 ①–⑤ + ⑤-b**：每条模板必须通过——① 所有 `spTgt@spid` 为 `__SPID__`；② `nodeType` 恰好出现一次且值为 `__NODETYPE__`；③ 无 `xmlns` 声明且元素名只用 `p:`/`a:` 前缀；④ 恰好三层 `p:par` 骨架，外层 `cond delay="indefinite"`、中/内层 `cond delay="0"`；⑤ 标签开闭配平且内层行为树非空；⑤-b 每个 `p:anim` 至少指名一个可动画属性。
   - Current: `scripts/assert-animation-templates.cjs` 导出 `{ assertTemplate, countOf }`，被生成器与两个旧测试引用；实测 103 条全部满足上述条件。
   - Target: 断言属 Phase 02 契约，由 `gen:animations:check` 强制执行；仍持旧口径的 `tests/` 文件由 Phase 03/04/05 改写（本阶段不改测试）。
   - Acceptance: 见 **AC-07**（并含 AC-40 – AC-47）。

8. **退场模板特征**：全部 24 条 `presetClass="exit"` 的模板必须包含把目标设为不可见的 `p:set`（`style.visibility` → `hidden`），其中恰 10 条另带 `transition="out"`；退场模板不出现在 entrance.ts / emphasis.ts / path.ts。
   - Current: exit.ts 24/24 含 `p:set` 且带 `style.visibility→hidden`；带 `transition="out"` 的恰 10 条（`exit_fade`、`exit_wheel_1..4`、`exit_wheel_8`、`exit_wipe_top/right/bottom/left`）；其余三个模块无 `presetClass=exit` 条目。
   - Target: 把这些特征与分表归属写死为契约，并保持与语料同序。
   - Acceptance: 见 **AC-08**（并含 AC-48 – AC-52）。

9. **MANIFEST.json 是生成物**：`manifestVersion` 2；`counts.total=103`、`counts.slides=104`、`counts.byPresetClass={entr:56,emph:22,exit:24,path:1}`、`counts.source="corpus"`；`templates` 数组 103 条，每条含 `key/presetClass/presetId/presetSubtype/slides/defaultDuration/easing/hasFormula/hasGrpId/behaviour`；`easing` 可为 `null`。
   - Current: 字段、计数、UTF-8 无 BOM、`generator` 字段（含 "never hand-edit"）均已就位；`templates` 顺序为分表顺序（emphasis → entrance → exit → path），**不是**字典序。
   - Target: 固化顶层键集合、字段集合、精确计数与顺序口径；`MANIFEST` 的 key 集合必须与 `ANIMATION_REGISTRY` 完全相等。
   - Acceptance: 见 **AC-09**（并含 AC-53 – AC-58）。

10. **占位符与转义**：模板正文只允许 6 个占位符 `__ID__`、`__SPID__`、`__GRPID__`、`__NODETYPE__`、`__DUR__`、`__DELAY__`；不得残留真实 spid/id/时长/延时；`entrance_appear` 无 `__DUR__`；任何回填必须经 `escapeTemplateValue()` 转义。
   - Current: 6 个占位符在用（`__DELAY__` 恰 2 处、`__DUR__` 102/103、`__GRPID__` 非全覆盖）；`escapeTemplateValue('a&b<c>"d"')` → `a&amp;b&lt;c&gt;&quot;d&quot"`。
   - Target: 锁定占位符集合与各自落位；禁止出现第七个占位符或空属性值。
   - Acceptance: 见 **AC-10**（并含 AC-59 – AC-64）。

11. **语料只读 + 差异上报**：生成器对 `specs/wps-office-animation/` 只读、绝不写回；语料与生成物不一致时必须由 `--check` 报告，不得手工编辑生成物消除差异；`KEY-MAPPING.md` 亦为生成物，由 `node scripts/compare-wps-corpus.cjs` 重建并有 `--check` 闸门。
   - Current: 生成器已只读；`KEY-MAPPING.md` 由 `compare-wps-corpus.cjs` 生成（`--check` 只比对不写盘、不一致非零退出）；语料 104 页 ↔ 103 键，差额恰为第 64/65 页共用 `emphasis_grow_shrink_grow_vertical`。
   - Target: 把只读性、差异上报与 104↔103 的换算关系写死为契约。
   - Acceptance: 见 **AC-11**（并含 AC-65 – AC-68）。

## Boundaries

**In scope:**
- 四个模板模块 `src/animations/entrance.ts` / `emphasis.ts` / `exit.ts` / `path.ts`（生成物）
- `src/animations/MANIFEST.json`（生成物）
- `src/animations/registry.ts` 的 6 个契约查询面 + 4 个兼容符号的非契约标注
- 生成与校验脚本：`scripts/gen-animation-templates.cjs`（含 `--check`）、`scripts/assert-animation-templates.cjs`（共享断言 harness）、`scripts/compare-wps-corpus.cjs`（`KEY-MAPPING.md` 生成与 `--check`）
- 语料目录 `specs/wps-office-animation/`（只读权威源，104 页 XML + 映射说明 + 参数总表）
- 效果命名映射：效果名 → 实例键 → 模板正文 的对应关系（`KEY-MAPPING.md`）
- 包发布面守护（`package.json` 的 `files` 白名单）——仅作为禁止项 M1 的守护点

**Out of scope:**
- `src/animations/engine.ts` / `trigger.ts` / `validate.ts` 的运行时语义 —— 归 Phase 03/04/05
- `tests/` 下仍持旧口径（117|168、旧效果名如 `fadeIn`）的测试文件改写 —— 归 Phase 03/04/05（R7 裁定；本阶段只提供 `--check` 闸门）
- 语料本体的扩充、清洗或再采集 —— 语料只读；增删必须重新生成并提交（R11）
- 运行时 `direction` / `params` 能力 —— 方向已折进动画键名，参数白名单为空（R5）
- 动画视觉保真度调优或模板改写 —— 模板正文原样来自语料，Phase 02 不改写语料语义
- 旧样本 `动画示例.xml` 与 `scripts/copy-real-samples.cjs` —— 不在契约内（前者未被 git 跟踪，后者已下线）
- npm 发布流程 / 打包脚本改造 —— 发布面只需保持 `files` 白名单不被语料污染（M1），不改造发布流水线

## Constraints

- 唯一权威源是 `specs/wps-office-animation/动画XML配置/` 下的 104 个 `slideNNN` XML；生成器对语料只读，不得写回。
- 生成物恰 5 个文件：`entrance.ts` / `emphasis.ts` / `exit.ts` / `path.ts` / `MANIFEST.json`；必须带 `generator` 标记（`never hand-edit`）。
- 模板正文不得出现 `xmlns` 声明；元素名只用 `p:` / `a:` 前缀；恰好三层 `p:par` 骨架。
- 用户数据回填必须经 `escapeTemplateValue()`（`&` `<` `>` `"` 转实体）。
- 精确计数（无容差）：103 模板 / 104 语料页 / 56-22-24-1 / 24 退场模板（其中 10 条带 `transition="out"`）/ `__DELAY__` 恰 2 处 / `__DUR__` 102 条。
- 兼容边界：`registry.ts` 仍须导出 11 个符号（4 个非契约符号仅为匹配 engine/trigger/validate 的签名），否则 Phase 03/04/05 无法编译。
- 兼容边界：`resolveEffect` 保留 `direction` 与 `params` 形参（值只用于触发报错文案），不得据此新增能力。
- 响应语言：中文（`.planning/config.json` 未设置 `response_language`，本次 SPEC 以中文产出）。
## Acceptance Criteria

每条需求先给一条主验收（AC-01 – AC-11），随后是边缘探针（Step 5.5）导出的可核对条款（AC-12 – AC-68），最后是禁止项导出的负向验收（AC-69 – AC-71）。全部为 PASS/FAIL 复选框。

### R1 语料驱动的模板库

- [ ] **AC-01** — node scripts/gen-animation-templates.cjs --check 报告 5 个生成文件与已提交内容逐字节一致；MANIFEST.json 的 counts 为 total=103、slides=104、byPresetClass={entr:56,emph:22,exit:24,path:1}、source="corpus"；四个模板模块合计 103 条模板，键与正文各 103 个唯一。
- [ ] **AC-12** — 库容边界锁定：模板总数恰 103、语料页恰 104、分类分布恰 entr 56 / emph 22 / exit 24 / path 1；多一条或少一条都判失败
- [ ] **AC-13** — 分类边界互斥：每条模板恰属一个 presetClass、只落一个分表；第 64/65 页共用 emphasis_grow_shrink_grow_vertical 一条模板，属有意合并而非重复
- [ ] **AC-14** — 不存在空模板：103 条模板正文均非空且内层行为树非空
- [ ] **AC-15** — 输出顺序确定且可复算：listEffects() 按字典序返回 103 键；分表顺序固定为 emphasis → entrance → exit → path
- [ ] **AC-16** — 计数精确到个位、无 ±1 容差：103 / 104 / 56 / 22 / 24 / 1 均为精确值

### R2 实例键是唯一主键

- [ ] **AC-02** — 103 个实例键 ↔ 103 张模板一一对应；getEffectByPreset('emph', 6) 因忽略 presetSubtype 返回 12 个键且按字典序升序；实例键只接受小写 ASCII 字母数字下划线、大小写敏感（fadeIn 之类旧效果名必须报未知）。
- [ ] **AC-17** — 键与模板一一对应：103 个实例键 ↔ 103 张模板，无一键多模板、无模板无键
- [ ] **AC-18** — 空键与非字符串键有定义：getRegistryEntry('') 与 (123) 返回 undefined；resolveEffect('') 与 (123) 抛错并列出可用名
- [ ] **AC-19** — 实例键编码固定为小写 ASCII 字母数字下划线（entrance_fade / exit_zoom_out_bottom / path_right），大小写敏感，不接受连字符、空格或非 ASCII
- [ ] **AC-20** — 键序口径固定为 JS 默认字典序（UTF-16 code unit 比较），跨运行时一致

### R3 对外只暴露 6 个查询面

- [ ] **AC-03** — registry.ts 的契约面恰为 6 个（ANIMATION_REGISTRY、getRegistryEntry、listEffects、getTemplateByPresetKey、resolveEffect、getEffectByPreset）；DIRECTION_PRESET_MAP、deriveDirectionFromParams、listParamsKeysForPresetKey、validateParamsForPresetKey 仍在导出但标注为非契约；listEffects() 返回 103 项（字典序），listEffects('in'|'out'|'attention'|'path') = 56/24/22/1。
- [ ] **AC-21** — 对外查询面恰为 6 个；registry.ts 的 11 个导出中，其余 4 个（DIRECTION_PRESET_MAP / deriveDirectionFromParams / listParamsKeysForPresetKey / validateParamsForPresetKey）仅为兼容引擎签名保留、不在契约内；增减任一即属契约变更
- [ ] **AC-22** — 六个面职责不重叠：getEffectByPreset 只读不抛（found:false），resolveEffect 与 getTemplateByPresetKey 未命中必抛；兼容符号不得进入对外面
- [ ] **AC-23** — 空结果有定义：listEffects() 恒返回 103 项；getRegistryEntry 未命中返回 undefined 而非抛错
- [ ] **AC-24** — 各面输出顺序稳定：listEffects 字典序；getEffectByPreset 返回的 presetKeys 按字典序升序
- [ ] **AC-25** — 三元组不再唯一时的精确语义：getEffectByPreset 只按 presetClass + presetID 匹配、忽略 presetSubtype，命中返回全部命中键（emph:6 → 12 条），未命中 found:false 且 templateCount=0

### R4 未知即报错

- [ ] **AC-04** — resolveEffect('nope_not_real')、getTemplateByPresetKey('entr:10:0') 抛错且文案分别点名被拒值并列出 103 个可用名（不截断、字典序）；resolveEffect('__proto__') 抛原型防御文案；所有错误以 ERROR: <api>() error: 开头。
- [ ] **AC-26** — 保留名恰 3 个（__proto__ / constructor / prototype）走原型防御分支，其余任何未知名走未知名分支，二者都拒绝并回显被拒值
- [ ] **AC-27** — 未知名与保留名文案必须不同：保留名说明「会顺着原型链伪装成注册表条目」，未知名说明「效果名大小写敏感」
- [ ] **AC-28** — 可用值清单不得为空：两处错误都列出 103 个可用名（不截断）
- [ ] **AC-29** — 被拒值回显必须转义（escapeForMessage）：引号与尖括号不得原样进入错误文案
- [ ] **AC-30** — 可用名清单按字典序排列，顺序可复算
- [ ] **AC-31** — 错误文案中的数量必须精确：「可用效果名（共 103 个）」与「可用 presetKey（共 103 个）」，不得出现 117/168 旧口径

### R5 只接受 effect 与 type

- [ ] **AC-05** — 守卫顺序固定为 type → direction → params：type 与模板家族不符时报家族错误，direction 一律报「方向已折进动画键名」，params 白名单为空故任意键报错；validateParamsForPresetKey('entrance_fade', {}) 返回 {}。
- [ ] **AC-32** — type 与模板家族必须一致：entr↔in、emph↔attention、exit↔out、path↔path，跨族请求一律报错
- [ ] **AC-33** — 空输入有定义：opts 缺省等价于只传 effect；params 为空对象 {} 合法，validateParamsForPresetKey('entrance_fade',{}) 返回 {}
- [ ] **AC-34** — type 只接受四个 ASCII 家族名 in / out / attention / path，非法值抛错并列出可用 type
- [ ] **AC-35** — 守卫顺序固定：type → direction → params，先触发的守卫独占报错（实测 type 违规压过 direction，direction 压过 params）

### R6 生成器独占 + --check 闸门

- [ ] **AC-06** — 生成物集合恰为 5 个文件（entrance.ts / emphasis.ts / exit.ts / path.ts / MANIFEST.json）；连续两次 node scripts/gen-animation-templates.cjs 产生逐字节相同的输出；--check 只读不写盘并以退出码 0 结束。
- [ ] **AC-36** — 生成物集合恰为 5 个文件：entrance.ts / emphasis.ts / exit.ts / path.ts / MANIFEST.json；多一个少一个都算越界
- [ ] **AC-37** — --check 报告的 5 个文件名与计数必须精确到个位，且与已提交内容逐字节一致
- [ ] **AC-38** — 重复运行生成器不改变任何字节：连续两次生成后再跑 --check 仍报 5 个文件逐字节一致
- [ ] **AC-39** 🧪（backstop，需带入 plan-phase must_haves） — --check 只读不写盘，且不得与生成过程并发；由「生成后立即 --check 必过、两次 --check 结果相同」的属性测试兜底

### R7 共享断言 ①–⑤ + ⑤-b

- [ ] **AC-07** — 103/103 条模板通过共享断言 ①–⑤ + ⑤-b（spid 全为 __SPID__、nodeType 恰一次且值为 __NODETYPE__、无 xmlns 且元素名只用 p:/a: 前缀、恰三层 p:par 且外层 cond delay="indefinite" 与中/内层 cond delay="0"、标签开闭配平且内层行为树非空、每个 p:anim 至少指名一个可动画属性）；node scripts/gen-animation-templates.cjs --check 对任何违反以非零退出码报出。
- [ ] **AC-40** — delay 取值边界固定：外层 cond delay="indefinite" 恰 1 处，中层与内层 cond delay="0" 恰 2 处（__DELAY__ 恰 2 处）
- [ ] **AC-41** — 三层 p:par 骨架恰好三层：多一层或少一层即失败（断言④）
- [ ] **AC-42** — 内层行为树非空；每个 p:anim 至少指名一个可动画属性，空的 <p:attrName/> 判失败（断言⑤ / ⑤-b）
- [ ] **AC-43** — 元素名只用 p: / a: 前缀，模板内不得出现 xmlns: 声明（断言③）
- [ ] **AC-44** — 占位符替换只改属性值、不改属性顺序与自闭合形式；语料中的属性顺序原样保留
- [ ] **AC-45** — nodeType 恰好出现一次且值为 __NODETYPE__；所有 spTgt@spid 为 __SPID__，无残留真实 id（断言① / ②）
- [ ] **AC-46** — 断言 harness 可重复执行且结论一致：同一批模板跑两次断言，判定与错误码完全相同
- [ ] **AC-47** 🧪（backstop，需带入 plan-phase must_haves） — 裁定：①–⑤+⑤-b 共享断言属 Phase 02 契约的一部分，由 scripts/assert-animation-templates.cjs 承载，并以 node scripts/gen-animation-templates.cjs --check 为强制闸门；tests/animation-exit.test.cjs、tests/animation-templates.test.cjs 等仍持旧口径（117/168）的测试文件归 Phase 03/04/05 改写。并发边界：--check 与生成过程不得并发（生成后立即 --check 必过、连续两次 --check 结果相同），同一进程内重复调用断言结论一致（幂等已单列）；由该属性测试兜底

### R8 退场模板特征

- [ ] **AC-08** — exit.ts 的 24 条模板全部含带 style.visibility→hidden 的 p:set，其中恰 10 条另带 transition="out"；entrance.ts / emphasis.ts / path.ts 中不含 presetClass=exit 的模板。
- [ ] **AC-48** — 退场判据三选一（visibility→hidden ∣ transition="out" ∣ 反向运动）；实测 24/24 满足 visibility→hidden
- [ ] **AC-49** — 退场模板只落 exit.ts：24 条 presetClass=exit 全部在 exit.ts，其余三个分表不得出现 presetClass=exit 的条目
- [ ] **AC-50** — 每条退场模板都含 p:set（24/24），不得出现没有 p:set 的退场模板
- [ ] **AC-51** — 退场模板正文顺序与语料一致，不对可见性设置与动画行为重排
- [ ] **AC-52** — 计数精确：24 条退场模板中恰 10 条另带 transition="out"（exit_fade、exit_wheel_1..4、exit_wheel_8、exit_wipe_top/right/bottom/left）

### R9 MANIFEST.json 是生成物

- [ ] **AC-09** — MANIFEST.json 为 manifestVersion 2、UTF-8 无 BOM、顶层键恰为 [manifestVersion, generator, sourceOfTruth, notes, counts, templates]；templates 103 条各含 key/presetClass/presetId/presetSubtype/slides/defaultDuration/easing/hasFormula/hasGrpId/behaviour；easing 可为 null；templates 顺序为分表顺序（emphasis → entrance → exit → path）而非字典序；MANIFEST 的 key 集合与 ANIMATION_REGISTRY 的键集合完全相等。
- [ ] **AC-53** — counts.total（103）必须等于 templates.length（103）；counts.slides=104 为语料页数
- [ ] **AC-54** — MANIFEST.templates 的 key 集合与 ANIMATION_REGISTRY 的键集合完全相等（103 ↔ 103，不多不少）
- [ ] **AC-55** — easing 允许为 null（模板无 accel/decel 时），其余字段不得缺字段或为空串
- [ ] **AC-56** — MANIFEST 为 UTF-8 无 BOM；easing 归一为 0–1 小数、升序去重；generator 字段写明生成命令与 never hand-edit
- [ ] **AC-57** — MANIFEST.templates 顺序为生成器分表顺序（emphasis → entrance → exit → path），不是字典序，且每次生成复现同一顺序
- [ ] **AC-58** — counts.byPresetClass 精确为 entr 56 / emph 22 / exit 24 / path 1，counts.source 恒为 "corpus"

### R10 占位符与转义

- [ ] **AC-10** — 模板正文只出现 6 个占位符 __ID__ / __SPID__ / __GRPID__ / __NODETYPE__ / __DUR__ / __DELAY__；103/103 含 __ID__、__SPID__、__NODETYPE__，__DELAY__ 恰 2 处，__DUR__ 恰 102 条（entrance_appear 无），__GRPID__ 非全覆盖；无残留真实 spid/id/时长/延时；escapeTemplateValue('a&b<c>"d"') === a&amp;b&lt;c&gt;&quot;d&quot;。
- [ ] **AC-59** — 占位符集合恰为 6 个：__ID__、__SPID__、__GRPID__、__NODETYPE__、__DUR__、__DELAY__；不得出现第七个
- [ ] **AC-60** — 占位符互不重叠：__ID__ 只落 cTn@id，__SPID__ 只落 spTgt@spid，__NODETYPE__ 只落 nodeType
- [ ] **AC-61** — 不得出现空替换值：模板中不得有 spid="" / id="" 之类空属性
- [ ] **AC-62** — 回填必须经 escapeTemplateValue()（& < > " 转实体），否则用户数据会被 PowerPoint 当结构解析
- [ ] **AC-63** — 占位符位置固定：__DELAY__ 恰在中层与内层 cond delay 两处；__DUR__ 只落行为节点 cBhvr/cTn，p:set 的 dur="1" 保持字面值
- [ ] **AC-64** — 占位符计数精确：103/103 条含 __ID__、__SPID__、__NODETYPE__ 且 __DELAY__ 恰 2 处；__DUR__ 为 102/103（entrance_appear 无）；__GRPID__ 非全覆盖

### R11 语料只读 + 差异上报

- [ ] **AC-11** — 生成器对 specs/wps-office-animation/ 只读（不写回语料）；语料与生成物不一致时 node scripts/gen-animation-templates.cjs --check 非零退出并列出差异；KEY-MAPPING.md 由 node scripts/compare-wps-corpus.cjs --check 把关；语料 104 页 ↔ 103 键的差额恰为第 64/65 页共用 emphasis_grow_shrink_grow_vertical。
- [ ] **AC-65** — 语料边界：动画XML配置/ 下恰 104 个 slideNNN XML；语料增删必然使 --check 失败，需重新生成并提交
- [ ] **AC-66** — 语料页数与模板数的换算精确：104 页 ↔ 103 键，差额恰为第 64/65 页共用一键
- [ ] **AC-67** — 重复读取语料不产生副作用：生成器对语料目录只读，重复生成结果逐字节一致
- [ ] **AC-68** — 语料与生成物的差异必须由 --check 报告、不得手改生成物消除；KEY-MAPPING.md 同理由 compare-wps-corpus.cjs --check 把关

### 负向验收（must-NOT）

- [ ] **AC-69** — MUST NOT 把 specs/wps-office-animation/ 下的语料素材（WPS/Office 动画 XML、KEY-MAPPING.md、WPS与Office动画参数总表.xlsx、动画XML配置/）加入 npm 发布产物或任何对外分发渠道；package.json 的 files 白名单必须保持恰为 ["dist", "types"]。
- [ ] **AC-70** — MUST NOT 手工编辑四个模板模块或 MANIFEST.json，也不得把非语料派生的模板标注为 source="corpus"；生成物与语料的任何差异必须由 node scripts/gen-animation-templates.cjs --check 报出，而不是被手工抹平。
- [ ] **AC-71** — MUST NOT 让模板写入用户对象的内容（<a:t>、<p:txBody> 或任何文本内容替换）；模板只允许写几何（ppt_x / ppt_y / ppt_w / ppt_h）、style.visibility、style.rotation、r。
## Edge Coverage

**Coverage:** 57/58 applicable edges resolved · 0 unresolved · 1 dismissed

| Category | Requirement | Status | Resolution / Reason |
|----------|-------------|--------|---------------------|
| boundary | R1 | ✅ covered | → AC-12 |
| adjacency | R1 | ✅ covered | → AC-13 |
| empty | R1 | ✅ covered | → AC-14 |
| ordering | R1 | ✅ covered | → AC-15 |
| precision | R1 | ✅ covered | → AC-16 |
| adjacency | R2 | ✅ covered | → AC-17 |
| empty | R2 | ✅ covered | → AC-18 |
| encoding | R2 | ✅ covered | → AC-19 |
| ordering | R2 | ✅ covered | → AC-20 |
| boundary | R3 | ✅ covered | → AC-21 |
| adjacency | R3 | ✅ covered | → AC-22 |
| empty | R3 | ✅ covered | → AC-23 |
| encoding | R3 | ⛔ dismissed | 契约面是一组导出符号的集合，不涉及其字符长度/字节数的度量口径；名称字符集与大小写规则已由 R2:encoding 统一定义，此处不重复规定 |
| ordering | R3 | ✅ covered | → AC-24 |
| precision | R3 | ✅ covered | → AC-25 |
| boundary | R4 | ✅ covered | → AC-26 |
| adjacency | R4 | ✅ covered | → AC-27 |
| empty | R4 | ✅ covered | → AC-28 |
| encoding | R4 | ✅ covered | → AC-29 |
| ordering | R4 | ✅ covered | → AC-30 |
| precision | R4 | ✅ covered | → AC-31 |
| adjacency | R5 | ✅ covered | → AC-32 |
| empty | R5 | ✅ covered | → AC-33 |
| encoding | R5 | ✅ covered | → AC-34 |
| ordering | R5 | ✅ covered | → AC-35 |
| boundary | R6 | ✅ covered | → AC-36 |
| precision | R6 | ✅ covered | → AC-37 |
| idempotency | R6 | ✅ covered | → AC-38 |
| concurrency | R6 | 🧪 backstop | → AC-39 |
| boundary | R7 | ✅ covered | → AC-40 |
| adjacency | R7 | ✅ covered | → AC-41 |
| empty | R7 | ✅ covered | → AC-42 |
| encoding | R7 | ✅ covered | → AC-43 |
| ordering | R7 | ✅ covered | → AC-44 |
| precision | R7 | ✅ covered | → AC-45 |
| idempotency | R7 | ✅ covered | → AC-46 |
| concurrency | R7 | 🧪 backstop | → AC-47 |
| boundary | R8 | ✅ covered | → AC-48 |
| adjacency | R8 | ✅ covered | → AC-49 |
| empty | R8 | ✅ covered | → AC-50 |
| ordering | R8 | ✅ covered | → AC-51 |
| precision | R8 | ✅ covered | → AC-52 |
| boundary | R9 | ✅ covered | → AC-53 |
| adjacency | R9 | ✅ covered | → AC-54 |
| empty | R9 | ✅ covered | → AC-55 |
| encoding | R9 | ✅ covered | → AC-56 |
| ordering | R9 | ✅ covered | → AC-57 |
| precision | R9 | ✅ covered | → AC-58 |
| boundary | R10 | ✅ covered | → AC-59 |
| adjacency | R10 | ✅ covered | → AC-60 |
| empty | R10 | ✅ covered | → AC-61 |
| encoding | R10 | ✅ covered | → AC-62 |
| ordering | R10 | ✅ covered | → AC-63 |
| precision | R10 | ✅ covered | → AC-64 |
| boundary | R11 | ✅ covered | → AC-65 |
| precision | R11 | ✅ covered | → AC-66 |
| idempotency | R11 | ✅ covered | → AC-67 |
| concurrency | R11 | ✅ covered | → AC-68 |

✅ covered 行对应上文 Acceptance Criteria 的同号条款；🧪 backstop 行必须带入 plan-phase 的 must_haves；⛔ dismissed 行带非空驳回理由（R3:encoding —— 契约面是导出符号集合，不涉及其字符长度/字节度量，字符集规则归 R2:encoding）；⚠ UNRESOLVED 行已全部消解，无遗留假设。

## Prohibitions (must-NOT)

**Coverage:** 3/3 applicable prohibitions resolved · 0 unresolved

| Prohibition (must-NOT statement) | Requirement | Status | Verification / Reason |
|----------------------------------|-------------|--------|------------------------|
| MUST NOT 把 specs/wps-office-animation/ 下的语料素材（WPS/Office 动画 XML、KEY-MAPPING.md、WPS与Office动画参数总表.xlsx、动画XML配置/）加入 npm 发布产物或任何对外分发渠道；package.json 的 files 白名单必须保持恰为 ["dist", "types"]。 | R6, R11 | resolved | verification: test — wired check: package.json 的 files 白名单断言（仓库内尚无该断言文件 ⇒ descriptor 留空 ⇒ 下游 fail-closed 标记）。descriptor: check_kind=node-test · check_target=—（待建）· check_rule=— · check_violation_fixture=— · check_clean_fixture=— → AC-69 |
| MUST NOT 手工编辑四个模板模块或 MANIFEST.json，也不得把非语料派生的模板标注为 source="corpus"；生成物与语料的任何差异必须由 node scripts/gen-animation-templates.cjs --check 报出，而不是被手工抹平。 | R6, R11 | resolved | verification: test — wired check: node scripts/gen-animation-templates.cjs --check（5 个生成文件与语料派生结果逐字节比对）。descriptor: check_kind=node-test · check_target=scripts/gen-animation-templates.cjs · check_rule=— · check_violation_fixture=— · check_clean_fixture=— → AC-70 |
| MUST NOT 让模板写入用户对象的内容（<a:t>、<p:txBody> 或任何文本内容替换）；模板只允许写几何（ppt_x / ppt_y / ppt_w / ppt_h）、style.visibility、style.rotation、r。 | R8, R10 | resolved | verification: test — wired check: scripts/assert-animation-templates.cjs 的属性白名单断言（当前尚未接线 ⇒ descriptor 留空 ⇒ 下游 fail-closed 标记）。descriptor: check_kind=node-test · check_target=scripts/assert-animation-templates.cjs · check_rule=— · check_violation_fixture=— · check_clean_fixture=— → AC-71 |

**Canon 面包屑（不在本 SPEC 铸造）**：
- XML 结构注入（用户数据未经转义直接进入模板正文）—— canon 安全域，归 /gsd-secure-phase + eslint；本 SPEC 仅保留可核对条款 AC-62（回填必须经 escapeTemplateValue 转义）。
- 原型链伪装（除 __proto__ / constructor / prototype 之外的原型污染变体）—— canon 安全域，归 /gsd-secure-phase + eslint；本 SPEC 仅锁定三个保留名的拒绝语义（AC-26 / AC-27）。

## Ambiguity Report

| Dimension          | Score | Min  | Status | Notes |
|--------------------|-------|------|--------|-------|
| Goal Clarity       | 0.90 | 0.75 | ✓ | 基线口径（as-built）与 purpose 在第 1 轮锁定 |
| Boundary Clarity   | 0.92 | 0.70 | ✓ | 契约面 / 计数 / 归属三项在第 2 轮锁定；out-of-scope 显式列出 Phase 03/04/05 的归属 |
| Constraint Clarity | 0.85 | 0.65 | ✓ | 精确计数、占位符集合、生成物集合与语料只读边界均由实测固定 |
| Acceptance Criteria| 0.88 | 0.70 | ✓ | 每条需求带 Current/Target/Acceptance；全部条款可判定 |
| **Ambiguity**      | **0.1090** | ≤0.20 | ✓ | 1 − (0.35×0.90 + 0.25×0.92 + 0.20×0.85 + 0.20×0.88) = 0.1090 |

Status: ✓ = met minimum, ⚠ = below minimum (planner treats as assumption)

四维均达标，无需按「below minimum」标注假设。两项已知缺口已在 Requirements 与 Background 中显式标注：① tests/ 下 6 个文件仍断言 117|168（node tests/run-all.cjs 现为 17 files / 16 failed），归属 Phase 03/04/05（R7 裁定）；② scripts/paths.cjs 的 SAMPLE_XML 残留与 src/animations/engine.ts:320/472/1563 的陈旧注释不属本阶段范围。

## Interview Log

| Round | Perspective | Question summary | Decision locked |
|-------|-------------|------------------|-----------------|
| 1 | Researcher | 基线取现状（as-built）还是绿地重建？本阶段的 purpose 是什么？规划文档的旧口径漂移怎么处理？ | 以 as-built 为基线（Phase 02 已完成，6/6 plans、verification passed）；purpose = 记录重建后的事实基线；漂移只在 SPEC 内标注取代关系，不修改 REQUIREMENTS.md / ROADMAP.md |
| 2 | Researcher + Simplifier | 契约面锁到哪几个符号？计数写死还是活口径？语料与 legacy 样本归属谁？ | 锁死 6 个查询面，4 个兼容符号明确「不在契约内、仅为兼容引擎签名保留」；计数写死 103 模板 / 104 页 / 56-22-24-1；Phase 02 拥有 4 模板模块 + registry.ts + MANIFEST.json + 生成/断言/对比脚本 + 语料目录，engine/trigger/validate 归 Phase 03/04/05，旧样本与 copy-real-samples.cjs 出局 |
| 5.5 软门 | Edge probe（R7:concurrency） | 共享断言 ①–⑤+⑤-b 由谁持续执行？ | 裁定属 Phase 02 契约，强制点为 gen:animations:check；tests/ 下旧口径测试归 Phase 03/04/05（verification: backstop，属性测试兜底） |
| 5.6 软门 | Prohibition probe | 3 条非 canon 禁止项如何处置？ | M1/M2/M3 全部保留为负向验收条款（test 层级）；注入与原型污染两条按 canon 留面包屑指向 /gsd-secure-phase |

---

*Phase: 02-animation-template-library*
*Spec created: 2026-11-24*
*Next step: /gsd-discuss-phase 02 — implementation decisions (how to build what's specified above)*
