# Phase 02: 动画模板库与效果命名映射 - Pattern Map

**Mapped:** 2026-11-24
**Files analyzed:** 7 in scope (5 modified + 2 new) + 13 reference files read for analog search
**Analogs found:** 7/7
**Baseline (authoritative, from 02-CONTEXT.md / 02-RESEARCH.md):** 103 templates / 104 corpus pages — template classes `entr 56 / emph 22 / exit 24 / path 1`; corpus *pages* per class `entr 56 / emph 23 / exit 24 / path 1` (pages 64/65 share one key → 22 emphasis templates from 23 emphasis pages).
**Public contract (6 symbols):** `ANIMATION_REGISTRY`, `getRegistryEntry`, `listEffects`, `getTemplateByPresetKey`, `resolveEffect`, `getEffectByPreset`.
**Runtime export surface:** `src/animations/registry.ts` exports exactly **11** runtime symbols = the 6 contract symbols + **5** non-contract compat symbols (see §1 "Compat layer").

> **Number hygiene.** The 117-effect / 168-template framing is VOID and must not appear in this phase's code or docs. Where the obsolete numbers still live in the repo (`.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md`, `tests/animation-registry.test.cjs:7`, `tests/animation-registry.test.cjs:58`) they are recorded in the [Conflict log](#conflict-log-superseded-numbers--not-propagated) only — D-01 forbids `tests/` edits this phase and X-06 keeps the planning docs untouched.

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `src/animations/registry.ts` (Modified) | service | request-response | itself — `resolverError()` `registry.ts:264-267`, `listPresetKeys()` `registry.ts:275-283`, `FAMILY_BY_CLASS` `registry.ts:147-152` | High — 3 of 3 required patterns already exist in-file, only need extension |
| `scripts/gen-animation-templates.cjs` (Modified) | utility | file-I/O | itself — `checkAll()` `:643-661`, `main(argv)` `:687-708`, `require.main` guard `:710-717` | High — CLI + gate skeleton already in-file |
| `scripts/assert-animation-templates.cjs` (Modified) | test | file-I/O | `scripts/gen-animation-templates.cjs:687-717` (CLI entry) + `scripts/compare-wps-corpus.cjs:236-254` (check-only + summary + exit code) | High — no CLI exists yet; both analogs are exact CLI shapes |
| `scripts/compare-wps-corpus.cjs` (Modified) | utility | file-I/O | itself — `problems[]` collector `:160-199`, stderr/exit `:247-251` | High — only the error prefix changes |
| `package.json` (Modified) | config | file-I/O | itself — `"scripts"` block `:17-32` | High — add npm script aliases only |
| `scripts/assert-registry-contract.cjs` (New) | test | file-I/O | `scripts/assert-animation-templates.cjs:169-177` + `:346` (harness shape) + `tests/load-animation-module.cjs:63-86` (runtime TS loading) + `tests/animation-registry.test.cjs:20-53` (load + assert idiom) | High — every primitive needed exists and is reusable as-is |
| `scripts/assert-publish-surface.cjs` (New) | test | file-I/O | `scripts/paths.cjs:42-47` (`assertFileExists` + `ERROR: …` prefix) + `scripts/compare-wps-corpus.cjs:247-251` (exit-1 gate) | Medium-High — no package.json-reading script exists; the assert/prefix idiom transfers directly |

**Read-only references (named in this map, NOT modified by this phase):**
`src/animations/engine.ts` (consumer of the 5 compat symbols), `src/animations/index.ts` (barrel; header `:8` states "Phase 2 期间这个文件不增删任何一个对外导出"), `src/animations/{entrance,emphasis,exit,path}.ts` + `src/animations/MANIFEST.json` (generated), `specs/wps-office-animation/KEY-MAPPING.md` (generated), `specs/wps-office-animation/动画XML配置/` (read-only corpus, 104 pages), `scripts/paths.cjs`, `tests/load-animation-module.cjs`, `tests/custom-id.test.cjs`.

**Git-tracked verification** (every path named above, via `git ls-files -- <path>`):
TRACKED → `src/animations/registry.ts`, `src/animations/index.ts`, `src/animations/engine.ts`, `src/animations/entrance.ts`, `src/animations/emphasis.ts`, `src/animations/exit.ts`, `src/animations/path.ts`, `src/animations/MANIFEST.json`, `scripts/gen-animation-templates.cjs`, `scripts/assert-animation-templates.cjs`, `scripts/compare-wps-corpus.cjs`, `scripts/paths.cjs`, `package.json`, `tests/load-animation-module.cjs`, `tests/custom-id.test.cjs`, `specs/wps-office-animation/KEY-MAPPING.md`, `specs/wps-office-animation/动画XML配置/slide001_entrance_appear.xml`, `.planning/codebase/CONVENTIONS.md`.
NOT TRACKED YET (new in this phase, must be added by the implementer) → `scripts/assert-registry-contract.cjs`, `scripts/assert-publish-surface.cjs`.

---

## Pattern Assignments

### 1. `src/animations/registry.ts` (Modified)

**Role & data flow.** service / request-response. It is the single query authority over the four generated template tables. Input = effect name, presetKey, or (presetClass, presetID); output = registry entry, template body, effect-name list, or preset hit summary. It reads nothing at runtime (`src/animations/index.ts:22-23`: "运行时不得读文件").

**Closest existing analog.** The file itself: the error constructor at `src/animations/registry.ts:264-267`, the sorted key lister at `src/animations/registry.ts:275-283`, and the class→family table at `src/animations/registry.ts:147-152` already provide most of what D-09 / D-10 / D-13 need.

#### Imports pattern — `src/animations/registry.ts:37-41` (NO new import needed)

```typescript
import { entranceTemplates } from './entrance';
import { emphasisTemplates } from './emphasis';
import { exitTemplates } from './exit';
import { pathTemplates } from './path';
import { encodeXmlEntities } from '../gen-utils';
```

D-09 groups the available-name list by family. `FAMILY_BY_CLASS` already holds the class→family mapping, so grouping needs **no new import and no new constant** — reuse it.

```typescript
// src/animations/registry.ts:146-152
/** 家族 ↔ presetClass 的换算（全仓唯一一份；引擎的 `TYPE_TO_PRESET_CLASS` 与之一致）。 */
const FAMILY_BY_CLASS: Record<string, EffectMapping['type']> = {
  entr: 'in',
  emph: 'attention',
  exit: 'out',
  path: 'path',
};
```

#### Core pattern A — sorted, prototype-safe lookup + registry construction

```typescript
// src/animations/registry.ts:154-173
/** 分类模板表 —— `getTemplateByPresetKey()` 在这里合并查表。 */
const TEMPLATE_TABLES: Record<string, Record<string, AnimationTemplate>> = {
  entr: entranceTemplates,
  emph: emphasisTemplates,
  exit: exitTemplates,
  path: pathTemplates,
};

/** 模板库的四个 presetClass 名字（查表用，避免直接碰原型链）。 */
const TEMPLATE_CLASS_NAMES: Set<string> = new Set<string>(Object.keys(TEMPLATE_TABLES));

export const ANIMATION_REGISTRY: Record<string, EffectMapping> = Object.create(
  null
) as Record<string, EffectMapping>;
```

