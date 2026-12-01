/**
 * scripts/assert-animation-templates.cjs —— 模板产物的共享断言 harness。
 *
 * 生成器与测试共同引用这一个文件：生成器在发射前逐条断言，测试在回归时
 * 逐条断言。断言以「抛异常」的方式表达（而不是只 `process.exit`），
 * 这样调用方既能捕获异常、也能自己决定退出码。
 *
 * 断言集合 = D-03 的 ①–⑤ + ⑤-b + 两条附加断言：
 *
 *   ① 每个 `<p:spTgt>` 的 spid 都是 `__SPID__`，模板里不残留 `spid="4"`；
 *   ② `nodeType=` 只出现一次，且值为 `__NODETYPE__`；
 *   ③ 模板里没有 `xmlns:`，元素名只用 `p:` / `a:` 前缀，没有
 *      `p14:` / `mc:` / `AlternateContent`；
 *   ④ 三层骨架：`<p:par>` 开头 `</p:par>` 结尾、恰好三层嵌套、恰好一处
 *      `<p:cond delay="indefinite"/>`、内层 `<p:cond delay="__DELAY__"/>`、
 *      内层 `<p:cTn>` 保留字面量的 presetID / presetClass / presetSubtype、
 *      `__ID__` 的个数等于 `<p:cTn>` 的个数；
 *      `grpId="__GRPID__"` 按 `meta.hasGrpId` 条件生效，判定**只读内层**
 *      `<p:cTn>` 的属性：语料自带时内层必须有、键在 D-35 注入名单里时内层
 *      也必须有（生成器补的），两者都不成立时模板里不许出现任何 `grpId=`
 *      （绝不凭空造一个）；整段文本里的 grpId 一律不算数（GAP-2 / T22）；
 *   ⑤ 每个元素名的开标签与闭标签数量配平，内层行为树里至少有一个
 *      p:set / p:anim / p:animEffect / p:animScale / p:animRot / p:animClr /
 *      p:animMotion；
 *   ⑤-b 每一条 `<p:anim>` 都必须指名至少一个可动画属性（`<p:attrNameLst>`
 *      里至少有一个带非空文本的 `<p:attrName>`）——「`<p:attrName/>` 为空」
 *      意味着这条 `<p:anim>` 不指名任何属性、不产生任何效果；
 *   附加一：带 ppt_x / ppt_y / ppt_w / ppt_h 的 `fmla` 取值必须带 `#` 前缀；
 *   附加二：行为节点的 `<p:cBhvr><p:cTn … dur>` 必须是 `__DUR__`，
 *      而 `<p:set>` 节点的 `dur` 必须保持字面值（OQ-08 的两半都要守住）。
 *
 * 本文件同时是 Phase 02 的闸门 CLI：`node scripts/assert-animation-templates.cjs --all`
 * 先逐条断言全库模板，再跑六组聚合探针（占位符覆盖 / 退场特征 / 属性白名单 /
 * 占位符位置与空值 / MANIFEST 形状与分表顺序 / 库容边界），成功打印单行 OK 摘要，
 * 失败抛带统一前缀的错误。
 */