```typescript
// src/animations/registry.ts:196-197
/** 会被显式拒绝的效果名：它们能顺着原型链伪装成注册表里的条目。 */
const FORBIDDEN_EFFECT_NAMES = ['__proto__', 'constructor', 'prototype'];
```

```typescript
// src/animations/registry.ts:450-475
export function getRegistryEntry(effect: string): EffectMapping | undefined {
  if (typeof effect !== 'string') {
    return undefined;
  }
  if (FORBIDDEN_EFFECT_NAMES.indexOf(effect) !== -1) {
    return undefined;
  }
  if (!Object.prototype.hasOwnProperty.call(ANIMATION_REGISTRY, effect)) {
    return undefined;
  }
  return ANIMATION_REGISTRY[effect];
}

export function listEffects(type?: 'in' | 'out' | 'attention' | 'path'): string[] {
  const names = Object.keys(ANIMATION_REGISTRY).sort();
  if (!type) {
    return names;
  }
  return names.filter((name) => ANIMATION_REGISTRY[name].type === type);
}
```

#### Core pattern B — error construction (D-06 prefix + D-10 machine-readable code)

Current state — the prefix template already exists, the code field does not:

```typescript
// src/animations/registry.ts:264-272
/** 统一错误前缀：`ERROR: <api>() error: <原因>`（D-15）。 */
function resolverError(api: string, reason: string): Error {
  return new Error(`ERROR: ${api}() error: ${reason}`);
}

/** 把调用方给的取值转义后再放进错误信息，避免回显被当成结构化内容。 */
function escapeForMessage(value: unknown): string {
  return escapeTemplateValue(typeof value === 'string' ? value : String(value));
}
```

Target shape (D-10: text marker `[E-ANIM-…]` **and** `error.code`; keep the `ERROR: <api>() error: ` prefix intact):

```typescript
// shape to implement — extend resolverError with an optional code
function resolverError(api: string, reason: string, code?: string): Error {
  const message = code
    ? `ERROR: ${api}() error: [${code}] ${reason}`
    : `ERROR: ${api}() error: ${reason}`;
  const error = new Error(message);
  if (code) {
    error.code = code;
  }
  return error;
}
```

Call sites that must carry a code (one code per distinct failure cause; keep them separate from the harness rule-number namespace `E-ANIM-005B`):

| Site | Anchor | Cause | Suggested code |
|---|---|---|---|
| unknown effect name | `registry.ts:296-300` | name not in registry | `E-ANIM-101` |
| reserved/prototype name | `registry.ts:289-295` | `__proto__` / `constructor` / `prototype` | `E-ANIM-102` |
| type mismatch | `registry.ts:647-653` | `opts.type` ≠ entry family | `E-ANIM-103` |
| direction rejected | `registry.ts:655-662` and `:667-673` | direction folded into key name | `E-ANIM-104` |
| params rejected | `registry.ts:675` → `validateParams` `:309` | non-empty param key | `E-ANIM-105` |
| unknown presetKey | `registry.ts:498-502` | key not in any table | `E-ANIM-106` |

#### Core pattern C — D-09 grouped available-name list

Current (single-line join — the G-06 defect):

```typescript
// src/animations/registry.ts:285-301
function unknownEffectError(effect: unknown): Error {
  const shown = escapeForMessage(effect);
  const available = listEffects();
  if (typeof effect === 'string' && FORBIDDEN_EFFECT_NAMES.indexOf(effect) !== -1) {
    return resolverError(
      'resolveEffect',
      `拒绝保留属性名 "${shown}"：它会顺着原型链伪装成注册表条目（原型防御）。` +
        `可用效果名（共 ${available.length} 个）：${available.join('、')}`
    );
  }
  return resolverError(
    'resolveEffect',
    `未知效果名 "${shown}"（效果名大小写敏感；键名形如 entrance_fade、exit_zoom_out_bottom）。` +
      `可用效果名（共 ${available.length} 个）：${available.join('、')}`
  );
}
```

Target shape — group by family, label each group with its count, list **all** names, no truncation. `listPresetKeys()` is the sorted key universe; `listEffects(type)` already filters by family:

```typescript
// src/animations/registry.ts:274-283 — sorted universe of instance keys
function listPresetKeys(): string[] {
  const keys: string[] = [];
  for (const className of Object.keys(TEMPLATE_TABLES)) {
    for (const key of Object.keys(TEMPLATE_TABLES[className])) {
      keys.push(key);
    }
  }
  return keys.sort();
}
```

Grouping shape to implement (family order in / attention / out / path, per D-09):

```typescript
// shape to implement
function listAvailableEffectsByFamily(): string[] {
  const groups: string[] = [];
  for (const family of ['in', 'attention', 'out', 'path']) {
    const names = listEffects(family as 'in' | 'attention' | 'out' | 'path');
    if (!names.length) continue;
    groups.push(`[${family}] (${names.length} 个)：${names.join('、')}`);
  }
  return groups;
}
```

#### Core pattern D — AC-24 sorted `presetKeys` (the defect to fix)

```typescript
// src/animations/registry.ts:582-623  (current — presetKeys collected in Object.keys() insertion order, NOT sorted)
export function getEffectByPreset(
  presetClass: string,
  presetID: number | string
): EffectByPresetResult {
  if (typeof presetClass !== 'string' || !TEMPLATE_CLASS_NAMES.has(presetClass)) {
    return { found: false, presetKeys: [], isCombo: false, isPath: false, templateCount: 0 };
  }
  const wanted = normalizePresetID(presetID);
  if (wanted === null) {
    return { found: false, presetKeys: [], isCombo: false, isPath: false, templateCount: 0 };
  }
  const table = TEMPLATE_TABLES[presetClass];
  const presetKeys: string[] = [];
  let isCombo = false;
  for (const key of Object.keys(table)) {
    const template = table[key];
    if (!template || template.presetClass !== presetClass || template.presetId !== wanted) {
      continue;
    }
    presetKeys.push(template.presetKey);
    if (countBehaviorNodes(template.xml) >= 2) {
      isCombo = true;
    }
  }
  if (presetKeys.length === 0) {
    return { found: false, presetKeys: [], isCombo: false, isPath: false, templateCount: 0 };
  }
  const comboKeys = comboPresetKeys();
  for (const presetKey of presetKeys) {
    if (comboKeys.has(presetKey)) {
      isCombo = true;
      break;
    }
  }
  return {
    found: true,
    presetKeys,          // ← must become sorted (AC-24)
    isCombo,
    isPath: presetClass === 'path',
    templateCount: presetKeys.length,
  };
}
```

Fix shape — sort at the collection site, using the default `Array.prototype.sort()` (UTF-16 code-unit order; **do not** use `localeCompare`, AC-20):

```typescript
// shape to implement
presetKeys.sort();      // or: const presetKeys = [...matching].sort();
```

**Do not** "fix" AC-24 by re-sorting the generator output — `scripts/gen-animation-templates.cjs:469-480` emits templates in `presetClass → presetId → presetSubtype → presetKey` order and AC-57 depends on that 分表顺序.