/**
 * ==========================================================================
 * 阶段收口对照表：AC-01 .. AC-71 共 71 条的守卫落点与错误码对照
 * ==========================================================================
 *
 * 本段是纯注释（Phase 02 计划 02-04 任务 3 的产物）：不改变任何运行时行为、
 * 不新增断言，也不改本文件的导出面（assertTemplate / countOf /
 * assertAllTemplates / probeLibrary 四个名字与签名保持不变）。
 *
 * 主表出处：.planning/phases/02-animation-template-library/02-SPEC.md
 *   —— 完整列出 AC-01 .. AC-71 共 71 条（distinctAC = 71，missing = none）。
 *   .planning/phases/02-animation-template-library/02-VALIDATION.md 只覆盖其中
 *   7 条（AC-02 / AC-24 / AC-28 / AC-31 / AC-39 / AC-57 / AC-69），只作「怎么验」
 *   的抽样补充，不作主表。
 *
 * 落点文件（逐条用 `git ls-files --error-unmatch` 校验过：真实存在且被 git 跟踪）：
 *   scripts/gen-animation-templates.cjs
 *   scripts/compare-wps-corpus.cjs
 *   scripts/assert-animation-templates.cjs（本文件）
 *   scripts/assert-registry-contract.cjs
 *   scripts/assert-publish-surface.cjs
 *   src/animations/MANIFEST.json
 *   src/animations/emphasis.ts / src/animations/entrance.ts
 *   src/animations/exit.ts / src/animations/path.ts
 *   src/animations/registry.ts
 *   specs/wps-office-animation/KEY-MAPPING.md
 *   package.json
 *
 * 分发约定（与 02-04-PLAN.md 的任务 3 一致）：
 *   R1 / R6 / R9 / R11 → 生成物闸门与语料闸门；
 *   R2 / R3 / R4 / R5   → scripts/assert-registry-contract.cjs；
 *   R7 / R8 / R10 与 R1 的结构部分 → 本文件；
 *   AC-69 / AC-70 / AC-71 → scripts/assert-publish-surface.cjs /
 *                         --check 的逐字节比对 / 本文件的属性白名单探针；
 *   AC-39 与 AC-47 两个 backstop → 写盘自证快照与同进程重复断言。
 *
 * ── R1 语料驱动的模板库（生成物闸门 + 语料闸门 + 本文件的结构断言）────────────
 * AC-01 → scripts/gen-animation-templates.cjs · checkAll() 逐字节比对 5 个生成文件
 *         ＋ 本文件 · 探针五（counts.total / counts.slides / counts.byPresetClass /
 *           counts.source）＋ 探针六（键唯一、正文唯一、四模块合计 103 条）
 *         · node scripts/gen-animation-templates.cjs --check
 * AC-12 → 本文件 · 探针五（counts.total = 103、counts.slides = 104）
 *         ＋ 探针六（四类计数 56/22/24/1、总条数 103）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-13 → 本文件 · 探针六 probeLibraryCapacityBoundaries
 *         （每条恰属一个 presetClass、只落一个分表；64/65 页共用
 *           emphasis_grow_shrink_grow_vertical 是有意合并）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-14 → 本文件 · 探针六（模板正文非空、内层行为树非空）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-15 → scripts/assert-registry-contract.cjs · checkAvailableNameLists
 *         （listEffects() 字典序 103 项）
 *         ＋ 本文件 · 探针五（MANIFEST 分表顺序 emphasis → entrance → exit → path）
 *         · node scripts/assert-registry-contract.cjs
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-16 → 本文件 · 探针五（counts.byPresetClass 精确）＋ 探针六（四类计数，零 ±1 容差）
 *         · node scripts/assert-animation-templates.cjs --all
 *
 * ── R2 实例键唯一主键（scripts/assert-registry-contract.cjs）──────────────────
 * AC-02 → scripts/assert-registry-contract.cjs · checkTrackedKey
 *         （键大小写敏感、不折叠空格、键 ↔ 模板一一对应；fadeIn 之类旧效果名报未知）
 *         ＋ checkAvailableNameLists（103 项、展平序列与 listEffects() 逐项相同）
 *         · node scripts/assert-registry-contract.cjs
 * AC-17 → scripts/assert-registry-contract.cjs · checkTrackedKey
 *         （注册表条目与模板正文逐字节相等）
 *         · node scripts/assert-registry-contract.cjs
 * AC-18 → scripts/assert-registry-contract.cjs · checkReadOnlySurface
 *         （getRegistryEntry('') 与 getRegistryEntry(123) → undefined）
 *         · node scripts/assert-registry-contract.cjs
 * AC-19 → scripts/assert-registry-contract.cjs · checkTrackedKey
 *         （键只接受小写 ASCII 字母数字下划线）
 *         · node scripts/assert-registry-contract.cjs
 * AC-20 → scripts/assert-registry-contract.cjs · checkEffectByPresetOrdering
 *         （presetKeys 已按默认 sort() 排序）＋ checkAvailableNameLists
 *         （展平序列与 listEffects() 逐项相同）
 *         · node scripts/assert-registry-contract.cjs
 *
 * ── R3 对外只暴露 6 个查询面（scripts/assert-registry-contract.cjs）──────────
 * AC-03 → scripts/assert-registry-contract.cjs · checkRuntimeExportSurface
 *         （契约面恰 6 个：ANIMATION_REGISTRY / getRegistryEntry / listEffects /
 *           getTemplateByPresetKey / resolveEffect / getEffectByPreset）
 *         ＋ checkAvailableNameLists（listEffects() 恰 103 项）
 *         · node scripts/assert-registry-contract.cjs
 * AC-21 → scripts/assert-registry-contract.cjs · checkRuntimeExportSurface
 *         ＋ checkCompatLayer（六个契约符号都在「非契约兼容层」区块之外）
 *         · node scripts/assert-registry-contract.cjs
 * AC-22 → scripts/assert-registry-contract.cjs · checkEffectByPresetOrdering
 *         （未命中只读不抛：found=false、templateCount=0）
 *         ＋ checkErrorContract（resolveEffect / getTemplateByPresetKey 未命中必抛）
 *         · node scripts/assert-registry-contract.cjs
 * AC-23 → scripts/assert-registry-contract.cjs · checkReadOnlySurface
 *         （查不到即 undefined）＋ checkAvailableNameLists（listEffects() 恒 103 项）
 *         · node scripts/assert-registry-contract.cjs
 * AC-24 → scripts/assert-registry-contract.cjs · checkEffectByPresetOrdering
 *         （getEffectByPreset 的 presetKeys 字典序）
 *         ＋ checkAvailableNameLists（listEffects() 字典序）
 *         · node scripts/assert-registry-contract.cjs
 * AC-25 → scripts/assert-registry-contract.cjs · checkEffectByPresetOrdering
 *         （只按 presetClass + presetID 匹配、忽略 presetSubtype；命中返回全部，
 *           emph/6 → 12 条；未命中 found=false 且 templateCount=0）
 *         · node scripts/assert-registry-contract.cjs
 *
 * ── R4 未知即报错（scripts/assert-registry-contract.cjs）────────────────────
 * AC-04 → scripts/assert-registry-contract.cjs · checkErrorContract
 *         （未知效果名 / 未知 presetKey 抛错，文案点名被拒值并列出 103 个可用名）
 *         ＋ checkAvailableNameLists（两处清单不截断）
 *         · node scripts/assert-registry-contract.cjs
 * AC-26 → scripts/assert-registry-contract.cjs · checkErrorContract
 *         （保留名 __proto__ / constructor / prototype 走原型防御分支）
 *         · node scripts/assert-registry-contract.cjs
 * AC-27 → scripts/assert-registry-contract.cjs · checkErrorContract
 *         （未知名与保留名的错误文案必须不同）
 *         · node scripts/assert-registry-contract.cjs
 * AC-28 → scripts/assert-registry-contract.cjs · checkAvailableNameLists
 *         （可用值清单不得为空：两处各列 103 个名字且不截断）
 *         · node scripts/assert-registry-contract.cjs
 * AC-29 → scripts/assert-registry-contract.cjs · checkAvailableNameLists
 *         （被拒值经 escapeForMessage 转义：出现 &amp; &lt; &gt; 且无未转义片段）
 *         · node scripts/assert-registry-contract.cjs
 * AC-30 → scripts/assert-registry-contract.cjs · checkAvailableNameLists
 *         （清单按名字字典序、展平序列与 listEffects() 逐项相同）
 *         · node scripts/assert-registry-contract.cjs
 * AC-31 → scripts/assert-registry-contract.cjs · checkAvailableNameLists
 *         （清单首行逐字比对「可用效果名（共 103 个）：」「可用 presetKey（共 103 个）：」）
 *         · node scripts/assert-registry-contract.cjs
 *
 * ── R5 只接受 effect 与 type（scripts/assert-registry-contract.cjs）──────────
 * AC-05 → scripts/assert-registry-contract.cjs · checkErrorContract
 *         （守卫顺序 direction → params；方向 / 参数两类文案；type 不再参与校验）
 *         ＋ checkD12Boundaries
 *         （任何 params 键一律被拒：错误码 E-ANIM-105，文案点名该键并含「库内 103 条模板无参数面」）
 *         · node scripts/assert-registry-contract.cjs
 * AC-32 → scripts/assert-registry-contract.cjs · checkErrorContract
 *         （type 已不校验：族恒由模板 presetClass 换算（entr↔in、emph↔attention、exit↔out、path↔path），跨家族不抛错且族不变）
 *         · node scripts/assert-registry-contract.cjs
 * AC-33 → scripts/assert-registry-contract.cjs · checkD12Boundaries
 *         （direction=null / '' 抛；params={} 不抛；缺省 opts 不抛）
 *         · node scripts/assert-registry-contract.cjs
 * AC-34 → scripts/assert-registry-contract.cjs · checkErrorContract
 *         （非法 type 不再抛错：字段不读不校验，跨家族与非法值都照常渲染）
 *         · node scripts/assert-registry-contract.cjs
 * AC-35 → scripts/assert-registry-contract.cjs · checkErrorContract
 *         （direction 压过 params 的顺序断言；type 退出校验后不再参与顺序）
 *         · node scripts/assert-registry-contract.cjs
 *
 * ── R6 生成器独占 + --check 闸门（生成物闸门）──────────────────────────────
 * AC-06 → scripts/gen-animation-templates.cjs · checkAll()（5 个生成文件逐字节一致）
 *         ＋ 写盘自证（mtime / size 快照不变）
 *         · node scripts/gen-animation-templates.cjs --check
 * AC-36 → scripts/gen-animation-templates.cjs · checkAll()
 *         （生成物集合恰 5 个：MANIFEST.json / emphasis.ts / entrance.ts /
 *           exit.ts / path.ts）
 *         · node scripts/gen-animation-templates.cjs --check
 * AC-37 → scripts/gen-animation-templates.cjs · checkAll()
 *         （逐字节比对 + 第一行 OK 列出 5 个文件名与 103 条计数）
 *         · node scripts/gen-animation-templates.cjs --check
 * AC-38 → scripts/gen-animation-templates.cjs · checkAll()
 *         （连续两次生成逐字节相同、两次断言结论一致）
 *         · node scripts/gen-animation-templates.cjs --check
 * AC-39 → 🧪 backstop · scripts/gen-animation-templates.cjs · 写盘自证快照
 *         （--check 只读不写盘：mtime / size 前后不变；且 --check 与任何生成过程
 *           不得并发，两条闸门一律串行）
 *         · node scripts/gen-animation-templates.cjs --check
 *
 * ── R7 共享断言 ①–⑤ + ⑤-b（本文件）────────────────────────────────────────
 * AC-07 → 本文件 · assertTemplate 的 ①–⑤ + ⑤-b 逐条断言（103/103 通过）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-40 → 本文件 · assertTemplate ④（外层 cond delay="indefinite" 恰 1 处，
 *           中 / 内层 cond delay="0" 恰 2 处）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-41 → 本文件 · assertTemplate ④（恰三层 p:par 嵌套）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-42 → 本文件 · assertTemplate ⑤ + ⑤-b（内层行为树非空；
 *           每条 p:anim 至少指名一个非空属性，空 <p:attrName/> 失败）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-43 → 本文件 · assertTemplate ③（元素名只用 p: / a: 前缀且无 xmlns）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-44 → 本文件 · assertTemplate ①–⑤（占位符替换只改属性值，不改属性顺序与
 *           自闭合形式）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-45 → 本文件 · assertTemplate ②（nodeType 恰出现一次且为 __NODETYPE__）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-46 → scripts/gen-animation-templates.cjs · --check 第二步
 *         （同一进程内连续两次 assertAllTemplates()，判定与错误码完全相同）
 *         · node scripts/gen-animation-templates.cjs --check
 * AC-47 → 🧪 backstop · 本文件承载 ①–⑤ + ⑤-b，以
 *           node scripts/gen-animation-templates.cjs --check 为强制闸门
 *         （--check 与生成不得并发；同一进程内重复调用断言结论一致；
 *           tests/animation-exit.test.cjs、tests/animation-templates.test.cjs
 *           等旧口径文件归 Phase 03 / 04 / 05）
 *         · node scripts/gen-animation-templates.cjs --check
 *
 * ── R8 退场模板特征（本文件；页级比对归语料闸门）──────────────────────────
 * AC-08 → 本文件 · 探针二 probeExitCharacteristics
 *         （exit.ts 24 条全部含 style.visibility→hidden 的 p:set，
 *           恰 10 条另带 transition="out"；其余三表无 presetClass=exit）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-48 → 本文件 · 探针二（退场判据三选一：实测 24/24 满足 visibility→hidden）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-49 → 本文件 · 探针二 ＋ 探针六（退场模板只落 exit 分表）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-50 → 本文件 · 探针二（每条退场模板都含 p:set）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-51 → scripts/compare-wps-corpus.cjs · --check 逐页正文比对（只读不写盘）
 *         ＋ 本文件 · 探针二（退场模板正文顺序与语料一致）
 *         · node scripts/compare-wps-corpus.cjs --check
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-52 → 本文件 · 探针二（24 条中恰 10 条 transition="out"，10 个键名逐个断言：
 *           exit_fade、exit_wheel_1..4、exit_wheel_8、exit_wipe_top/right/bottom/left）
 *         · node scripts/assert-animation-templates.cjs --all
 *
 * ── R9 MANIFEST.json 是生成物（生成物闸门 + 本文件探针五）──────────────────
 * AC-09 → 本文件 · 探针五 probeManifestShapeAndOrder
 *         （manifestVersion 2、顶层六键、每模板十字段、分表顺序而非字典序）
 *         ＋ scripts/gen-animation-templates.cjs · checkAll()（MANIFEST 逐字节比对）
 *         · node scripts/assert-animation-templates.cjs --all
 *         · node scripts/gen-animation-templates.cjs --check
 * AC-53 → 本文件 · 探针五（counts.total = 103 且等于 templates.length；
 *           counts.slides = 104 为语料页数）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-54 → scripts/compare-wps-corpus.cjs · --check（MANIFEST 键集合与语料映射表
 *           比对）＋ 本文件 · 探针五（templates 的 key 集合）
 *         · node scripts/compare-wps-corpus.cjs --check
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-55 → 本文件 · 探针五（每模板十键；除 easing 允许 null 外不得缺字段或为空串）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-56 → 本文件 · 探针五 readManifest（首三字节不是 UTF-8 BOM）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-57 → 本文件 · 探针五（presetClass 序列必须 emph×22 → entr×56 → exit×24 →
 *           path×1，是分表顺序而不是字典序）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-58 → 本文件 · 探针五（counts.byPresetClass 精确 entr 56 / emph 22 / exit 24 /
 *           path 1；counts.source 恒为 "corpus"）
 *         · node scripts/assert-animation-templates.cjs --all
 *
 * ── R10 占位符与转义（本文件；转义子句归 registry 守卫的转义断言）──────────
 * AC-10 → 本文件 · 探针一 probePlaceholderCoverage（占位符集合恰 6 个；
 *           103/103 含 __ID__ / __SPID__ / __NODETYPE__；__DELAY__ 恰 2 处；
 *           __DUR__ 恰 102 条；__GRPID__ 非全覆盖；无残留真实 spid / id / 时长 / 延时）
 *           转义子句 escapeTemplateValue('a&b<c>"d"') 的等价断言归
 *           scripts/assert-registry-contract.cjs · checkAvailableNameLists
 *           （同一套 escape 家族的转义断言：被拒值必须转义后入文案）
 *         · node scripts/assert-animation-templates.cjs --all
 *         · node scripts/assert-registry-contract.cjs
 * AC-59 → 本文件 · 探针一（占位符集合恰为 6 个，多一个少一个都失败）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-60 → 本文件 · 探针一 ＋ 探针四（__ID__ 只落 cTn@id、__SPID__ 只落 spTgt@spid、
 *           __NODETYPE__ 只落 nodeType；三者互不重叠）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-61 → 本文件 · 探针四 probePlaceholderPlacement（禁止 spid="" 与 id=""）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-62 → scripts/assert-registry-contract.cjs · checkAvailableNameLists
 *           （回填必须经 escapeTemplateValue 转义：& < > " 转实体）
 *         · node scripts/assert-registry-contract.cjs
 * AC-63 → 本文件 · 探针四（__DELAY__ 恰在中 / 内层 cond delay 两处）
 *           ＋ assertTemplate 附加二（__DUR__ 只落行为节点 cBhvr / cTn，
 *             p:set 的 dur 保持字面值）
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-64 → 本文件 · 探针一（103/103 含三个占位符且 __DELAY__ 恰 2 处；
 *           __DUR__ 102/103；__GRPID__ 非全覆盖）
 *         · node scripts/assert-animation-templates.cjs --all
 *
 * ── R11 语料只读 + 差异上报（语料闸门）─────────────────────────────────────
 * AC-11 → scripts/compare-wps-corpus.cjs · --check 只读比对
 *         （104 页 ↔ 103 键，差额恰为第 64/65 页共用一键）
 *         ＋ scripts/gen-animation-templates.cjs · checkAll()（差异必被报出）
 *         · node scripts/compare-wps-corpus.cjs --check
 *         · node scripts/gen-animation-templates.cjs --check
 * AC-65 → scripts/compare-wps-corpus.cjs · --check
 *         （语料边界：动画XML配置/ 下恰 104 个 slideNNN XML，增删必然 --check 失败）
 *         · node scripts/compare-wps-corpus.cjs --check
 * AC-66 → scripts/compare-wps-corpus.cjs · --check
 *         （共享键显式断言：个数 1、键 emphasis_grow_shrink_grow_vertical、页 [64, 65]）
 *         · node scripts/compare-wps-corpus.cjs --check
 * AC-67 → scripts/compare-wps-corpus.cjs · --check（只读不写盘，重复读取语料无副作用）
 *         · node scripts/compare-wps-corpus.cjs --check
 * AC-68 → scripts/compare-wps-corpus.cjs · --check（差异报告：不一致即非零退出并列出
 *           差异）＋ scripts/gen-animation-templates.cjs · checkAll()
 *           （不得手改生成物消除差异，KEY-MAPPING.md 同理由语料闸门把关）
 *         · node scripts/compare-wps-corpus.cjs --check
 *         · node scripts/gen-animation-templates.cjs --check
 *
 * ── 负向验收（AC-69 .. AC-71）──────────────────────────────────────────────
 * AC-69 → scripts/assert-publish-surface.cjs · 断言一（package.json 的 files 白名单
 *         严格等于 ["dist", "types"]）＋ 断言二（发布字段不得出现语料特征）
 *         · node scripts/assert-publish-surface.cjs
 * AC-70 → scripts/gen-animation-templates.cjs · checkAll()
 *         （四个模板模块与 MANIFEST.json 的逐字节比对：手工编辑必红）
 *         ＋ 本文件 · 探针五（counts.source 恒为 "corpus"，不得把非语料派生模板
 *           标为 corpus）
 *         · node scripts/gen-animation-templates.cjs --check
 *         · node scripts/assert-animation-templates.cjs --all
 * AC-71 → 本文件 · 探针三 probeAttributeAllowlist
 *         （属性白名单 ppt_x / ppt_y / ppt_w / ppt_h / r / style.rotation /
 *           style.visibility；禁止 <a:t> 与 <p:txBody>）
 *         · node scripts/assert-animation-templates.cjs --all
 *
 * ── 错误码对照（恰好七个，与 src/animations/registry.ts 的 ERROR_CODES 逐项一致）
 *    ────────────────────────────────────────────────────────────────────
 *  七条的守卫脚本都是 scripts/assert-registry-contract.cjs，
 *  命令都是 node scripts/assert-registry-contract.cjs。
 *
 *  E-ANIM-101 未知名    → AC-04、AC-26、AC-27、AC-28、AC-30、AC-31
 *  E-ANIM-102 保留名    → AC-04、AC-26、AC-27
 *  E-ANIM-103 族不符    → 定义保留、已无 throw 点（D-19 路线 A）；原断言 AC-05、AC-32、AC-35 已翻面为「不抛错 + 族不变」
 *  E-ANIM-104 direction 一律拒绝 → AC-05、AC-33、AC-35
 *  E-ANIM-105 params 被拒      → AC-05、AC-33、AC-35
 *  E-ANIM-106 未知 presetKey  → AC-04、AC-28、AC-31
 *  E-ANIM-107 非法 type       → 定义保留、已无 throw 点（D-19 路线 A）；原断言 AC-05、AC-34、AC-35 已翻面为「不抛错」
 *
 *  本对照注释只出现上面这七个错误码：既不含其它 E-ANIM 系列错误码，
 *  也不含本 harness 运行时代码里的「空 <p:attrName/>」错误码（那属于 harness 侧，
 *  不在 registry 的错误码表里）。
 */

'use strict';

const fs = require('fs');
const path = require('path');

const { ANIMATIONS_DIR } = require('./paths.cjs');

/** 全仓统一的错误前缀（D-06）：'ERROR: <source>() error: <reason>'。 */
const ERROR_PREFIX = 'ERROR: assert-animation-templates.cjs() error: ';

/** 允许出现在模板里的元素名前缀。 */
const ALLOWED_PREFIXES = ['p:', 'a:'];

/** 内层行为树里必须至少出现一个的行为节点。 */
const BEHAVIOUR_ELEMENTS = [
  'p:set',
  'p:anim',
  'p:animEffect',
  'p:animScale',
  'p:animRot',
  'p:animClr',
  'p:animMotion',
];

/** 会带时长占位符的行为节点（`<p:set>` 不在其中）。 */
const DURATION_ELEMENTS = [
  'p:anim',
  'p:animEffect',
  'p:animScale',
  'p:animRot',
  'p:animClr',
  'p:animMotion',
];

/**
 * 段时长占位符的两种形态（D3-27）：标量 `__DUR__` 与带编号的 `__DUR_n__`。
 *
 * @type {RegExp}
 */
const DURATION_PLACEHOLDER_RE = /^__DUR(?:_\d+)?__$/;

/**
 * 一个 `<p:set>` 块是不是把 style.visibility 置为 hidden（D3-31 / D3-32 的判定）。
 *
 * 规则绑在 hidden 语义上，不绑 presetClass：visible 的显隐 set 不命中。
 *
 * @param {string} block 一个 `<p:set>…</p:set>` 块
 * @returns {boolean} 是否命中 hidden 语义
 */
function hidesVisibility(block) {
  return (
    block.indexOf('<p:attrName>style.visibility</p:attrName>') !== -1 &&
    block.indexOf('<p:strVal val="hidden"/>') !== -1
  );
}

/**
 * MANIFEST 的顶层键集合（形状契约）。
 *
 * @type {string[]}
 */
const MANIFEST_TOP_LEVEL_KEYS = [
  'manifestVersion',
  'generator',
  'sourceOfTruth',
  'notes',
  'counts',
  'templates',
];

/**
 * MANIFEST 里每条模板记录的键集合（形状契约）。
 *
 * @type {string[]}
 */
const MANIFEST_TEMPLATE_KEYS = [
  'key',
  'presetClass',
  'presetId',
  'presetSubtype',
  'slides',
  'defaultDuration',
  'chainLength',
  'easing',
  'hasFormula',
  'hasGrpId',
  'behaviour',
];

/**
 * 占位符名的收集正则（D3-27 / D3-31）。
 *
 * 比旧的 `/__[A-Z]+__/g` 宽一档：带编号的段占位符（`__DUR_0__` / `__DELAY_0__`）
 * 与隐藏时刻占位符（`__HIDEDELAY__`）都含下划线与数字，旧正则一个都匹配不到。
 *
 * @type {RegExp}
 */
const PLACEHOLDER_TOKEN_RE = /__[A-Z][A-Z0-9_]*__/g;

/**
 * 单个占位符名的判定正则（**不带 g 标志** —— 带 g 的正则用 test() 会带状态）。
 *
 * @type {RegExp}
 */
const PLACEHOLDER_TOKEN_TEST_RE = /^__[A-Z][A-Z0-9_]*$/;

/**
 * 带编号的段时长占位符（`__DUR_0__` / `__DUR_1__` …）。
 *
 * @type {RegExp}
 */
const NUMBERED_DUR_RE = /__DUR_(\d+)__/g;

/**
 * 带编号的段起始延时占位符（`__DELAY_0__` / `__DELAY_1__` …）。
 *
 * `__DELAY__` 是 par 级的标量延时（每个模板固定两处），不归它管。
 *
 * @type {RegExp}
 */
const NUMBERED_DELAY_RE = /__DELAY_(\d+)__/g;

/**
 * 隐藏时刻占位符（D3-31：把形状置为 hidden 的那一条 `<p:set>` 的延时）。
 *
 * @type {string}
 */
const HIDDEN_DELAY_PLACEHOLDER = '__HIDEDELAY__';

/**
 * D3-26 锁定的三个模板的链长与默认时长（**守卫侧独立字面值**，不从生成器读）。
 *
 * 生成器自己导出的 D3_26_DEFAULT_DURATIONS 表与这份字面值必须一致 ——
 * 两边独立写死，任一边被改错都会在守卫这里翻红。
 *
 * @type {{[key:string]:{chainLength:number, defaultDuration:number}}}
 */
const D3_26_LOCKED_DEFAULTS = {
  entrance_bounce: { chainLength: 2000, defaultDuration: 1822 },
  emphasis_teeter: { chainLength: 700, defaultDuration: 560 },
  entrance_appear: { chainLength: 0, defaultDuration: 1 },
};

/**
 * 「跨度 ≠ 求和」这条对照**只**落在含并行兄弟段的模板上。
 *
 * 单段模板的跨度恰等于求和值，entrance_appear 的 0 与求和 0 也相等 ——
 * 这不是全称不变式，别把它写成每条模板都要成立。
 *
 * @type {{[key:string]:{span:number, sum:number}}}
 */
const SPAN_VS_SUM_CONTRAST = {
  entrance_bounce: { span: 2000, sum: 4994 },
  emphasis_teeter: { span: 700, sum: 630 },
};

/**
 * 允许被占位符化的属性名（其余属性的值必须与语料**逐字**相同）。
 *
 * @type {string[]}
 */
const PLACEHOLDERABLE_ATTRS = ['id', 'spid', 'grpId', 'nodeType'];

/**
 * MANIFEST 的分表顺序（AC-57：先 emph，再 entr，再 exit，最后 path —— 不是字典序）。
 *
 * @type {string[]}
 */
const MANIFEST_CLASS_ORDER = ['emph', 'entr', 'exit', 'path'];

/**
 * 四类分表的期望条数。
 *
 * @type {{entr:number,emph:number,exit:number,path:number}}
 */
const EXPECTED_CLASS_COUNTS = { entr: 56, emph: 22, exit: 24, path: 1 };

/**
 * 唯一允许承载两页的模板（第 64 / 65 页同源）。
 *
 * @type {{key:string, slides:number[]}}
 */
const EXPECTED_MULTI_SLIDE_TEMPLATE = {
  key: 'emphasis_grow_shrink_grow_vertical',
  slides: [64, 65],
};

/**
 * 统计匹配数。
 *
 * @param {string} s 待统计的文本
 * @param {RegExp} re 匹配用的正则（需要带 g 标志）
 * @returns {number} 匹配次数
 */
const countOf = (s, re) => (s.match(re) || []).length;

/**
 * 扫描一段文本里的所有标签（对属性值里的引号敏感）。
 *
 * @param {string} frag 文本
 * @returns {Array<{name:string,closing:boolean,selfClosing:boolean,start:number,end:number}>} 标签列表
 */
function scanTags(frag) {
  const tags = [];
  let i = 0;

  while (i < frag.length) {
    const lt = frag.indexOf('<', i);
    if (lt === -1) {
      break;
    }

    if (frag.slice(lt, lt + 2) === '</') {
      const gt = frag.indexOf('>', lt);
      if (gt === -1) {
        break;
      }
      tags.push({
        name: frag.slice(lt + 2, gt).trim(),
        closing: true,
        selfClosing: false,
        start: lt,
        end: gt + 1,
      });
      i = gt + 1;
      continue;
    }

    let j = lt + 1;
    let quote = null;
    while (j < frag.length) {
      const ch = frag[j];
      if (quote) {
        if (ch === quote) {
          quote = null;
        }
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        break;
      }
      j++;
    }

    const inner = frag.slice(lt + 1, j);
    const selfClosing = inner.endsWith('/');
    const name = (inner.match(/^[A-Za-z_][\w:.-]*/) || [''])[0];
    tags.push({ name, closing: false, selfClosing, start: lt, end: j + 1 });
    i = j + 1;
  }

  return tags;
}

/**
 * 解析一个标签文本上的全部属性。
 *
 * @param {string} tag 标签文本（不含 `<` `>`）
 * @returns {Object<string,string>} 属性表
 */
function parseAttributes(tag) {
  const attrs = {};
  const re = /([A-Za-z_:][\w:.-]*)="([^"]*)"/g;
  let match = re.exec(tag);
  while (match !== null) {
    attrs[match[1]] = match[2];
    match = re.exec(tag);
  }
  return attrs;
}

/**
 * 取第 n 个 `<p:cTn>` 标签的文本。
 *
 * @param {string} frag 模板正文
 * @param {number} index 序号（0 起算）
 * @returns {string} 标签文本（含尖括号）
 */
function nthCTn(frag, index) {
  const re = /<p:cTn\b[^>]*>/g;
  let found = 0;
  let match = re.exec(frag);
  while (match !== null) {
    if (found === index) {
      return match[0];
    }
    found++;
    match = re.exec(frag);
  }
  return '';
}

/**
 * 抛出带统一前缀的错误。
 *
 * @param {string} reason 原因（不含前缀）
 * @param {string} [code] 机器可读的错误码，如 E-ANIM-005B
 * @throws {Error} 总是抛错
 */
function failWithPrefix(reason, code) {
  const error = new Error(`${ERROR_PREFIX}${reason}`);
  if (code) {
    error.code = code;
  }
  throw error;
}

/**
 * 断言一条模板满足全部不变量。
 *
 * @param {string} frag 模板正文
 * @param {{key:string, hasGrpId:boolean}} meta 模板元数据
 * @throws {Error} 任何一条不变量被违反时抛错
 */