#### Core pattern E — D-13 compat layer grouping + ```deprecated`

The 5 non-contract symbols (group them under one "非契约兼容层" block with ```deprecated` notes; keep them exported — D-16 defers physical deletion to Phase 03/04/05):

| Symbol | Definition | Consumed at |
|---|---|---|
| `DIRECTION_PRESET_MAP` | `registry.ts:243-246` | `src/animations/engine.ts:97` |
| `deriveDirectionFromParams` | `registry.ts:697-704` | `src/animations/engine.ts:98` |
| `escapeTemplateValue` | `registry.ts:712-714` | `src/animations/engine.ts:99` |
| `validateParamsForPresetKey` | `registry.ts:429-442` | `src/animations/engine.ts:103` |
| `listParamsKeysForPresetKey` | `registry.ts:419-421` | `src/animations/index.ts:13-14` (doc) / `:37` (re-export) |

```typescript
// src/animations/engine.ts:92-105 — the only reason the compat layer still exists
import { entranceTemplates } from './entrance';
import { emphasisTemplates } from './emphasis';
import { exitTemplates } from './exit';
import { pathTemplates } from './path';
import {
  DIRECTION_PRESET_MAP,
  deriveDirectionFromParams,
  escapeTemplateValue,
  getRegistryEntry,
  getTemplateByPresetKey,
  resolveEffect,
  validateParamsForPresetKey,
} from './registry';
import type { AnimationTemplate } from './registry';
```

Note: `escapeTemplateValue` is imported at `src/animations/engine.ts:99`, so the compat set is **five**, not four (X-02).

Existing export shapes to copy the doc-comment style from:

```typescript
// src/animations/registry.ts:687-704
/**
 * 从写法 B 的方向参数反推方向。
 *
 * 语料重建后方向折进键名，不存在参数编码方向的效果，因此恒返回 undefined
 * （引擎据此不换模板、也不告警）。导出保留是因为引擎引用这个函数。
 *
 * @param {string} effect 效果名
 * @param {Record<string,string>} params 方向参数（可为空）
 * @returns {AnimationDirection|undefined} 恒为 undefined
 */
export function deriveDirectionFromParams(
  effect: string,
  params: Record<string, string>
): AnimationDirection | undefined {
  void effect;
  void params;
  return undefined;
}
```

```typescript
// src/animations/registry.ts:706-714
/**
 * 把调用方给的取值转义成可以安全写进占位符的文本。
 *
 * 回填 `__ID__` / `__SPID__` 等占位符时必须走这里，否则用户数据会被
 * PowerPoint 当成结构解析。
 */
export function escapeTemplateValue(value: string): string {
  return encodeXmlEntities(value === undefined || value === null ? '' : String(value));
}
```

#### Error handling pattern

- Layering (D-11) is already correct and must be preserved: read-only faces return instead of throwing — `getRegistryEntry` → `undefined` (`registry.ts:450-461`), `getEffectByPreset` → `{ found: false, … }` (`registry.ts:586-592`, `:606-608`), `listEffects` → array (`registry.ts:469-475`); only `resolveEffect` (`:641-685`) and `getTemplateByPresetKey` (`:488-503`) throw.
- Every throwing face goes through `resolverError()` so the D-06 prefix is repo-wide uniform.
- Caller-supplied values are always echoed through `escapeForMessage()` → `escapeTemplateValue()` → `encodeXmlEntities` (X-04: `escapeTemplateValue('a&b<c>"d"')` === `a&amp;b&lt;c&gt;&quot;d&quot;`).

#### Validation pattern (D-12 — make the three boundaries executable)

```typescript
// src/animations/registry.ts:655-675 — current direction/params boundaries
if (opts.direction !== undefined) {
  throw resolverError(
    'resolveEffect',
    `效果 "${escapeForMessage(effect)}" 的方向已折进动画键名（文档 §5），不再接受 ` +
      `direction="${escapeForMessage(opts.direction)}"。要换方向请直接换带方向的键名` +
      `（例：entrance_fly_bottom / exit_zoom_out_right）；可用方向取值：${VALID_DIRECTIONS.join('、')}。`
  );
}

const requested = opts.params || {};
const requestedKeys = Object.keys(requested);
const requestedDirectionKeys = requestedKeys.filter(isDirectionParamKey);
if (requestedDirectionKeys.length > 0) {
  throw resolverError(
    'resolveEffect',
    `效果 "${escapeForMessage(effect)}" 的方向已折进动画键名（文档 §5），不再接受方向参数 ` +
      `${requestedDirectionKeys.map((key) => `"${escapeForMessage(key)}"`).join('、')}。`
  );
}

const validated = validateParams(effect, entry, requested);
```

D-12 requires three written-down, executable rules: (1) `opts.direction` present and `!== undefined` (including `null` / `''`) → error; (2) `params` `{}` or absent → OK; (3) any params key → error (empty whitelist). Rule (1) already matches (`!== undefined` catches `null`); rules (2)/(3) live in `validateParams` / `validateParamsCore` (`registry.ts:309-323`, `:328-396`) — verify they accept `{}` and reject every non-empty key, then document them in the JSDoc of `resolveEffect` (`registry.ts:625-640`).

#### Testing pattern

- **New gate:** `node scripts/assert-registry-contract.cjs` (see §6) — asserts the runtime export set, the 6/5 split, the throwing-vs-returning layering, the sorted `presetKeys`, and the D-12 boundaries.
- **Read-only analog of the same assertions:** `tests/animation-registry.test.cjs:20-53` shows the load + assert idiom (`loadTsModule` + `check` / `checkTrue`). D-01 forbids editing `tests/`, so this file is evidence, not a target. **Its hard-coded numbers (`:7`, `:58`) are the obsolete 117-effect framing — do not copy them into new code.**

---

### 2. `scripts/gen-animation-templates.cjs` (Modified)

**Role & data flow.** utility / file-I/O. Reads the read-only corpus (`specs/wps-office-animation/动画XML配置/`), placeholderizes each page, validates it with the shared harness, and emits 4 template modules + `MANIFEST.json`. Its `--check` mode is the byte-exact gate for the whole phase.

**Closest existing analog.** Its own `checkAll()` (`:643-661`) and `main(argv)` (`:687-708`) — the phase only *adds* assertions to an existing gate, it does not build a new runner.

#### Imports pattern — `scripts/gen-animation-templates.cjs:28-34`

```javascript
'use strict';

const fs = require('fs');
const path = require('path');

const { REPO_ROOT, ANIMATIONS_DIR, WPS_CORPUS_DIR, listCorpusFiles } = require('./paths.cjs');
const { assertTemplate } = require('./assert-animation-templates.cjs');
```

D-14 (11-export guard) and D-15 (publish-surface guard) need two more imports; both must resolve to the repo root without hard-coded Windows separators (the corpus path contains Chinese characters — always `path.join`):

```javascript
// shape to implement — new requires, repo-root relative
const { loadTsModule } = require('../tests/load-animation-module.cjs');   // runtime export enumeration
// package.json + paths come from REPO_ROOT / path.join (see paths.cjs:16-34)
```

#### Core pattern A — the count truth source (D-07: stays HERE, must not move into `registry.ts`)

```javascript
// scripts/gen-animation-templates.cjs:74-89
/**
 * 全库条数（语料重建锁定）：
 *   entr 56 + emph 22 + exit 24 + path 1 = 103。
 *
 * emph 是 22 而不是 23 —— 第 64 / 65 页共用同一个键与同一个模板体。
 * 这是一条自校验：生成器发射出去的库必须正好是这些数，不多不少。
 */
const LIBRARY_COUNTS = { entr: 56, emph: 22, exit: 24, path: 1 };
const EXPECTED_LIBRARY_TOTAL = 103;

/** 语料自身的条数（页 / 唯一键 / 唯一模板体）。 */
const EXPECTED_CORPUS_PAGES = 104;
const EXPECTED_CORPUS_KEYS = 103;
const EXPECTED_CORPUS_BODIES = 103;

/** 语料文件的名字前缀 —— `slideNNN_<键>.xml`。 */
const CORPUS_NAME_RE = /^slide(\d{3})_([A-Za-z0-9_-]+)\.xml$/;
```

These five constants are exported and are the **only** place the numbers live:

```javascript
// scripts/gen-animation-templates.cjs:719-737
module.exports = {
  // 计数真相源（D-19）：回归测试对着这两个常量断言库容，不在测试里再抄数字。
  LIBRARY_COUNTS,
  EXPECTED_LIBRARY_TOTAL,
  // 语料自身的条数。
  EXPECTED_CORPUS_PAGES,
  EXPECTED_CORPUS_KEYS,
  EXPECTED_CORPUS_BODIES,
  generateAll,
  checkAll,
  extractTemplates,
  extractRawContainers,
  placeholderize,
  readMeta,
  readCorpus,
  parseHeader,
  computeDefaultDuration,
  collectEasing,
};
```

#### Core pattern B — D-05: collect ALL same-key conflicts, then report once

Current (fail-fast at the first conflict — the G-04 defect):

```javascript
// scripts/gen-animation-templates.cjs:405-419
    const template = placeholderize(raw);
    // 共享 harness说了算：任何一条不变量被违反都拦下这条模板。
    assertTemplate(template, { key: header.key, hasGrpId: meta.hasGrpId });

    if (byKey.has(header.key)) {
      const known = byKey.get(header.key);
      if (known.xml !== template) {
        throw new Error(
          `ERROR: pages ${known.slides.join(' / ')} and ${header.page} share the key "${header.key}" ` +
            'but carry different template bodies'
        );
      }
      known.slides.push(header.page);
      continue;
    }
```

Target shape — push into a `conflicts[]` array (key + page pair + differing line), keep scanning, and throw **once** after the loop:

```javascript
// shape to implement
const conflicts = [];
// …inside the per-page loop:
if (byKey.has(header.key)) {
  const known = byKey.get(header.key);
  if (known.xml !== template) {
    conflicts.push(
      `pages ${known.slides.join(' / ')} and ${header.page} share the key "${header.key}" ` +
        `but carry different template bodies (first difference at line ${firstDifferingLine(known.xml, template)})`
    );
    continue;
  }
  known.slides.push(header.page);
  continue;
}
// …after the loop, before the count self-checks:
if (conflicts.length) {
  throw new Error(
    `ERROR: ${conflicts.length} same-key/different-body conflict(s):\n  ` + conflicts.join('\n  ')
  );
}
```

`firstDifferingLine(current, expected)` already exists at `scripts/gen-animation-templates.cjs:670-680` — reuse it for the "differing line" field D-05 asks for.

#### Core pattern C — D-14 + D-15 + D-02: the `--check` orchestration

Current gate (byte compare only):

```javascript
// scripts/gen-animation-templates.cjs:643-708
function checkAll() {
  const files = generateAll();
  const checked = [];

  for (const relativePath of Object.keys(files).sort()) {
    const absolute = path.join(REPO_ROOT, relativePath);
    if (!fs.existsSync(absolute)) {
      throw new Error(`ERROR: ${relativePath} does not exist — run node scripts/gen-animation-templates.cjs`);
    }
    const current = fs.readFileSync(absolute, 'utf8');
    if (current !== files[relativePath]) {
      const line = firstDifferingLine(current, files[relativePath]);
      throw new Error(`ERROR: ${relativePath} differs from the generator output at line ${line}`);
    }
    checked.push(relativePath);
  }

  return checked;
}

function main(argv) {
  const checkOnly = argv.indexOf('--check') !== -1;

  if (checkOnly) {
    const checked = checkAll();
    console.log(`OK: ${checked.length} generated file(s) match the committed sources:`);
    for (const relativePath of checked) {
      console.log(`  - ${relativePath}`);
    }
    return;
  }

  const files = generateAll();
  for (const relativePath of Object.keys(files).sort()) {
    const absolute = path.join(REPO_ROOT, relativePath);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(absolute, files[relativePath], 'utf8');
    console.log(`wrote ${relativePath}`);
  }
  console.log(`(source of truth: ${WPS_CORPUS_DIR}, never modified)`);
  console.log(`(output directory: ${ANIMATIONS_DIR})`);
}
```