function assertTemplate(frag, meta) {
  const key = meta && meta.key ? meta.key : '<unknown>';
  const fail = (message, code) => {
    failWithPrefix(`Template ${key}: ${message}`, code);
  };

  if (typeof frag !== 'string' || !frag.length) {
    fail('the template body is empty');
    return;
  }

  const tags = scanTags(frag);

  // ① spTgt 的 spid 必须全是 __SPID__，模板里不许残留样本的 spid="4"。
  if (frag.indexOf('spid="4"') !== -1) {
    fail('a literal spid="4" leaked into the template');
  }
  for (const tag of tags) {
    if (tag.name !== 'p:spTgt' || tag.closing) {
      continue;
    }
    const attrs = parseAttributes(frag.slice(tag.start, tag.end).replace(/^<|>$/g, ''));
    if (attrs.spid !== '__SPID__') {
      fail(`<p:spTgt> carries spid="${attrs.spid}" (expected __SPID__)`);
    }
  }

  // ② nodeType 只许出现一次，且值必须是 __NODETYPE__。
  const nodeTypeCount = countOf(frag, /nodeType="/g);
  if (nodeTypeCount !== 1) {
    fail(`nodeType= appears ${nodeTypeCount} times (expected exactly 1)`);
  }
  if (frag.indexOf('nodeType="__NODETYPE__"') === -1) {
    fail('nodeType is not the __NODETYPE__ placeholder');
  }

  // ③ 不许带 xmlns，不许出现 p: / a: 之外的元素名，不许有 AlternateContent。
  if (/xmlns[:=]/.test(frag)) {
    fail('the template declares an xmlns: attribute');
  }
  if (frag.indexOf('AlternateContent') !== -1) {
    fail('the template contains an AlternateContent block');
  }
  for (const tag of tags) {
    if (!tag.name) {
      continue;
    }
    const allowed = ALLOWED_PREFIXES.some((prefix) => tag.name.indexOf(prefix) === 0);
    if (!allowed) {
      fail(`element <${tag.name}> uses a prefix other than p: / a:`);
    }
  }

  // ④ 三层骨架。
  if (frag.slice(0, '<p:par>'.length) !== '<p:par>') {
    fail('the template does not start with <p:par>');
  }
  if (frag.slice(-'</p:par>'.length) !== '</p:par>') {
    fail('the template does not end with </p:par>');
  }
  if (countOf(frag, /<p:par(?:\s|>)/g) !== 3) {
    fail(`the template has ${countOf(frag, /<p:par(?:\s|>)/g)} <p:par> layers (expected 3)`);
  }
  if (countOf(frag, /<\/p:par>/g) !== 3) {
    fail(`the template has ${countOf(frag, /<\/p:par>/g)} </p:par> closers (expected 3)`);
  }
  const indefiniteCount = countOf(frag, /<p:cond delay="indefinite"\/>/g);
  if (indefiniteCount !== 1) {
    fail(`the template has ${indefiniteCount} <p:cond delay="indefinite"/> (expected exactly 1)`);
  }
  if (countOf(frag, /<p:cond delay="__DELAY__"\/>/g) < 1) {
    fail('the inner layer has no <p:cond delay="__DELAY__"/>');
  }
  const innerCTn = nthCTn(frag, 2);
  if (!innerCTn) {
    fail('the template has no inner <p:cTn>');
  }
  const innerAttrs = parseAttributes(innerCTn.replace(/^<|>$/g, ''));
  if (!/^\d+$/.test(innerAttrs.presetID || '')) {
    fail(`the inner <p:cTn> keeps a non-literal presetID ("${innerAttrs.presetID}")`);
  }
  if (!/^[a-z]+$/.test(innerAttrs.presetClass || '')) {
    fail(`the inner <p:cTn> keeps a non-literal presetClass ("${innerAttrs.presetClass}")`);
  }
  if (!/^\d+$/.test(innerAttrs.presetSubtype || '')) {
    fail(`the inner <p:cTn> keeps a non-literal presetSubtype ("${innerAttrs.presetSubtype}")`);
  }
  const cTnCount = countOf(frag, /<p:cTn\b/g);
  const idCount = countOf(frag, /__ID__/g);
  if (idCount !== cTnCount) {
    fail(`__ID__ appears ${idCount} times but the template has ${cTnCount} <p:cTn> elements`);
  }

  // grpId 的判定只读**内层** <p:cTn> 的属性（语料事实），不再看整段文本：
  // 整段判定会让「其它层带 grpId」冒充「内层带 grpId」（GAP-2 / T22）。
  const hasGrpId = !!(meta && meta.hasGrpId);
  const grpIdCount = countOf(frag, /grpId=/g);
  // 名单先取，取不到就 fail closed —— 不因为这一条模板走哪个分支而放宽。
  const injectionKeys = loadInjectionKeys();
  if (hasGrpId) {
    // 情形一：语料切片自带 grpId —— 内层 <p:cTn> 必须带占位符，且全模板只有这一个。
    if (innerAttrs.grpId !== '__GRPID__') {
      fail('grpId="__GRPID__" is missing from the inner p:cTn although the source slice carries a grpId');
    }
    if (grpIdCount !== 1) {
      fail(
        `the template carries ${grpIdCount} grpId attributes ` +
          '(expected exactly 1 on the inner p:cTn)'
      );
    }
  } else {
    // 情形二与情形三：键在注入名单里 —— 生成器本该补上占位符；不在名单里 —— 一律不许有。
    if (injectionKeys.indexOf(key) !== -1) {
      // 情形二：键在注入名单里 —— 生成器给内层 <p:cTn> 补了占位符，内层必须带。
      if (innerAttrs.grpId !== '__GRPID__') {
        fail(
          `the declared injection key ${key} has no grpId="__GRPID__" ` +
            'on the inner p:cTn'
        );
      }
      if (grpIdCount !== 1) {
        fail(
          `the template carries ${grpIdCount} grpId attributes ` +
            '(expected exactly 1 on the inner p:cTn)'
        );
      }
    } else if (grpIdCount !== 0) {
      // 情形三：语料没有、也不该注入 —— 模板里不许出现任何 grpId=。
      fail('the template carries a grpId attribute although the source slice has none');
    }
  }

  // ⑤ 标签配平 + 内层行为树。
  // 自闭合标签（<p:cond …/>）自成一体：它既不需要闭标签，也不该有闭标签，
  // 所以配平只比较「成对开标签」与「闭标签」两类。
  const opens = Object.create(null);
  const closes = Object.create(null);
  const selfClosed = Object.create(null);
  for (const tag of tags) {
    if (tag.closing) {
      closes[tag.name] = (closes[tag.name] || 0) + 1;
    } else if (tag.selfClosing) {
      selfClosed[tag.name] = (selfClosed[tag.name] || 0) + 1;
    } else {
      opens[tag.name] = (opens[tag.name] || 0) + 1;
    }
  }
  const names = Object.keys(opens).concat(Object.keys(closes), Object.keys(selfClosed));
  for (const name of names.filter((value, index) => names.indexOf(value) === index)) {
    const opened = opens[name] || 0;
    const closed = closes[name] || 0;
    if (opened !== closed) {
      fail(`<${name}> opens ${opened} times but closes ${closed} times`);
    }
  }

  const innerTree = frag.slice(frag.lastIndexOf('<p:childTnLst>'));
  const behaviour = BEHAVIOUR_ELEMENTS.filter((name) => innerTree.indexOf(`<${name}`) !== -1);
  if (!behaviour.length) {
    fail('the inner behaviour tree carries no behaviour element');
  }

  // ⑤-b 每一条 <p:anim> 都必须指名至少一个可动画属性。
  const animRe = /<p:anim\b[^>]*>([\s\S]*?)<\/p:anim>/g;
  let anim = animRe.exec(frag);
  while (anim !== null) {
    const list = /<p:attrNameLst>([\s\S]*?)<\/p:attrNameLst>/.exec(anim[1]);
    const named = /<p:attrName>([^<]+)<\/p:attrName>/.exec(list ? list[1] : '');
    if (!named) {
      fail('a <p:anim> names no animatable property (empty <p:attrName/>)', 'E-ANIM-005B');
    }
    anim = animRe.exec(frag);
  }

  // 附加一：fmla 里引用 ppt_x / ppt_y / ppt_w / ppt_h 时必须带 # 前缀。
  const fmlaRe = /fmla="([^"]*)"/g;
  let fmla = fmlaRe.exec(frag);
  while (fmla !== null) {
    const value = fmla[1];
    if (/ppt_[xywh]/.test(value) && /ppt_[xywh]/.test(value.replace(/#ppt_[xywh]/g, ''))) {
      fail(`a fmla value references a shape property without the # prefix ("${value}")`);
    }
    fmla = fmlaRe.exec(frag);
  }

  // 附加二：行为节点的时长是段时长占位符。
  // D3-27 之后占位符有两种形态：单段模板用标量 __DUR__，多段模板用带编号的
  // __DUR_n__（n 从 0 起）。`<p:set>` 有两种身份：dur=1 的显隐节点不参与缩放、
  // 时长保持字面值；dur=700 的可见 set 参与缩放、时长是占位符。
  const behaviourRe = /<p:(set|animEffect|animScale|animMotion|animClr|animRot|anim)\b[^>]*>([\s\S]*?)<\/p:\1>/g;
  let behaviourNode = behaviourRe.exec(frag);
  while (behaviourNode !== null) {
    const tag = `p:${behaviourNode[1]}`;
    const block = behaviourNode[0];
    const durMatch = /<p:cBhvr\b[^>]*>\s*<p:cTn\b[^>]*?\sdur="([^"]*)"/.exec(behaviourNode[2]);
    if (durMatch) {
      const value = durMatch[1];
      const isPlaceholder = DURATION_PLACEHOLDER_RE.test(value);
      if (DURATION_ELEMENTS.indexOf(tag) !== -1 && !isPlaceholder) {
        fail(`<${tag}> keeps a literal duration ("${value}") instead of a duration placeholder`);
      }
      if (tag === 'p:set') {
        const hides = hidesVisibility(block);
        if (isPlaceholder && hides) {
          fail(
            '<p:set> hiding style.visibility carries a duration placeholder ' +
              '(the 1ms visibility node never scales)'
          );
        }
        if (!isPlaceholder && value !== '1') {
          fail(
            `<p:set> keeps a literal duration ("${value}") that is neither the 1ms ` +
              'visibility node nor a duration placeholder'
          );
        }
      }
    }
    behaviourNode = behaviourRe.exec(frag);
  }
}

/**
 * 全库模板记录（懒加载后的缓存）。
 *
 * @type {Array<object>|null}
 */
let templateRecords = null;

/**
 * 语料原文的顶层 par 切片（懒加载后的缓存）。
 *
 * @type {Map<string,string>|null}
 */
let corpusSlices = null;

/**
 * 懒加载生成器模块。
 *
 * 必须在函数体内调用：生成器在模块顶层 require 本文件，本文件若在模块顶层再
 * require 生成器，就会形成「生成器 → harness → 生成器」的循环引用。
 *
 * @returns {object} scripts/gen-animation-templates.cjs 的导出命名空间
 */
function loadGenerator() {
  return require(path.join(__dirname, 'gen-animation-templates.cjs'));
}

/**
 * 读取生成器导出的 D-35 注入名单（唯一一份，IN-05）。
 *
 * 名单住在生成器里（`GRP_ID_INJECTION_KEYS`），断言侧从导出面读，
 * 不再各抄一份 —— 两份清单漂移时报出来的会是断言文案，不是「清单漂移」。
 *
 * 生成器没导出、或导出的不是长度为 8 的数组时 **fail closed**：
 * 静默跳过名单判断等于让注入体绕过判定（T-02-47）。
 *
 * @returns {string[]} 8 个注入键
 * @throws {Error} 生成器未导出名单或名单形状不对
 */
function loadInjectionKeys() {
  let keys = null;
  try {
    keys = loadGenerator().GRP_ID_INJECTION_KEYS;
  } catch (error) {
    keys = null;
  }
  if (!Array.isArray(keys) || keys.length !== 8) {
    failWithPrefix('GRP_ID_INJECTION_KEYS is not exported by the generator');
  }
  return keys;
}

/**
 * 取出全库模板记录（带缓存，保证结论与调用次数无关）。
 *
 * @returns {Array<object>} extractTemplates() 的 103 条记录
 */
function loadTemplateRecords() {
  if (!templateRecords) {
    templateRecords = loadGenerator().extractTemplates();
  }
  return templateRecords;
}

/**
 * 读出语料里每条模板的**原始**顶层 par 切片（改造前的正文）。
 *
 * 对照源：hidden 语义与链长两条探针要拿语料原文跟库内正文对账 ——
 * 生成器改写之前的正文就是语料原文，比「改造前的生成物」更稳（不依赖 git 历史）。
 *
 * @returns {Map<string,string>} 模板键 → 原始切片
 */
function loadCorpusSlices() {
  if (!corpusSlices) {
    const generator = loadGenerator();
    const slices = new Map();
    for (const file of generator.readCorpus()) {
      const header = generator.parseHeader(file.text, file.name);
      const containers = generator.extractRawContainers(file.text, file.name);
      if (containers.length !== 1) {
        failWithPrefix(
          `Corpus: ${file.name} carries ${containers.length} top-level <p:par> containers ` +
            '(expected 1)'
        );
      }
      // 与生成器同一处规范化：WPS 导出的自闭合标签带一个空格。
      const raw = containers[0].replace(/\s+\/>/g, '/>');
      if (!slices.has(header.key)) {
        slices.set(header.key, raw);
      }
    }
    corpusSlices = slices;
  }
  return corpusSlices;
}

/**
 * 对全库模板逐条跑 assertTemplate。
 *
 * @returns {{total:number, counts:{entr:number, emph:number, exit:number, path:number}}} 条数与分类计数
 * @throws {Error} 首个违反不变量的模板
 */
function assertAllTemplates() {
  const records = loadTemplateRecords();
  const counts = { entr: 0, emph: 0, exit: 0, path: 0 };
  for (const record of records) {
    assertTemplate(record.xml, { key: record.presetKey, hasGrpId: record.hasGrpId });
    if (Object.prototype.hasOwnProperty.call(counts, record.presetClass)) {
      counts[record.presetClass] += 1;
    }
  }
  return { total: records.length, counts };
}

/**
 * 模板里是否存在把 style.visibility 置为 hidden 的 `<p:set>`。
 *
 * @param {string} xml 模板正文
 * @returns {boolean} 是否存在这样的 `<p:set>`
 */
function hasVisibilityHide(xml) {
  const blocks = xml.match(/<p:set\b[^>]*>[\s\S]*?<\/p:set>/g) || [];
  return blocks.some(
    (block) =>
      block.indexOf('<p:attrName>style.visibility</p:attrName>') !== -1 &&
      block.indexOf('<p:strVal val="hidden"/>') !== -1
  );
}

/**
 * 收集一段文本里出现的占位符名。
 *
 * 带编号的段占位符折成两种形态（`__DUR_n__` / `__DELAY_n__`）——
 * 库内的占位符名集合按「形态」而不是按「具体下标」断言（D3-27 的 9 个名字）。
 *
 * @param {string} xml 模板正文
 * @returns {Set<string>} 占位符名集合
 */
function collectPlaceholderNames(xml) {
  const names = new Set();
  for (const token of xml.match(PLACEHOLDER_TOKEN_RE) || []) {
    names.add(token.replace(/_\d+__$/, '_n__'));
  }
  return names;
}

/**
 * 收集一段文本里带编号的占位符下标（按出现顺序）。
 *
 * @param {string} xml 模板正文
 * @param {RegExp} re 带编号的占位符正则（必须带一个捕获组）
 * @returns {number[]} 下标列表
 */
function collectNumberedIndices(xml, re) {
  const indices = [];
  const local = new RegExp(re.source, 'g');
  let match = local.exec(xml);
  while (match !== null) {
    indices.push(Number(match[1]));
    match = local.exec(xml);
  }
  return indices;
}

/**
 * 断言段占位符的编号从 0 起连续、不跳号、不重号。
 *
 * @param {string} key 模板键
 * @param {string} label 占位符族名（DUR / DELAY）
 * @param {number[]} indices 下标列表
 * @throws {Error} 编号跳号或重号
 */
function assertContiguousIndices(key, label, indices) {
  const seen = new Set();
  for (const index of indices) {
    if (seen.has(index)) {
      failWithPrefix(`Template ${key}: the segment ${label} index ${index} is used twice`);
    }
    seen.add(index);
  }
  const sorted = Array.from(seen).sort((a, b) => a - b);
  for (let position = 0; position < sorted.length; position += 1) {
    if (sorted[position] !== position) {
      failWithPrefix(
        `Template ${key}: the segment ${label} indices are [${sorted.join(', ')}] ` +
          '(expected a gapless run from 0)'
      );
    }
  }
}

/**
 * 探针一：占位符覆盖（D3-27 / D3-31 的 9 个名字口径）。
 *
 * @param {Array<object>} records 全库模板记录
 * @param {object} baseline 实测基线
 * @throws {Error} 任一占位符覆盖与实测基线不符
 */
function probePlaceholderCoverage(records, baseline) {
  const expectedTotal = baseline.total;
  const expectedDelayPerTemplate = baseline.delayPerTemplate;
  const expectedDelayTotal = baseline.delayTotal;
  const expectedDurScalar = baseline.durScalarTemplates;
  const expectedDurNumbered = baseline.durNumberedTemplates;
  const expectedDurAbsent = baseline.durAbsent;
  const expectedDelayNumberedTemplates = baseline.delayNumberedTemplates;
  const expectedDelayNumberedTotal = baseline.delayNumberedTotal;
  const expectedGrpIdTemplates = baseline.grpIdTemplates;
  const expectedPlaceholders = baseline.placeholders;

  const seen = new Set();
  const durAbsent = [];
  let delayTotal = 0;
  let durScalarTemplates = 0;
  let durNumberedTemplates = 0;
  let delayNumberedTemplates = 0;
  let delayNumberedTotal = 0;
  let grpIdTemplates = 0;

  for (const record of records) {
    const xml = record.xml;
    for (const name of collectPlaceholderNames(xml)) {
      seen.add(name);
    }
    for (const required of ['__ID__', '__SPID__', '__NODETYPE__']) {
      if (xml.indexOf(required) === -1) {
        failWithPrefix(`Template ${record.presetKey}: placeholder ${required} is missing`);
      }
    }
    const delays = countOf(xml, /__DELAY__/g);
    if (delays !== expectedDelayPerTemplate) {
      failWithPrefix(
        `Template ${record.presetKey}: carries ${delays} __DELAY__ (expected ${expectedDelayPerTemplate})`
      );
    }
    delayTotal += delays;

    // 段时长占位符的两种形态（D3-27）：单段模板用标量 __DUR__，多段模板用
    // __DUR_0__ / __DUR_1__ …；同一个模板里两种形态不同时出现。
    const scalarDur = countOf(xml, /__DUR__/g);
    const durIndices = collectNumberedIndices(xml, NUMBERED_DUR_RE);
    if (scalarDur > 0 && durIndices.length > 0) {
      failWithPrefix(
        `Template ${record.presetKey}: carries both the scalar __DUR__ and the numbered __DUR_n__`
      );
    }
    if (scalarDur > 1) {
      failWithPrefix(
        `Template ${record.presetKey}: carries ${scalarDur} __DUR__ (expected at most 1)`
      );
    }
    if (scalarDur === 1) {
      durScalarTemplates += 1;
    }
    if (durIndices.length > 0) {
      durNumberedTemplates += 1;
    }
    if (scalarDur === 0 && durIndices.length === 0) {
      durAbsent.push(record.presetKey);
    }
    // 段编号从 0 起连续、无跳号、无重号。
    assertContiguousIndices(record.presetKey, 'DUR', durIndices);

    // 段起始延时的占位符：编号同样不重号，且必须落在段时长占位符的下标集合里
    // —— 延时 n 说的就是第 n 段（单段模板的段时长写成标量 __DUR__，即下标 0）。
    const delayIndices = collectNumberedIndices(xml, NUMBERED_DELAY_RE);
    const delaySeen = new Set();
    for (const index of delayIndices) {
      if (delaySeen.has(index)) {
        failWithPrefix(`Template ${record.presetKey}: the segment DELAY index ${index} is used twice`);
      }
      delaySeen.add(index);
    }
    if (delayIndices.length > 0) {
      delayNumberedTemplates += 1;
      delayNumberedTotal += delayIndices.length;
    }
    const durIndexSet =
      durIndices.length > 0 ? new Set(durIndices) : new Set(scalarDur === 1 ? [0] : []);
    for (const index of delayIndices) {
      if (!durIndexSet.has(index)) {
        failWithPrefix(
          `Template ${record.presetKey}: the segment delay __DELAY_${index}__ has no matching ` +
            'segment duration placeholder'
        );
      }
    }

    if (xml.indexOf('__GRPID__') !== -1) {
      grpIdTemplates += 1;
    }
  }

  const actualPlaceholders = Array.from(seen).sort();
  const sortedExpected = expectedPlaceholders.slice().sort();
  if (JSON.stringify(actualPlaceholders) !== JSON.stringify(sortedExpected)) {
    failWithPrefix(
      `Library: the placeholder set is [${actualPlaceholders.join(', ')}] ` +
        `(expected [${sortedExpected.join(', ')}])`
    );
  }
  if (records.length !== expectedTotal) {
    failWithPrefix(`Library: ${records.length} template(s) (expected ${expectedTotal})`);
  }
  if (delayTotal !== expectedDelayTotal) {
    failWithPrefix(
      `Library: ${delayTotal} __DELAY__ in total (expected ${expectedDelayTotal})`
    );
  }
  if (durScalarTemplates !== expectedDurScalar) {
    failWithPrefix(
      `Library: ${durScalarTemplates} template(s) carry the scalar __DUR__ ` +
        `(expected ${expectedDurScalar})`
    );
  }
  if (durNumberedTemplates !== expectedDurNumbered) {
    failWithPrefix(
      `Library: ${durNumberedTemplates} template(s) carry the numbered __DUR_n__ ` +
        `(expected ${expectedDurNumbered})`
    );
  }
  const sortedAbsent = durAbsent.slice().sort();
  const sortedDurAbsent = expectedDurAbsent.slice().sort();
  if (JSON.stringify(sortedAbsent) !== JSON.stringify(sortedDurAbsent)) {
    failWithPrefix(
      `Library: the template(s) without any segment duration placeholder are ` +
        `[${sortedAbsent.join(', ')}] (expected [${sortedDurAbsent.join(', ')}])`
    );
  }
  if (delayNumberedTemplates !== expectedDelayNumberedTemplates) {
    failWithPrefix(
      `Library: ${delayNumberedTemplates} template(s) carry a numbered __DELAY_n__ ` +
        `(expected ${expectedDelayNumberedTemplates})`
    );
  }
  if (delayNumberedTotal !== expectedDelayNumberedTotal) {
    failWithPrefix(
      `Library: ${delayNumberedTotal} __DELAY_n__ in total (expected ${expectedDelayNumberedTotal})`
    );
  }
  if (grpIdTemplates !== expectedGrpIdTemplates) {
    failWithPrefix(
      `Library: ${grpIdTemplates} template(s) carry __GRPID__ (expected ${expectedGrpIdTemplates})`
    );
  }
}

/**
 * 探针：hidden 语义（D3-31 / D3-32）。
 *
 * 三件事：
 * ① 退场模板恰有一处隐藏占位符，入场 / 强调 / 路径模板零处；
 * ② 占位符落在「把形状置为 hidden 的那一条 `<p:set>`」上；
 * ③ 被命中块里除 delay 外的属性与**语料原文**逐字相同（additive 等不许被改写）。
 *
 * @param {Array<object>} records 全库模板记录
 * @returns {number} 带隐藏占位符的模板条数
 * @throws {Error} 任一 hidden 语义契约被违反
 */
function probeHiddenSemantics(records) {
  const slices = loadCorpusSlices();
  let hiddenTemplates = 0;

  for (const record of records) {
    const blocks = record.xml.match(/<p:set\b[^>]*>[\s\S]*?<\/p:set>/g) || [];
    const hit = blocks.filter((block) => block.indexOf(HIDDEN_DELAY_PLACEHOLDER) !== -1);
    const semantic = blocks.filter((block) => hidesVisibility(block));
    const expected = record.presetClass === 'exit' ? 1 : 0;

    if (hit.length !== expected) {
      failWithPrefix(
        `Template ${record.presetKey}: carries ${hit.length} ${HIDDEN_DELAY_PLACEHOLDER} ` +
          `(expected ${expected})`
      );
    }
    if (semantic.length !== expected) {
      failWithPrefix(
        `Template ${record.presetKey}: carries ${semantic.length} hidden-semantics <p:set> block(s) ` +
          `(expected ${expected})`
      );
    }
    if (expected === 0) {
      continue;
    }
    hiddenTemplates += 1;

    // 占位符必须落在 <p:cond delay="__HIDEDELAY__"/> 上，而不是别的地方。
    const block = hit[0];
    const delayConds = (block.match(/<p:cond\b[^>]*>/g) || []).filter((tag) =>
      tag.indexOf(`delay="${HIDDEN_DELAY_PLACEHOLDER}"`) !== -1
    );
    if (delayConds.length !== 1) {
      failWithPrefix(
        `Template ${record.presetKey}: the hidden block carries ${delayConds.length} ` +
          `<p:cond delay="${HIDDEN_DELAY_PLACEHOLDER}"> condition(s) (expected 1)`
      );
    }

    // 对照源：语料原文（改造前的正文）里的同一个块。
    const raw = slices.get(record.presetKey);
    if (raw === undefined) {
      failWithPrefix(`Corpus: no top-level <p:par> slice for ${record.presetKey}`);
    }
    const rawBlocks = raw.match(/<p:set\b[^>]*>[\s\S]*?<\/p:set>/g) || [];
    const rawHit = rawBlocks.filter((one) => hidesVisibility(one));
    if (rawHit.length !== 1) {
      failWithPrefix(
        `Corpus: ${record.presetKey} carries ${rawHit.length} hidden-semantics <p:set> block(s) ` +
          '(expected 1)'
      );
    }
    assertHiddenBlockPreserved(record.presetKey, rawHit[0], block);

    // 记录里的 hiddenDelay 必须是语料里的字面延时。
    const rawDelay = (/<p:cond\b[^>]*?\sdelay="([^"]*)"/.exec(rawHit[0]) || [])[1];
    if (rawDelay === undefined) {
      failWithPrefix(`Corpus: the hidden block of ${record.presetKey} carries no literal delay`);
    }
    if (record.hiddenDelay !== Number(rawDelay)) {
      failWithPrefix(
        `Template ${record.presetKey}: hiddenDelay is ${JSON.stringify(record.hiddenDelay)} ` +
          `(the corpus literal is ${rawDelay})`
      );
    }
  }

  if (hiddenTemplates !== 24) {
    failWithPrefix(
      `Library: ${hiddenTemplates} template(s) carry ${HIDDEN_DELAY_PLACEHOLDER} (expected 24)`
    );
  }
  return hiddenTemplates;
}