Target orchestration (D-02 + the research's recommended order — byte compare → 103 × `assertTemplate` → registry 11-export set → `package.json` files assert):

```javascript
// shape to implement — inside main()'s checkOnly branch
if (checkOnly) {
  const checked = checkAll();                       // 1) byte compare (existing)
  assertAllTemplates();                            // 2) per-template assertTemplate (existing helper at :407)
  assertRegistryExportSurface();                   // 3) D-14: exactly 11 runtime exports
  assertPublishSurface();                          // 4) D-15: package.json files === ["dist","types"]
  console.log(`OK: ${checked.length} generated file(s) match the committed sources:`);
  for (const relativePath of checked) {
    console.log(`  - ${relativePath}`);
  }
  return;
}
```

The 103 × `assertTemplate` step already exists inside `extractTemplates()` (`scripts/gen-animation-templates.cjs:405-407`), which `generateAll()` calls — so step (2) is satisfied by construction as long as the guard runs *after* `checkAll()`. Make it explicit (loop over the extracted templates, or assert the count) so the gate cannot silently skip it.

#### Error handling pattern

- Generator errors use the plain `ERROR: …` prefix today; D-06 wants the repo-wide `ERROR: <source>() error: <reason>` grammar — i.e. `ERROR: gen-animation-templates.cjs() error: …`. Keep the message body intact (it carries the file path + line number).
- The CLI wrapper is already the correct shape:

```javascript
// scripts/gen-animation-templates.cjs:710-717
if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error && error.message ? error.message : error);
    process.exit(1);
  }
}
```

#### Validation pattern

```javascript
// scripts/gen-animation-templates.cjs:437-466 — self-checks that pin the library size
if (byKey.size !== EXPECTED_CORPUS_KEYS) {
  throw new Error(`ERROR: the corpus yields ${byKey.size} animation keys (expected ${EXPECTED_CORPUS_KEYS})`);
}
const pages = [...byKey.values()].reduce((sum, one) => sum + one.slides.length, 0);
if (pages !== EXPECTED_CORPUS_PAGES) {
  throw new Error(`ERROR: the corpus templates cover ${pages} pages (expected ${EXPECTED_CORPUS_PAGES})`);
}

// 全库条数自校验：发射出去的库必须正好是这些数。
const counts = Object.create(null);
for (const template of byKey.values()) {
  counts[template.presetClass] = (counts[template.presetClass] || 0) + 1;
}
```

Note `Object.create(null)` for the counter map — same prototype-safety rule as the registry.

#### Testing pattern

- `node scripts/gen-animation-templates.cjs --check` is the byte-exact gate (`package.json:27` → `"gen:animations:check"`).
- After the change it must additionally assert: the 11-export registry surface (D-14), the publish surface (D-15), and — via the shared harness — all 103 templates (D-02).

---

### 3. `scripts/assert-animation-templates.cjs` (Modified)

**Role & data flow.** test / file-I/O. Today it is a pure library (`assertTemplate(frag, meta)` over a template string) with **no CLI** — the G-01 gap. This phase adds an `--all` CLI that walks the corpus and runs the harness over every page, then orchestrates the registry/publish guards.

**Closest existing analog.** `scripts/gen-animation-templates.cjs:687-717` for the CLI shape and `scripts/compare-wps-corpus.cjs:236-254` for the check-only + summary + exit-code shape.

#### Imports pattern — `scripts/assert-animation-templates.cjs:34` region

The harness currently has no `fs` / `path` imports; the `--all` CLI needs them plus the corpus listing from `paths.cjs`:

```javascript
// shape to implement
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, WPS_CORPUS_DIR, listCorpusFiles } = require('./paths.cjs');
```

#### Core pattern A — the assertion core (do not change the rules, only the message prefix)

```javascript
// scripts/assert-animation-templates.cjs:169-177
function assertTemplate(frag, meta) {
  const key = meta && meta.key ? meta.key : '<unknown>';
  const fail = (message, code) => {
    const error = new Error(`Template ${key}: ${message}`);
    if (code) {
      error.code = code;
    }
    throw error;
  };
  …
}
```

D-06 requires the unified `ERROR: <source>() error: <reason>` prefix on this message too, while **keeping** `error.code` (the harness rule-number namespace, e.g. `E-ANIM-005B`, stays separate from the registry's `E-ANIM-1xx` codes):

```javascript
// shape to implement
const fail = (message, code) => {
  const error = new Error(`ERROR: assert-animation-templates.cjs() error: Template ${key}: ${message}`);
  if (code) {
    error.code = code;
  }
  throw error;
};
```

#### Core pattern B — rule numbering stays as-is

```javascript
// scripts/assert-animation-templates.cjs:305-315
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
```

#### Core pattern C — the missing CLI (G-01)

```javascript
// scripts/assert-animation-templates.cjs:346 — today: library only, no CLI
module.exports = { assertTemplate, countOf };
```

Target shape — keep `module.exports` (the generator imports it at `scripts/gen-animation-templates.cjs:34`) and **add** a CLI entry, copying the `require.main === module` idiom:

```javascript
// shape to implement
function main(argv) {
  const all = argv.indexOf('--all') !== -1;
  if (!all) {
    console.error('usage: node scripts/assert-animation-templates.cjs --all');
    process.exit(2);
  }
  // walk the corpus, run assertTemplate over every page's template body,
  // print a per-class summary, exit 1 on the first failure.
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error && error.message ? error.message : error);
    process.exit(1);
  }
}

module.exports = { assertTemplate, countOf };
```

The corpus walk itself already exists in the generator (`scripts/gen-animation-templates.cjs:374-435`) — reuse `extractTemplates()` / `readCorpus()` via `require('./gen-animation-templates.cjs')` rather than re-implementing the parsing. Beware the circular import: `gen-animation-templates.cjs` requires `assert-animation-templates.cjs` at `:34`, so the `--all` CLI must **require the generator lazily** (inside `main()`) or the orchestration must live in the generator. Lazy require inside `main()` is the low-risk option.

#### Error handling pattern

- `fail(message, code)` throws `Error` with `error.code` attached (D-06 keeps the code).
- The CLI catches, prints `error.message`, exits 1 — same as `scripts/gen-animation-templates.cjs:710-717`.

#### Validation pattern

The harness itself *is* the validation layer: rules ①–⑤ + ⑤-b + 附加一 / 附加二 (`scripts/assert-animation-templates.cjs:186-343`). The `--all` CLI adds only the corpus-wide traversal and the page/key counts (104 pages → 103 unique keys → 103 bodies).

#### Testing pattern

`node scripts/assert-animation-templates.cjs --all` (new command, C3).

---

### 4. `scripts/compare-wps-corpus.cjs` (Modified)

**Role & data flow.** utility / file-I/O. Cross-checks the read-only corpus against `src/animations/MANIFEST.json` and against §5 of the WPS spec doc, and (outside `--check`) regenerates `specs/wps-office-animation/KEY-MAPPING.md`.

**Closest existing analog.** Itself — the `problems[]` collector and the stderr/exit block.

#### Core pattern — problems collector + hard gates (the D-06 target)

```javascript
// scripts/compare-wps-corpus.cjs:170-185
  // 硬闸门（不通过即退出 1）
  if (instances.length !== paths.EXPECTED_CORPUS_SLIDES) {
    problems.push('corpus holds ' + instances.length + ' pages (expected ' + paths.EXPECTED_CORPUS_SLIDES + ')');
  }
  if (uniqueKeys.size !== 103) problems.push('corpus holds ' + uniqueKeys.size + ' unique keys (expected 103)');
  if (uniqueTriplets.size !== 85) problems.push('corpus holds ' + uniqueTriplets.size + ' unique triplets (expected 85)');
  if (uniqueBodies.size !== 103) problems.push('corpus holds ' + uniqueBodies.size + ' distinct template bodies (expected 103)');
  const EXPECTED_CLASSES = { entr: 56, emph: 23, exit: 24, path: 1 };
  const sortedKeys = Object.keys(classes).sort().join(',');
  const expectedKeys = Object.keys(EXPECTED_CLASSES).sort().join(',');
  if (sortedKeys !== expectedKeys || expectedKeys.split(',').some(key => classes[key] !== EXPECTED_CLASSES[key])) {
    problems.push('class distribution drifted: ' + JSON.stringify(classes));
  }
```

Note the two different counting bases, both correct (X-05): `EXPECTED_CLASSES.emph = 23` counts **corpus pages**; `LIBRARY_COUNTS.emph = 22` counts **templates** (pages 64/65 share one key).

#### Error handling pattern

```javascript
// scripts/compare-wps-corpus.cjs:236-254
  if (!checkOnly) fs.writeFileSync(OUTPUT, report, 'utf8');
  process.stdout.write(
    'pages=' + instances.length +
      ' keys=' + uniqueKeys.size +
      ' bodies=' + uniqueBodies.size +
      ' triplets=' + uniqueTriplets.size +
      ' classes=' + JSON.stringify(classes) +
      ' templates=' + JSON.stringify(templatesByClass) +
      ' manifest=' + manifest.total +
      '\n',
  );
  if (problems.length) {
    process.stderr.write('ERROR: ' + problems.length + ' corpus/spec disagreement(s):\n  ' + problems.join('\n  ') + '\n');
    process.exit(1);
  }
  process.stdout.write('OK' + (checkOnly ? ' (check only, nothing written)' : ' -> ' + OUTPUT) + '\n');
}

main();
```

D-06 change: the stderr line becomes the unified grammar, e.g. `ERROR: compare-wps-corpus.cjs() error: N corpus/spec disagreement(s): …`. Keep the machine-readable `ERROR: ` marker at the head of the line and keep `process.exit(1)`.

#### Validation pattern

Every discrepancy is appended to `problems[]` (never thrown), and the process exits 1 at the end — a "collect all, report once" shape, the same shape D-05 asks the generator to adopt for key conflicts.

#### Testing pattern

`node scripts/compare-wps-corpus.cjs --check` (`package.json:29` → `"corpus:check"`). Output today: `pages=104 keys=103 bodies=103 triplets=85 classes={…} templates={…} manifest=103`.

---

### 5. `package.json` (Modified)

**Role & data flow.** config / file-I/O. Declares the npm script aliases that CI / humans run, and the publish surface that D-15 guards.

```json
// package.json:12-32
  "files": [
    "dist",
    "types"
  ],
  "types": "types",
  "scripts": {
    "build": "rollup -c",
    …
    "test": "node tests/run-all.cjs",
    "test:com": "node tests/com-animation.test.cjs --full",
    "test:com:ps": "powershell -ExecutionPolicy Bypass -File scripts/com-verify.ps1",
    "gen:animations": "node scripts/gen-animation-templates.cjs",
    "gen:animations:check": "node scripts/gen-animation-templates.cjs --check",
    "corpus:map": "node scripts/compare-wps-corpus.cjs",
    "corpus:check": "node scripts/compare-wps-corpus.cjs --check",
    …
  },
```

**Pattern.** Add aliases for the two new gate scripts, mirroring the existing `:26-29` naming style (verb + `:check` suffix):

```json
// shape to implement
    "gen:animations:check": "node scripts/gen-animation-templates.cjs --check",
    "animations:assert": "node scripts/assert-animation-templates.cjs --all",
    "registry:check": "node scripts/assert-registry-contract.cjs",
    "publish:check": "node scripts/assert-publish-surface.cjs",
```

The `"files": ["dist","types"]` array (`package.json:12-15`) is the exact value D-15 asserts; **do not** change it — the guard script must fail if it ever does.

#### Error handling / validation pattern

`package.json` has no error path — the publish-surface guard (see §7) reads this file and is the enforcement point.

#### Testing pattern

`npm run gen:animations:check`, `npm run corpus:check`, plus the two new aliases. `npm test` (`package.json:23`) is observation-only for this phase (D-04 / X-07: `tests/run-all.cjs` currently reports 17 files / 16 failed — pre-existing, not this phase's regression).

---

### 6. `scripts/assert-registry-contract.cjs` (New)

**Role & data flow.** test / file-I/O. Loads `src/animations/registry.ts` at runtime, enumerates its runtime exports, and asserts the 6-symbol contract / 5-symbol compat split plus the behavioral contracts (layering, sorted `presetKeys`, D-12 boundaries, error prefix + `error.code`).

**Closest existing analog.** Three reusable pieces:

1. Harness shape — `scripts/assert-animation-templates.cjs:169-177` (inner `fail()` with `error.code`) and `:346` (`module.exports = { … }`).
2. Runtime TS loading — `tests/load-animation-module.cjs:63-88`:

```javascript
// tests/load-animation-module.cjs:63-88 (condensed shape)
function loadTsModule(relPath, fromDir) {
  // resolve .ts / /index.ts, transpile with ts.transpileModule, evaluate with
  // new Function('exports','require','module','__filename','__dirname', js)
  …
}
module.exports = { loadTsModule };
```

3. Load + assert idiom — `tests/animation-registry.test.cjs:20-53`:

```javascript
// tests/animation-registry.test.cjs:20-53
const path = require('path');
const { loadTsModule } = require(path.join(__dirname, 'load-animation-module.cjs'));

const registry = loadTsModule('src/animations/registry.ts');
const engine = loadTsModule('src/animations/engine.ts');
const templateTables = {
  entr: loadTsModule('src/animations/entrance.ts').entranceTemplates,
  emph: loadTsModule('src/animations/emphasis.ts').emphasisTemplates,
  exit: loadTsModule('src/animations/exit.ts').exitTemplates,
  path: loadTsModule('src/animations/path.ts').pathTemplates,
};

const MAX_LOGGED = 140;

function brief(value) {
  const text = JSON.stringify(value);
  if (typeof text !== 'string') return String(value);
  return text.length > MAX_LOGGED ? `${text.slice(0, MAX_LOGGED)}…(${text.length} chars)` : text;
}

let failures = 0;
let checks = 0;
function check(label, actual, expected) {
  checks++;
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${brief(actual)} expected ${brief(expected)}`);
}
```

**Ground truth for the export set** (verified by running the loader against the current tree — read-only probe):

```
RUNTIME_EXPORTS=11
ANIMATION_REGISTRY,DIRECTION_PRESET_MAP,deriveDirectionFromParams,escapeTemplateValue,getEffectByPreset,
getRegistryEntry,getTemplateByPresetKey,listEffects,listParamsKeysForPresetKey,resolveEffect,validateParamsForPresetKey
```

Split:
- **Contract (6):** `ANIMATION_REGISTRY`, `getRegistryEntry`, `listEffects`, `getTemplateByPresetKey`, `resolveEffect`, `getEffectByPreset`
- **Compat (5):** `DIRECTION_PRESET_MAP`, `deriveDirectionFromParams`, `escapeTemplateValue`, `listParamsKeysForPresetKey`, `validateParamsForPresetKey`

**Important counting rule:** count **runtime value exports** (`Object.keys(module)`), not the text `export` — `registry.ts` also exports 6 pure types (`AnimationDirection` `:44`, `AnimationTemplate` `:55`, `EffectMapping` `:77`, `ResolveOptions` `:119`, `ResolveResult` `:129`, `EffectByPresetResult` `:510`), so a text grep yields 17 hits, not 11.

#### Core pattern — the guard skeleton (D-14, fail-closed)

```javascript
// shape to implement — scripts/assert-registry-contract.cjs
'use strict';

const path = require('path');
const { loadTsModule } = require(path.join(__dirname, '..', 'tests', 'load-animation-module.cjs'));

const CONTRACT = [
  'ANIMATION_REGISTRY',
  'getRegistryEntry',
  'listEffects',
  'getTemplateByPresetKey',
  'resolveEffect',
  'getEffectByPreset',
];
const COMPAT = [
  'DIRECTION_PRESET_MAP',
  'deriveDirectionFromParams',
  'escapeTemplateValue',
  'listParamsKeysForPresetKey',
  'validateParamsForPresetKey',
];
const EXPECTED_EXPORT_COUNT = CONTRACT.length + COMPAT.length;   // 11

const registry = loadTsModule('src/animations/registry.ts');
const names = Object.keys(registry).sort();
if (names.length !== EXPECTED_EXPORT_COUNT) {
  throw new Error(`ERROR: assert-registry-contract.cjs() error: registry.ts exports ${names.length} runtime symbols (expected ${EXPECTED_EXPORT_COUNT}): ${names.join(', ')}`);
}
```

#### Error handling pattern

- Fail-closed: any mismatch **throws** (D-14); the CLI catches and exits 1.
- Message prefix: `ERROR: assert-registry-contract.cjs() error: <reason>` (D-06).

#### Validation pattern

Assert, in addition to the export set:
- every CONTRACT name is present; every COMPAT name is present; no name outside `CONTRACT ∪ COMPAT` is exported;
- `getRegistryEntry('__proto__')` / `('constructor')` / `('prototype')` → `undefined` (prototype defense, `registry.ts:454-459`);
- `getEffectByPreset('entr', <id>)` returns `presetKeys` in lexicographic order (AC-24);
- `resolveEffect` throws for a direction and for a non-empty params object, and succeeds for `{}` / absent params (D-12);
- thrown errors carry `error.code` and the `ERROR: resolveEffect() error: [E-ANIM-…]` text (D-10).

#### Testing pattern

The guard is its own test: `node scripts/assert-registry-contract.cjs` (C4) → exit 0 + `OK`, non-zero exit on any violation.

---

### 7. `scripts/assert-publish-surface.cjs` (New)

**Role & data flow.** test / file-I/O. Reads `package.json` at the repo root and asserts the publish surface (D-15): `files === ["dist","types"]` and the corpus directory must not appear in any publish field.

**Closest existing analog.** `scripts/paths.cjs:42-47` (assert helper + `ERROR: …` prefix) and `scripts/compare-wps-corpus.cjs:247-251` (report-then-exit-1 gate):

```javascript
// scripts/paths.cjs:42-56 (shape of the assert helper)
function assertFileExists(absolute, label) {
  if (!fs.existsSync(absolute)) {
    throw new Error(`ERROR: missing file ${absolute}, expected at ${absolute}`);
  }
}
```

```javascript
// scripts/compare-wps-corpus.cjs:247-251
  if (problems.length) {
    process.stderr.write('ERROR: ' + problems.length + ' corpus/spec disagreement(s):\n  ' + problems.join('\n  ') + '\n');
    process.exit(1);
  }
  process.stdout.write('OK' + (checkOnly ? ' (check only, nothing written)' : ' -> ' + OUTPUT) + '\n');
```

#### Core pattern — the guard skeleton

```javascript
// shape to implement — scripts/assert-publish-surface.cjs
'use strict';

const fs = require('fs');
const path = require('path');
const { REPO_ROOT, WPS_CORPUS_DIR } = require('./paths.cjs');

const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));