/**
 * 逐条比对 hidden 块被命中前后的属性集合（delay 除外）。
 *
 * @param {string} key 模板键
 * @param {string} rawBlock 语料原文里的 hidden 块
 * @param {string} block 库内被占位符化后的 hidden 块
 * @throws {Error} 块的结构或属性被改写
 */
function assertHiddenBlockPreserved(key, rawBlock, block) {
  const rawTags = blockTags(rawBlock);
  const libTags = blockTags(block);
  if (rawTags.length !== libTags.length) {
    failWithPrefix(
      `Template ${key}: the hidden <p:set> block carries ${libTags.length} tag(s) ` +
        `(the corpus slice carries ${rawTags.length})`
    );
  }
  for (let index = 0; index < rawTags.length; index += 1) {
    const rawTag = rawTags[index];
    const libTag = libTags[index];
    if (rawTag.name !== libTag.name) {
      failWithPrefix(
        `Template ${key}: the hidden <p:set> block carries <${libTag.name}> ` +
          `(the corpus slice carries <${rawTag.name}>)`
      );
    }
    const rawNames = Object.keys(rawTag.attrs)
      .filter((name) => name !== 'delay')
      .sort();
    const libNames = Object.keys(libTag.attrs)
      .filter((name) => name !== 'delay')
      .sort();
    if (JSON.stringify(libNames) !== JSON.stringify(rawNames)) {
      failWithPrefix(
        `Template ${key}: the hidden <p:set> block carries the attributes [${libNames.join(', ')}] ` +
          `(the corpus slice carries [${rawNames.join(', ')}])`
      );
    }
    for (const name of libNames) {
      const libValue = libTag.attrs[name];
      const rawValue = rawTag.attrs[name];
      if (PLACEHOLDERABLE_ATTRS.indexOf(name) !== -1) {
        // id / spid / grpId / nodeType 走占位符化，语料侧是字面值。
        if (!PLACEHOLDER_TOKEN_TEST_RE.test(libValue)) {
          failWithPrefix(
            `Template ${key}: the hidden <p:set> block keeps the literal ${name}="${rawValue}" ` +
              '(expected a placeholder)'
          );
        }
        continue;
      }
      // 其余属性（additive / dur / fill / val …）必须与语料逐字相同。
      if (libValue !== rawValue) {
        failWithPrefix(
          `Template ${key}: the hidden <p:set> block rewrites ${name}="${rawValue}" into ` +
            `"${libValue}" (the corpus literal must be preserved verbatim)`
        );
      }
    }
  }
}

/**
 * 取出一个块里全部开标签的名字与属性。
 *
 * @param {string} block 块文本
 * @returns {Array<{name:string, attrs:Object<string,string>}>} 开标签列表
 */
function blockTags(block) {
  const tags = [];
  for (const tag of scanTags(block)) {
    if (tag.closing) {
      continue;
    }
    tags.push({ name: tag.name, attrs: parseAttributes(block.slice(tag.start, tag.end)) });
  }
  return tags;
}

/**
 * 独立地从一个**原始**语料切片里数出链段（守卫侧自己的实现，不 import 生成器的采集）。
 *
 * 与生成器的 collectSegments 同源不同实现：段 = 带 dur 的行为节点；
 * `<p:set dur="1">` 的显隐节点单列且不参与缩放；段起始延时 = 该段 cBhvr 里
 * 那一条字面 `<p:cond delay="N">`（没写就是起始即 0）。
 *
 * @param {string} raw 原始顶层 par 切片
 * @returns {Array<{tag:string,dur:number,delay:number,hasDelay:boolean,participates:boolean}>} 链段列表
 */
function collectGuardSegments(raw) {
  const segments = [];
  const behaviourRe =
    /<p:(animEffect|animScale|animMotion|animClr|animRot|anim|set)\b[^>]*>([\s\S]*?)<\/p:\1>/g;
  let match = behaviourRe.exec(raw);
  while (match !== null) {
    const tag = match[1];
    const body = match[2];
    const cBhvr = /<p:cBhvr\b[^>]*>([\s\S]*?)<\/p:cBhvr>/.exec(body);
    let dur = null;
    let delay = null;
    let hasDelay = false;
    if (cBhvr) {
      const durMatch = /<p:cTn\b[^>]*?\sdur="([^"]*)"/.exec(cBhvr[1]);
      if (durMatch) {
        dur = Number(durMatch[1]);
      }
      const condMatch = /<p:cond\b[^>]*?\sdelay="([^"]*)"/.exec(cBhvr[1]);
      if (condMatch) {
        delay = Number(condMatch[1]);
        hasDelay = true;
      }
    }
    segments.push({
      tag,
      dur: dur === null ? 0 : dur,
      delay: delay === null ? 0 : delay,
      hasDelay,
      participates: !(tag === 'set' && dur === 1),
    });
    match = behaviourRe.exec(raw);
  }
  return segments;
}

/**
 * 探针：链长与默认时长（D3-25 / D3-26，**跨度口径**）。
 *
 * 链长 = 参与缩放的各段里 max(该段原始起始延时 + 该段原始 dur)。
 * 守卫侧从语料原文**独立**重算一遍跨度，再与记录里的 chainLength 对账 ——
 * 「各段 dur 求和」的读法过不了这条探针（entrance_bounce 2000 ≠ 4994）。
 *
 * @param {Array<object>} records 全库模板记录
 * @returns {number} defaultDuration 等于 chainLength 的模板条数
 * @throws {Error} 任一链长 / 默认时长契约被违反
 */
function probeChainLength(records) {
  const slices = loadCorpusSlices();

  // 生成器导出的 D3-26 锁定表必须与守卫侧的字面值一致（两边独立写死）。
  const exported = loadGenerator().D3_26_DEFAULT_DURATIONS;
  if (!exported || typeof exported !== 'object') {
    failWithPrefix('The generator does not export D3_26_DEFAULT_DURATIONS');
  }
  for (const key of Object.keys(D3_26_LOCKED_DEFAULTS)) {
    const expected = D3_26_LOCKED_DEFAULTS[key];
    if (exported[key] === undefined || Number(exported[key]) !== expected.defaultDuration) {
      failWithPrefix(
        `The generator exports D3_26_DEFAULT_DURATIONS.${key} = ${JSON.stringify(exported[key])} ` +
          `(expected ${expected.defaultDuration})`
      );
    }
  }

  const manifest = readManifest().parsed;
  const manifestByKey = new Map();
  for (const template of manifest.templates || []) {
    manifestByKey.set(template.key, template);
  }

  let equalToChain = 0;
  for (const record of records) {
    const raw = slices.get(record.presetKey);
    if (raw === undefined) {
      failWithPrefix(`Corpus: no top-level <p:par> slice for ${record.presetKey}`);
    }
    const segments = collectGuardSegments(raw);
    const scaling = segments.filter((segment) => segment.participates);

    // 跨度口径：max(该段 delay + 该段 dur)；求和口径：各段 dur 之和。
    let span = 0;
    let sum = 0;
    for (const segment of scaling) {
      span = Math.max(span, segment.delay + segment.dur);
      sum += segment.dur;
    }

    if (span !== record.chainLength) {
      failWithPrefix(
        `Template ${record.presetKey}: chainLength is ${record.chainLength} ` +
          `(the span of its scaling segments is ${span})`
      );
    }

    // 记录里的 segments 必须与语料原文逐段对得上（D3-25 的逐段数据）。
    const recorded = record.segments || [];
    if (recorded.length !== segments.length) {
      failWithPrefix(
        `Template ${record.presetKey}: carries ${recorded.length} segment(s) ` +
          `(the corpus slice holds ${segments.length})`
      );
    }
    for (let index = 0; index < segments.length; index += 1) {
      const expected = segments[index];
      const actual = recorded[index];
      if (
        actual.dur !== expected.dur ||
        actual.delay !== expected.delay ||
        actual.scales !== expected.participates
      ) {
        failWithPrefix(
          `Template ${record.presetKey}: segment ${index} is ` +
            `{dur:${actual.dur},delay:${actual.delay},scales:${actual.scales}} ` +
            `(the corpus slice says {dur:${expected.dur},delay:${expected.delay},` +
            `scales:${expected.participates}})`
        );
      }
    }

    // defaultDuration 与 chainLength 并存、互不覆盖（D3-26）。
    const locked = D3_26_LOCKED_DEFAULTS[record.presetKey];
    if (locked) {
      if (record.chainLength !== locked.chainLength) {
        failWithPrefix(
          `Template ${record.presetKey}: chainLength is ${record.chainLength} ` +
            `(D3-26 pins it to ${locked.chainLength})`
        );
      }
      if (record.defaultDuration !== locked.defaultDuration) {
        failWithPrefix(
          `Template ${record.presetKey}: defaultDuration is ${record.defaultDuration} ` +
            `(D3-26 pins it to ${locked.defaultDuration})`
        );
      }
    } else {
      if (record.defaultDuration !== record.chainLength) {
        failWithPrefix(
          `Template ${record.presetKey}: defaultDuration is ${record.defaultDuration} ` +
            `but its chainLength is ${record.chainLength} (the two must be equal outside D3-26)`
        );
      }
      equalToChain += 1;
    }

    // MANIFEST 的审计快照与模板记录必须对齐。
    const manifestRecord = manifestByKey.get(record.presetKey);
    if (!manifestRecord) {
      failWithPrefix(`Manifest: no record for ${record.presetKey}`);
    }
    if (
      manifestRecord.chainLength !== record.chainLength ||
      manifestRecord.defaultDuration !== record.defaultDuration
    ) {
      failWithPrefix(
        `Manifest: ${record.presetKey} carries chainLength=${manifestRecord.chainLength} / ` +
          `defaultDuration=${manifestRecord.defaultDuration} ` +
          `(the template record says ${record.chainLength} / ${record.defaultDuration})`
      );
    }

    // 零链模板（当前只有 entrance_appear）：只有一段 1ms 的显隐 set，正文里没有段占位符。
    if (record.chainLength === 0) {
      if (segments.length !== 1 || segments[0].participates || segments[0].dur !== 1) {
        failWithPrefix(
          `Template ${record.presetKey}: chainLength is 0 but its segments are not a single ` +
            '1ms visibility set'
        );
      }
      const names = collectPlaceholderNames(record.xml);
      for (const forbidden of ['__DUR__', '__DUR_n__', '__DELAY_n__', HIDDEN_DELAY_PLACEHOLDER]) {
        if (names.has(forbidden)) {
          failWithPrefix(
            `Template ${record.presetKey}: is a zero-chain template but carries ${forbidden}`
          );
        }
      }
    }
  }

  if (equalToChain !== 100) {
    failWithPrefix(
      `Library: ${equalToChain} template(s) have defaultDuration === chainLength (expected 100)`
    );
  }

  // 「跨度 ≠ 求和」只作为含并行兄弟段的模板上的对照，不是全称不变式。
  for (const key of Object.keys(SPAN_VS_SUM_CONTRAST)) {
    const record = records.find((one) => one.presetKey === key);
    if (!record) {
      failWithPrefix(`Library: the contrast template ${key} is missing`);
    }
    const raw = slices.get(key);
    const scaling = collectGuardSegments(raw).filter((segment) => segment.participates);
    const sum = scaling.reduce((total, segment) => total + segment.dur, 0);
    const contrast = SPAN_VS_SUM_CONTRAST[key];
    if (record.chainLength !== contrast.span) {
      failWithPrefix(
        `Template ${key}: chainLength is ${record.chainLength} (the contrast expects ${contrast.span})`
      );
    }
    if (sum !== contrast.sum) {
      failWithPrefix(
        `Template ${key}: the sum of its scaling durations is ${sum} (the contrast expects ${contrast.sum})`
      );
    }
    if (record.chainLength === sum) {
      failWithPrefix(
        `Template ${key}: chainLength (${record.chainLength}) equals the sum of its scaling ` +
          'durations (the span and the sum must differ on this template)'
      );
    }
  }

  return equalToChain;
}

/**
 * 探针二：退场特征。
 *
 * @param {Array<object>} records 全库模板记录
 * @param {object} baseline 2026-11-24 实测基线
 * @throws {Error} 任一退场特征与实测基线不符
 */
function probeExitCharacteristics(records, baseline) {
  const expectedExitTemplates = baseline.exitTemplates;
  const expectedTransitionOut = baseline.transitionOut;
  const expectedTransitionOutKeys = baseline.transitionOutKeys;

  const exits = records.filter((record) => record.presetClass === 'exit');
  if (exits.length !== expectedExitTemplates) {
    failWithPrefix(
      `Library: ${exits.length} template(s) are presetClass "exit" (expected ${expectedExitTemplates})`
    );
  }

  const transitionOut = [];
  for (const record of records) {
    const hides = hasVisibilityHide(record.xml);
    if (record.presetClass === 'exit') {
      if (!hides) {
        failWithPrefix(
          `Template ${record.presetKey}: the exit template has no <p:set> hiding style.visibility`
        );
      }
      if (record.xml.indexOf('transition="out"') !== -1) {
        transitionOut.push(record.presetKey);
      }
      continue;
    }
    if (record.xml.indexOf('presetClass="exit"') !== -1) {
      failWithPrefix(
        `Template ${record.presetKey}: a non-exit template declares presetClass="exit"`
      );
    }
    if (hides) {
      failWithPrefix(
        `Template ${record.presetKey}: a non-exit template hides style.visibility`
      );
    }
  }

  const actualKeys = transitionOut.slice().sort();
  const sortedExpected = expectedTransitionOutKeys.slice().sort();
  if (actualKeys.length !== expectedTransitionOut) {
    failWithPrefix(
      `Library: ${actualKeys.length} exit template(s) carry transition="out" ` +
        `(expected ${expectedTransitionOut})`
    );
  }
  if (JSON.stringify(actualKeys) !== JSON.stringify(sortedExpected)) {
    failWithPrefix(
      `Library: the transition="out" exit templates are [${actualKeys.join(', ')}] ` +
        `(expected [${sortedExpected.join(', ')}])`
    );
  }
}

/**
 * 探针三：属性白名单。
 *
 * @param {Array<object>} records 全库模板记录
 * @param {object} baseline 2026-11-24 实测基线
 * @throws {Error} 任一属性名越界或正文里混入文本节点
 */
function probeAttributeAllowlist(records, baseline) {
  const allowed = baseline.attrNames;

  for (const record of records) {
    const tags = record.xml.match(/<p:attrName>([^<]*)<\/p:attrName>/g) || [];
    for (const tag of tags) {
      const value = tag.slice('<p:attrName>'.length, tag.length - '</p:attrName>'.length);
      if (allowed.indexOf(value) === -1) {
        failWithPrefix(
          `Template ${record.presetKey}: <p:attrName>${value}</p:attrName> is outside the allow list`
        );
      }
    }
    if (record.xml.indexOf('<a:t') !== -1) {
      failWithPrefix(`Template ${record.presetKey}: the template body carries a text run (<a:t)`);
    }
    if (record.xml.indexOf('<p:txBody') !== -1) {
      failWithPrefix(`Template ${record.presetKey}: the template body carries a <p:txBody>`);
    }
  }
}

/**
 * 探针四：占位符位置与空值。
 *
 * @param {Array<object>} records 全库模板记录
 * @throws {Error} 任一占位符位置错位或出现空替换值
 */
function probePlaceholderPlacement(records) {
  for (const record of records) {
    const xml = record.xml;
    const indefinite = countOf(xml, /delay="indefinite"/g);
    if (indefinite !== 1) {
      failWithPrefix(
        `Template ${record.presetKey}: ${indefinite} delay="indefinite" condition(s) (expected 1)`
      );
    }
    let cursor = xml.indexOf('__DELAY__');
    while (cursor !== -1) {
      const tagStart = xml.lastIndexOf('<p:cond', cursor);
      const tagEnd = xml.indexOf('>', cursor);
      const tag = tagStart === -1 || tagEnd === -1 ? '' : xml.slice(tagStart, tagEnd + 1);
      if (tag !== '<p:cond delay="__DELAY__"/>') {
        failWithPrefix(
          `Template ${record.presetKey}: __DELAY__ does not sit on a <p:cond delay="__DELAY__"/> ` +
            `(found ${tag || '<none>'})`
        );
      }
      cursor = xml.indexOf('__DELAY__', cursor + 1);
    }
    if (xml.indexOf('spid=""') !== -1) {
      failWithPrefix(`Template ${record.presetKey}: carries an empty spid="" replacement`);
    }
    if (/(?<![\w:])id=""/.test(xml)) {
      failWithPrefix(`Template ${record.presetKey}: carries an empty id="" replacement`);
    }
  }
}

/**
 * 把一个普通对象拆成排序后的键值对（比较时忽略键序）。
 *
 * @param {object} value 待拆分的对象
 * @returns {Array<[string, *]>} 排序后的键值对
 */
function sortedEntries(value) {
  return Object.keys(value)
    .sort()
    .map((key) => [key, value[key]]);
}

/**
 * 把 presetClass 序列压成「类×条数」的短描述。
 *
 * @param {string[]} sequence presetClass 序列
 * @returns {string} 短描述（例：emph×22, entr×56, exit×24, path×1）
 */
function describeClassRuns(sequence) {
  const runs = [];
  for (const name of sequence) {
    const last = runs[runs.length - 1];
    if (last && last.name === name) {
      last.count += 1;
      continue;
    }
    runs.push({ name, count: 1 });
  }
  return runs.map((run) => `${run.name}×${run.count}`).join(', ');
}

/**
 * 读出 MANIFEST.json 的原始字节与解析结果。
 *
 * @returns {{raw:Buffer, parsed:object}} 原始字节与解析后的清单
 * @throws {Error} 文件缺失、带 BOM 或不是合法 JSON
 */
function readManifest() {
  const manifestPath = path.join(ANIMATIONS_DIR, 'MANIFEST.json');
  let raw;
  try {
    raw = fs.readFileSync(manifestPath);
  } catch (error) {
    failWithPrefix(`Manifest: cannot read ${manifestPath} (${error.message})`);
  }
  if (raw.length >= 3 && raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf) {
    failWithPrefix('Manifest: the file starts with a UTF-8 BOM');
  }
  try {
    return { raw, parsed: JSON.parse(raw.toString('utf8')) };
  } catch (error) {
    failWithPrefix(`Manifest: the file is not valid JSON (${error.message})`);
  }
  return null;
}

/**
 * 探针五：MANIFEST 的形状与分表顺序。
 *
 * @returns {number} 清单里的模板条数
 * @throws {Error} 任一形状 / 顺序契约被违反
 */
function probeManifestShapeAndOrder() {
  const manifest = readManifest();
  const data = manifest.parsed;
  const templates = Array.isArray(data.templates) ? data.templates : [];

  if (data.manifestVersion !== 2) {
    failWithPrefix(
      `Manifest: manifestVersion is ${JSON.stringify(data.manifestVersion)} (expected 2)`
    );
  }

  const topKeys = Object.keys(data).sort();
  const expectedTopKeys = MANIFEST_TOP_LEVEL_KEYS.slice().sort();
  if (JSON.stringify(topKeys) !== JSON.stringify(expectedTopKeys)) {
    failWithPrefix(
      `Manifest: the top-level keys are [${topKeys.join(', ')}] ` +
        `(expected [${expectedTopKeys.join(', ')}])`
    );
  }

  const counts = data.counts && typeof data.counts === 'object' ? data.counts : {};
  if (counts.total !== 103) {
    failWithPrefix(`Manifest: counts.total is ${JSON.stringify(counts.total)} (expected 103)`);
  }
  if (counts.total !== templates.length) {
    failWithPrefix(
      `Manifest: counts.total is ${counts.total} but the templates array holds ${templates.length} entr(y)`
    );
  }
  if (counts.slides !== 104) {
    failWithPrefix(`Manifest: counts.slides is ${JSON.stringify(counts.slides)} (expected 104)`);
  }
  const byPresetClass =
    counts.byPresetClass && typeof counts.byPresetClass === 'object' ? counts.byPresetClass : {};
  if (
    JSON.stringify(sortedEntries(byPresetClass)) !== JSON.stringify(sortedEntries(EXPECTED_CLASS_COUNTS))
  ) {
    failWithPrefix(
      `Manifest: counts.byPresetClass is ${JSON.stringify(byPresetClass)} ` +
        `(expected ${JSON.stringify(EXPECTED_CLASS_COUNTS)})`
    );
  }
  if (counts.source !== 'corpus') {
    failWithPrefix(`Manifest: counts.source is ${JSON.stringify(counts.source)} (expected "corpus")`);
  }

  const multiSlide = [];
  for (const template of templates) {
    const key = template && typeof template.key === 'string' ? template.key : '<unknown>';
    const keys = Object.keys(template).sort();
    const expectedKeys = MANIFEST_TEMPLATE_KEYS.slice().sort();
    if (JSON.stringify(keys) !== JSON.stringify(expectedKeys)) {
      failWithPrefix(
        `Manifest: template ${key} has the keys [${keys.join(', ')}] ` +
          `(expected [${expectedKeys.join(', ')}])`
      );
    }
    for (const name of MANIFEST_TEMPLATE_KEYS) {
      if (name === 'easing') {
        continue;
      }
      const value = template[name];
      if (value === undefined || value === null) {
        failWithPrefix(`Manifest: template ${key} has no ${name}`);
      }
      if (typeof value === 'string' && !value.trim()) {
        failWithPrefix(`Manifest: template ${key} has an empty ${name}`);
      }
    }
    const easing = template.easing;
    if (easing !== null) {
      if (!Array.isArray(easing)) {
        failWithPrefix(`Manifest: template ${key} has a non-array easing ${JSON.stringify(easing)}`);
      }
      let previous = null;
      for (const value of easing) {
        if (typeof value !== 'number' || !isFinite(value) || value < 0 || value > 1) {
          failWithPrefix(
            `Manifest: template ${key} carries the easing ${JSON.stringify(value)} ` +
              `(expected a number in [0, 1])`
          );
        }
        if (previous !== null && value <= previous) {
          failWithPrefix(
            `Manifest: template ${key} carries the easing ${JSON.stringify(easing)} ` +
              `(expected strictly ascending, de-duplicated values)`
          );
        }
        previous = value;
      }
    }
    const slides = template.slides;
    if (!Array.isArray(slides) || !slides.length) {
      failWithPrefix(`Manifest: template ${key} has no slide list`);
    }
    if (slides.length > 1) {
      multiSlide.push(template);
    }
  }

  // 分表顺序：先 emph，再 entr，再 exit，最后 path（AC-57 —— 不是字典序）。
  const classSequence = templates.map((template) => template.presetClass);
  const expectedSequence = [];
  for (const name of MANIFEST_CLASS_ORDER) {
    for (let index = 0; index < EXPECTED_CLASS_COUNTS[name]; index += 1) {
      expectedSequence.push(name);
    }
  }
  if (JSON.stringify(classSequence) !== JSON.stringify(expectedSequence)) {
    failWithPrefix(
      `Manifest: the presetClass sequence is ${describeClassRuns(classSequence)} ` +
        `(expected emph×22, entr×56, exit×24, path×1)`
    );
  }

  // grpId 来源的可推导性（T-02-45 / GAP-2）：MANIFEST 不新增任何来源字段，
  // 所以「这条记录的 hasGrpId 是不是事实」必须能从「key 在不在 D-35 注入
  // 名单里」推出来。名单与期望条数都从生成器的导出面读（D-07：数字只住一处）。
  const injectionKeys = loadInjectionKeys();
  const expectedInjected = loadGenerator().EXPECTED_GRP_ID_INJECTED;
  const expectedNative = loadGenerator().EXPECTED_GRP_ID_CORPUS_NATIVE;
  if (typeof expectedInjected !== 'number' || typeof expectedNative !== 'number') {
    failWithPrefix(
      'Manifest: the generator does not export EXPECTED_GRP_ID_INJECTED / ' +
        'EXPECTED_GRP_ID_CORPUS_NATIVE'
    );
  }
  let nativeCount = 0;
  let injectedCount = 0;
  for (const template of templates) {
    const key = template && typeof template.key === 'string' ? template.key : '<unknown>';
    const hasGrpId = template && typeof template.hasGrpId === 'boolean' ? template.hasGrpId : null;
    if (hasGrpId === null) {
      failWithPrefix(`Manifest: template ${key} has no boolean hasGrpId`);
    }
    // 严格互补：key 不在注入名单里 <=> hasGrpId 为真。
    if ((!injectionKeys.includes(key)) !== hasGrpId) {
      failWithPrefix(
        `Manifest: template ${key} has hasGrpId=${hasGrpId} but its key is ` +
          `${injectionKeys.includes(key) ? 'in' : 'not in'} GRP_ID_INJECTION_KEYS ` +
          '(the two must be strictly complementary)'
      );
    }
    if (hasGrpId) {
      nativeCount += 1;
    } else {
      injectedCount += 1;
    }
  }
  if (injectedCount !== expectedInjected) {
    failWithPrefix(
      `Manifest: ${injectedCount} template(s) carry hasGrpId=false ` +
        `(expected ${expectedInjected})`
    );
  }
  if (nativeCount !== expectedNative) {
    failWithPrefix(
      `Manifest: ${nativeCount} template(s) carry hasGrpId=true ` +
        `(expected ${expectedNative})`
    );
  }

  // 唯一允许承载两页的模板。
  if (multiSlide.length !== 1) {
    failWithPrefix(
      `Manifest: ${multiSlide.length} template(s) span more than one slide (expected exactly 1)`
    );
  }
  const onlyMulti = multiSlide[0];
  if (
    onlyMulti.key !== EXPECTED_MULTI_SLIDE_TEMPLATE.key ||
    JSON.stringify(onlyMulti.slides) !== JSON.stringify(EXPECTED_MULTI_SLIDE_TEMPLATE.slides)
  ) {
    failWithPrefix(
      `Manifest: the multi-slide template is ${onlyMulti.key} ${JSON.stringify(onlyMulti.slides)} ` +
        `(expected ${EXPECTED_MULTI_SLIDE_TEMPLATE.key} ${JSON.stringify(EXPECTED_MULTI_SLIDE_TEMPLATE.slides)})`
    );
  }

  return templates.length;
}