const problems = [];
if (JSON.stringify(pkg.files) !== JSON.stringify(['dist', 'types'])) {
  problems.push('package.json files must be exactly ["dist","types"], got ' + JSON.stringify(pkg.files));
}
for (const field of ['files', 'main', 'module', 'types', 'exports']) {
  const value = JSON.stringify(pkg[field] || '');
  if (value.indexOf('specs/') !== -1 || value.indexOf('动画XML配置') !== -1) {
    problems.push('publish field "' + field + '" leaks the corpus directory: ' + value);
  }
}
if (problems.length) {
  process.stderr.write('ERROR: assert-publish-surface.cjs() error: ' + problems.length + ' publish-surface violation(s):\n  ' + problems.join('\n  ') + '\n');
  process.exit(1);
}
process.stdout.write('OK\n');
```

#### Error handling pattern

Collect all problems → print once → `process.exit(1)` (same collect-then-report discipline as the corpus comparator and D-05's generator change).

#### Validation pattern

- `pkg.files` must be **exactly** `["dist","types"]` (order matters; compare the JSON text, not a set).
- No publish field may contain `specs/` or the corpus directory name — the corpus is a read-only *input*, never a published artifact.
- Optionally assert the corpus directory still exists on disk (it is the generator's source of truth), using the path helper in `scripts/paths.cjs`.

#### Testing pattern

`node scripts/assert-publish-surface.cjs` (C5) → exit 0 + `OK`; also invoked from inside `gen:animations:check` (D-15: the guard lives *inside* `gen:animations:check`).

---

## Shared Patterns

1. **Error grammar (D-06) — one shape repo-wide.**
   `ERROR: <source>() error: <reason>`. Canonical implementation: `src/animations/registry.ts:264-267`. Every throwing site in `registry.ts`, the generator, the corpus comparator, and the assert harness routes through it. `error.code` is additive, never a replacement: registry failures carry `E-ANIM-1xx` (unknown effect / reserved name / type mismatch / direction rejected / params rejected / unknown presetKey); harness rule failures keep the rule-number namespace (`E-ANIM-005B` at `scripts/assert-animation-templates.cjs:312`). The two namespaces must not be mixed.

2. **Prototype-safe lookup everywhere.**
   `Object.create(null)` for maps (`registry.ts:171-173`, `registry.ts:243-246`, `scripts/gen-animation-templates.cjs:446`), `Object.prototype.hasOwnProperty.call(obj, key)` for lookups (`registry.ts:457`, `registry.ts:492`), and an explicit denylist for user-supplied names (`registry.ts:197` + `registry.ts:454-456`). Never `'key' in obj`.

3. **Sorting discipline.**
   Default `Array.prototype.sort()` (UTF-16 code-unit order) — **never** `localeCompare` (AC-20). Sorted views already exist: `listPresetKeys()` (`registry.ts:282`), `listEffects()` (`registry.ts:470`), `listParamsKeysForPresetKey()` (`registry.ts:420`), `validateParamsForPresetKey()` (`registry.ts:434`). The AC-24 fix in `getEffectByPreset` must use the same comparator.

4. **One source of truth for counts (D-07).**
   The numbers live only in `scripts/gen-animation-templates.cjs:80-86` and are exported at `:719-726`. Do **not** move them into `registry.ts` — that would break the "exactly 11 runtime exports" rule (D-14). The corpus comparator has its own page-level numbers (`scripts/compare-wps-corpus.cjs:174-177`), which are a different counting basis (pages vs templates) and are correct as-is.

5. **Generated files are never hand-edited.**
   `src/animations/{entrance,emphasis,exit,path}.ts`, `src/animations/MANIFEST.json` (generator) and `specs/wps-office-animation/KEY-MAPPING.md` (comparator) are outputs. The only way to change them is to change the generator / comparator and re-run; `--check` is the byte-exact gate that enforces it (`scripts/gen-animation-templates.cjs:643-661`). The MANIFEST header itself declares "never hand-edit" (`buildManifestText`, `scripts/gen-animation-templates.cjs:559-600`).

6. **Read-only corpus.**
   `specs/wps-office-animation/动画XML配置/` (104 pages) is input only. The generator prints `(source of truth: …, never modified)` (`scripts/gen-animation-templates.cjs:706`). Path handling must use `path.join` — the directory name contains Chinese characters.

7. **Assertion idiom without a test framework.**
   The repo has no test framework and no new npm dependency is allowed. Two idioms exist: `tests/custom-id.test.cjs:24-29` (minimal `check(label, actual, expected)`) and `tests/animation-registry.test.cjs:41-53` (the richer `check` / `checkTrue` with a `brief()` truncation helper). New gate scripts in `scripts/` should use the latter shape and exit non-zero on failure.

8. **Gate scripts are read-only and deterministic.**
   All gates (`gen:animations:check`, `corpus:check`, `assert-animation-templates.cjs --all`, `assert-registry-contract.cjs`, `assert-publish-surface.cjs`) only read; they never write, never mutate the corpus, and print a single-line `OK …` summary on success. The `--check` shape is the established precedent (`scripts/gen-animation-templates.cjs:687-697`, `scripts/compare-wps-corpus.cjs:236-251`).

9. **Style / conventions.**
   `.planning/codebase/CONVENTIONS.md`: Prettier — printWidth 100, 2-space indent, single quotes, semicolons, trailing commas *all*, arrow parens *always*, LF. TypeScript strict mode is off. JSDoc file-level and function-level docs are required for public API. ESLint's flat config `eslint.config.mjs` is authoritative — the `.eslintrc.js` referenced in CONVENTIONS.md **does not exist** in the repo; do not "fix" it against a missing file.

10. **One authority per query.**
    `src/animations/index.ts:25-26`: "查找逻辑一律留在 `registry.ts`：库内部模块请直接 `import … from './registry'`，不要绕经这里，也不要在这里补一层索引或缓存". The barrel is not modified in Phase 2 (`src/animations/index.ts:8`: "Phase 2 期间这个文件不增删任何一个对外导出").

---

## No Analog Found

| Need | Closest thing that exists | Gap | Resolution |
|---|---|---|---|
| A script that enumerates a **TypeScript module's runtime exports** | `tests/load-animation-module.cjs:63-86` loads a TS module at runtime | Nothing in `scripts/` loads TS at runtime; the two new gates need it | Reuse `tests/load-animation-module.cjs` from `scripts/assert-registry-contract.cjs` (read-only import, no test-file edits) — D-01 only forbids *editing* `tests/` |
| A script that reads and asserts **`package.json`** | none | No publish-surface check exists anywhere in the repo | New file; follow `scripts/paths.cjs:42-47` for the assert + prefix idiom and `scripts/compare-wps-corpus.cjs:247-251` for the report + exit-1 idiom |
| A **CLI** on the assert harness | `scripts/gen-animation-templates.cjs:687-717`, `scripts/compare-wps-corpus.cjs:254` | `scripts/assert-animation-templates.cjs:346` exports only `{ assertTemplate, countOf }` | Add a `require.main === module` block; avoid the circular require by requiring the generator lazily inside `main()` |
| A **grouped** (per-family) available-name list | `registry.ts:275-283` (`listPresetKeys`) + `registry.ts:469-475` (`listEffects(type)`) + `registry.ts:147-152` (`FAMILY_BY_CLASS`) | No grouping helper exists; current output is one flat `join('、')` | Compose the three existing pieces — no new data structure needed |
| **Machine-readable error codes** in the registry | `scripts/assert-animation-templates.cjs:171-177` (the harness already sets `error.code`) | The registry throws plain `Error` with no code | Extend `resolverError(api, reason, code?)`; keep the harness rule-number namespace separate from the registry's `E-ANIM-1xx` |
| **File-mtime / read-only** assertion for the corpus | `scripts/paths.cjs:63-78` lists corpus files | No mtime / read-only check exists (G-10) | Optional: capture corpus mtimes before / after a generator run inside `--check`; treat any change as a violation |

---

## Metadata

**Analog search scope** (read-only; no source file was modified):
`src/animations/` (registry, index, engine, entrance, emphasis, exit, path, MANIFEST.json) · `scripts/` (all 6 files: `assert-animation-templates.cjs`, `com-verify.ps1`, `compare-wps-corpus.cjs`, `copy-real-samples.cjs`, `gen-animation-templates.cjs`, `paths.cjs`) · `tests/` (18 `.cjs` files + `fixtures/`) · `package.json` · `specs/wps-office-animation/` (108 tracked files incl. the 104-page corpus and `KEY-MAPPING.md`) · `.planning/codebase/CONVENTIONS.md`.
The `.codegraph` index at the repo root was used to confirm the `registry.ts ↔ engine.ts` dependency edges and the blast radius of `DIRECTION_PARAM_KEYS` (`registry.ts:217`, one caller, no test within 3 hops).

**Files scanned for this map:** 21 repo files + `02-CONTEXT.md` + `02-RESEARCH.md`.
**Pattern extraction date:** 2026-11-24.
**Git-tracking method:** `git ls-files -- <path>` for every path named above; branch `feat/wps-corpus-animation-library`, HEAD `644238ad`.

**Verification commands for this phase (from 02-RESEARCH.md C1–C12):**

| # | Command | Status |
|---|---|---|
| C1 | `node scripts/gen-animation-templates.cjs --check` | exists — extended by this phase (D-14 / D-15 / D-02) |
| C2 | `node scripts/compare-wps-corpus.cjs --check` | exists — prefix only |
| C3 | `node scripts/assert-animation-templates.cjs --all` | **to create** (G-01) |
| C4 | `node scripts/assert-registry-contract.cjs` | **to create** (G-02) |
| C5 | `node scripts/assert-publish-surface.cjs` | **to create** (G-03) |
| C6 | `npx tsc --noEmit -p tsconfig.json` | exists |
| C7 | `node tests/run-all.cjs` | observation only (D-04; X-07 pre-existing failures) |

**No source code, test, script or PLAN file was modified by this mapping pass.** The only file written is `.planning/phases/02-animation-template-library/02-PATTERNS.md`.

### Conflict log (superseded numbers — not propagated)

| Where | Obsolete text | Status |
|---|---|---|
| `.planning/ROADMAP.md` (12+ lines, e.g. `:24`, `:46`, `:50-51`, `:63`, `:66`, `:69`, `:72`, `:120`, `:144`, `:184`, `:186`) | 117 effects / 168 templates | **VOID** — keep old wording, not edited this phase (X-06) |
| `.planning/REQUIREMENTS.md` (referenced from `02-CONTEXT.md:87`) | 117 / 168 | **VOID** — not edited this phase (X-06) |
| `tests/animation-registry.test.cjs:7` | "注册表正好 117 条，四类分布 in 58 / out 46 / attention 12 / path 1" | **VOID** — D-01 forbids `tests/` edits; recorded, not propagated |
| `tests/animation-registry.test.cjs:58` | "目录 §4 的 117 个效果名" | **VOID** — same |
| `02-CONTEXT.md:5, 34, 87, 176, 180, 183` | references to the old 117 / 168 口径 in REQUIREMENTS / ROADMAP / engine comments / tests | superseded by this map's 103 / 104 baseline |

**The one live divergence to be aware of:** `scripts/compare-wps-corpus.cjs:177` uses `emph: 23` (corpus **pages**) while `scripts/gen-animation-templates.cjs:80` uses `emph: 22` (templates). Both are correct — pages 64 and 65 share the key `emphasis_grow_shrink_grow_vertical`, so 23 emphasis pages produce 22 emphasis templates (D-08).