/**
 * 探针六：库容边界（103 条记录的键、正文与分表归属）。
 *
 * @param {Array<object>} records 全库模板记录
 * @returns {number} 通过边界检查的记录条数
 * @throws {Error} 任一边界契约被违反
 */
function probeLibraryCapacityBoundaries(records) {
  const keys = new Set();
  const bodies = new Set();
  const classCounts = { entr: 0, emph: 0, exit: 0, path: 0 };

  for (const record of records) {
    const key = record && record.presetKey ? record.presetKey : '<unknown>';
    if (keys.has(key)) {
      failWithPrefix(`Library: the template key ${key} appears more than once`);
    }
    keys.add(key);

    if (typeof record.xml !== 'string' || !record.xml.trim()) {
      failWithPrefix(`Template ${key}: the template body is empty`);
    }
    if (bodies.has(record.xml)) {
      failWithPrefix(`Library: the template body of ${key} duplicates another template`);
    }
    bodies.add(record.xml);

    const presetClass = record.presetClass;
    if (
      typeof presetClass !== 'string' ||
      !Object.prototype.hasOwnProperty.call(classCounts, presetClass)
    ) {
      failWithPrefix(
        `Template ${key}: the presetClass ${JSON.stringify(presetClass)} is not one of entr / emph / exit / path`
      );
    }
    classCounts[presetClass] += 1;

    const childTnLstAt = record.xml.lastIndexOf('<p:childTnLst>');
    const innerTree = childTnLstAt === -1 ? '' : record.xml.slice(childTnLstAt);
    const behaviour = BEHAVIOUR_ELEMENTS.filter((name) => innerTree.indexOf(`<${name}`) !== -1);
    if (!behaviour.length) {
      failWithPrefix(`Template ${key}: the inner behaviour tree carries no behaviour element`);
    }
  }

  if (
    JSON.stringify(sortedEntries(classCounts)) !== JSON.stringify(sortedEntries(EXPECTED_CLASS_COUNTS))
  ) {
    failWithPrefix(
      `Library: the presetClass counts are ${JSON.stringify(classCounts)} ` +
        `(expected ${JSON.stringify(EXPECTED_CLASS_COUNTS)})`
    );
  }
  if (records.length !== 103) {
    failWithPrefix(`Library: ${records.length} template record(s) (expected 103)`);
  }
  return records.length;
}

/**
 * 取出片段里所有 `<p:cTn>` 开标签的位置与文本。
 *
 * @param {string} frag 模板正文
 * @returns {Array<{start:number, end:number, text:string}>} 开标签列表（按出现顺序）
 */
function cTnOpenTags(frag) {
  const re = /<p:cTn\b[^>]*>/g;
  const tags = [];
  let match = re.exec(frag);
  while (match !== null) {
    tags.push({
      start: match.index,
      end: match.index + match[0].length,
      text: match[0],
    });
    match = re.exec(frag);
  }
  return tags;
}

/**
 * 摘掉一个开标签上的 grpId 属性。
 *
 * @param {string} tagText 开标签文本
 * @returns {string} 不带 grpId 的开标签文本
 */
function grpIdFreeCTn(tagText) {
  return tagText.replace(/\s*grpId="[^"]*"/, '');
}

/**
 * 给一个开标签补上 grpId 占位符（加在标签收尾的尖括号之前）。
 *
 * @param {string} tagText 开标签文本
 * @returns {string} 带 grpId 占位符的开标签文本
 */
function grpIdBearingCTn(tagText) {
  return tagText.replace(/>$/, ' grpId="__GRPID__">');
}

/**
 * 按开标签序号替换若干个 `<p:cTn>` 开标签。
 *
 * 从后往前替换，前面标签的位置不受影响。
 *
 * @param {string} frag 模板正文
 * @param {Array<{index:number, newText:string}>} edits 要替换的开标签（序号 + 新文本）
 * @returns {string} 替换后的模板正文
 */
function replaceCTnOpenTags(frag, edits) {
  const tags = cTnOpenTags(frag);
  const ordered = edits.slice().sort((a, b) => b.index - a.index);
  let out = frag;
  for (const edit of ordered) {
    const tag = tags[edit.index];
    if (!tag) {
      failWithPrefix(`the grpId negative fixture needs the ${edit.index + 1}-th <p:cTn>`);
    }
    out = out.slice(0, tag.start) + edit.newText + out.slice(tag.end);
  }
  return out;
}

/**
 * 探针七：grpId 的三个负例（GAP-2 / T22）。
 *
 * 三个夹具都从库内真实模板构造，全部必须被 assertTemplate 拒绝：
 *
 *   A 把内层 `<p:cTn>` 的 grpId 摘到中层 `<p:cTn>` —— 整段仍有 grpId，
 *     内层却没有：整段判定会放行，内层判定必须报错；
 *   B 删掉内层 `<p:cTn>` 的 grpId —— 语料没有、键却在注入名单里，
 *     注入器本该补上：补不上必须报错；
 *   C 内层保留 grpId、中层再补一个 —— 全模板出现两次 grpId=，
 *     只允许内层那一个。
 *
 * 夹具若构造不出来（模板骨架变了），这里 fail closed 报错而不是跳过 ——
 * AR-02-07：负例是这道闸门的全部价值，跳过等于闸门消失。
 *
 * @throws {Error} 任一夹具被接受，或报错文案与预期不符
 */
function probeGrpIdNegatives() {
  const records = loadTemplateRecords();
  const byKey = Object.create(null);
  for (const record of records) {
    byKey[record.presetKey] = record;
  }
  const flyTop = byKey.entrance_fly_top;
  const bounce = byKey.entrance_bounce;
  if (!flyTop || !bounce) {
    failWithPrefix(
      'the grpId negative fixtures need the entrance_fly_top and entrance_bounce templates'
    );
  }

  const flyTags = cTnOpenTags(flyTop.xml);
  const bounceTags = cTnOpenTags(bounce.xml);
  if (flyTags.length < 3 || bounceTags.length < 3) {
    failWithPrefix('the grpId negative fixtures need the three-layer <p:cTn> skeleton');
  }

  const cases = [
    {
      id: 'A',
      xml: replaceCTnOpenTags(flyTop.xml, [
        { index: 1, newText: grpIdBearingCTn(flyTags[1].text) },
        { index: 2, newText: grpIdFreeCTn(flyTags[2].text) },
      ]),
      meta: { key: 'entrance_fly_top', hasGrpId: true },
      expected: 'inner p:cTn',
    },
    {
      id: 'B',
      xml: replaceCTnOpenTags(bounce.xml, [
        { index: 2, newText: grpIdFreeCTn(bounceTags[2].text) },
      ]),
      meta: { key: 'entrance_bounce', hasGrpId: false },
      expected: 'inner p:cTn',
    },
    {
      id: 'C',
      xml: replaceCTnOpenTags(flyTop.xml, [
        { index: 1, newText: grpIdBearingCTn(flyTags[1].text) },
      ]),
      meta: { key: 'entrance_fly_top', hasGrpId: true },
      expected: 'expected exactly 1',
    },
  ];

  for (const one of cases) {
    let error = null;
    try {
      assertTemplate(one.xml, one.meta);
    } catch (caught) {
      error = caught;
    }
    if (!error) {
      failWithPrefix(`grpId negative case ${one.id} was accepted`);
    }
    if (!error.message || error.message.indexOf(one.expected) === -1) {
      failWithPrefix(
        `grpId negative case ${one.id} was rejected with an unexpected message: ` +
          `${error.message}`
      );
    }
  }

  process.stdout.write('OK: grpId negatives (3/3 rejected)\n');
}

/**
 * 跑六组聚合探针（先跑全库断言，再跑探针）。
 *
 * @returns {number} 通过的模板条数
 * @throws {Error} 任一聚合断言与实测基线不符
 */
function probeLibrary() {
  const result = assertAllTemplates();
  const records = loadTemplateRecords();
  const baseline = {
    total: 103,
    delayPerTemplate: 2,
    delayTotal: 206,
    // 段时长占位符的两种形态（D3-27）：单段模板带标量 __DUR__，
    // 多段模板带带编号的 __DUR_n__；entrance_appear 一段都不带（零链模板）。
    durScalarTemplates: 59,
    durNumberedTemplates: 43,
    durAbsent: ['entrance_appear'],
    // 段起始延时的占位符（__DELAY_n__）：只落在写了字面 <p:cond delay> 的段上。
    delayNumberedTemplates: 12,
    delayNumberedTotal: 29,
    grpIdTemplates: 103,
    placeholders: [
      '__ID__',
      '__SPID__',
      '__GRPID__',
      '__NODETYPE__',
      '__DELAY__',
      '__DELAY_n__',
      '__DUR__',
      '__DUR_n__',
      '__HIDEDELAY__',
    ],
    exitTemplates: 24,
    transitionOut: 10,
    transitionOutKeys: [
      'exit_fade',
      'exit_wheel_1',
      'exit_wheel_2',
      'exit_wheel_3',
      'exit_wheel_4',
      'exit_wheel_8',
      'exit_wipe_top',
      'exit_wipe_right',
      'exit_wipe_bottom',
      'exit_wipe_left',
    ],
    attrNames: [
      'ppt_x',
      'ppt_y',
      'ppt_w',
      'ppt_h',
      'r',
      'style.rotation',
      'style.visibility',
    ],
  };
  probeGrpIdNegatives();
  probePlaceholderCoverage(records, baseline);
  probeHiddenSemantics(records);
  probeChainLength(records);
  probeExitCharacteristics(records, baseline);
  probeAttributeAllowlist(records, baseline);
  probePlaceholderPlacement(records);
  probeManifestShapeAndOrder();
  probeLibraryCapacityBoundaries(records);
  return result.total;
}

/**
 * CLI 入口。
 *
 * @param {string[]} argv 命令行参数
 * @returns {number} 退出码（0 通过、2 缺少 --all）
 */
function main(argv) {
  const args = Array.isArray(argv) ? argv : [];
  if (args.indexOf('--all') === -1) {
    process.stdout.write('usage: node scripts/assert-animation-templates.cjs --all\n');
    return 2;
  }
  const result = assertAllTemplates();
  probeLibrary();
  const counts = result.counts;
  process.stdout.write(
    `OK: ${result.total} template(s) passed assertions ` +
      `(entr=${counts.entr},emph=${counts.emph},exit=${counts.exit},path=${counts.path})\n`
  );
  return 0;
}

module.exports = { assertTemplate, countOf, assertAllTemplates, probeLibrary };

if (require.main === module) {
  let exitCode = 0;
  try {
    exitCode = main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`${error && error.message ? error.message : String(error)}\n`);
    exitCode = 1;
  }
  if (exitCode) {
    process.exit(exitCode);
  }
}
