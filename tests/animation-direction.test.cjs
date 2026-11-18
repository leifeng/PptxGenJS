/**
 * 计划 02-04 / Task 3 —— 方向编码断言（逐条钉文档 §5.2 / §5.3）。
 *
 * 这一层只回答一件事：**方向到底怎么写**。文档给了两种写法 ——
 *
 *   - 写法 A：传方向 key（`direction: 'right'`），由注册表落到某个具体效果名；
 *   - 写法 B：传方向参数（例如 `--ppt-strip-angle: '135deg'`），方向体现在参数里。
 *
 * 两种写法互斥（§5.2：「两种写法只能选一种，不要既写方向 key 又写方向变量」，
 * §8 第⑧项）。本文件把这条规则、以及 §5.3 的落地表逐条对照。
 *
 * 注意力家族（§4.3）的「方向」一栏是 —，本项目采取的策略是**显式拒绝**：
 * 给它 `direction` 会抛错，而不是悄悄忽略 —— 静默忽略会让调用方以为方向生效了。
 *
 * Run with: `node tests/animation-direction.test.cjs`
 */
const path = require('path');
const { loadTsModule } = require(path.join(__dirname, 'load-animation-module.cjs'));

const registry = loadTsModule('src/animations/registry.ts');

let failures = 0;
let checks = 0;
function check(label, actual, expected) {
  checks++;
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`);
}
function checkTrue(label, condition, detail) {
  checks++;
  if (!condition) failures++;
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${detail ? `: ${detail}` : ''}`);
}
/** 断言某个调用一定抛错，并且错误信息里带上这些关键词。 */
function expectThrow(label, run, needles) {
  checks++;
  let error = null;
  try {
    run();
  } catch (caught) {
    error = caught;
  }
  if (!error) {
    failures++;
    console.log(`FAIL  ${label}: 期望抛错，但没有抛`);
    return;
  }
  const missing = needles.filter((needle) => error.message.indexOf(needle) === -1);
  if (missing.length > 0) {
    failures++;
    console.log(`FAIL  ${label}: 错误信息缺少 ${JSON.stringify(missing)}；实际：${error.message.slice(0, 200)}`);
    return;
  }
  console.log(`PASS  ${label}: ${error.message.slice(0, 96)}…`);
}

// ── 1. 两种写法互斥（§5.2 / §8 第⑧项）────────────────────────────────
expectThrow(
  'fadeInLeft 是方向 key 效果，给方向参数必须抛错',
  () => registry.resolveEffect('fadeInLeft', { params: { '--ppt-wipe-left': '100%' } }),
  ['方向', '§5.2', '--ppt-wipe-left']
);
expectThrow(
  'fxWipeIn 只收参数编码，给 direction key 必须抛错',
  () => registry.resolveEffect('fxWipeIn', { direction: 'right' }),
  ['方向', '§5.2']
);
expectThrow(
  'fxBlindsH 同时给 direction 与方向参数必须抛错',
  () => registry.resolveEffect('fxBlindsH', { direction: 'down', params: { '--ppt-reveal-pos': '0% 0%' } }),
  ['方向', '--ppt-reveal-pos']
);
expectThrow(
  '不存在的方向取值必须抛错',
  () => registry.resolveEffect('fadeIn', { direction: 'diagonal' }),
  ['不合法', '可用方向']
);

// ── 2. §5.3 写法 A：方向 key ⇒ 具体效果名 ──────────────────────────
const KEY_LANDINGS = [
  ['fadeIn', 'right', 'fadeInLeft'],
  ['fadeIn', 'left', 'fadeInRight'],
  ['fadeIn', 'up', 'fadeInUp'],
  ['fadeIn', 'down', 'fadeInDown'],
  ['fadeOut', 'left', 'fadeOutLeft'],
  ['fadeOut', 'right', 'fadeOutRight'],
  ['zoomIn', 'right', 'zoomInLeft'],
  ['zoomIn', 'up', 'zoomInUp'],
  ['zoomOut', 'down', 'zoomOutDown'],
  ['bounceIn', 'up', 'bounceInUp'],
  ['bounceOut', 'left', 'bounceOutLeft'],
  ['rotateIn', 'bottomLeft', 'rotateInDownLeft'],
  ['rotateIn', 'bottomRight', 'rotateInDownRight'],
  ['rotateIn', 'topLeft', 'rotateInUpLeft'],
  ['rotateIn', 'topRight', 'rotateInUpRight'],
  ['rotateOut', 'bottomLeft', 'rotateOutDownLeft'],
  ['rotateOut', 'topRight', 'rotateOutUpRight'],
];

for (const [base, direction, target] of KEY_LANDINGS) {
  const resolved = registry.resolveEffect(base, { direction });
  check(
    `${base} + direction="${direction}" 落到 ${target}`,
    resolved.presetKeys,
    registry.ANIMATION_REGISTRY[target].presetKeys
  );
  check(`${base} + direction="${direction}" 回显方向`, resolved.direction, direction);
}

// ── 3. §5.3 写法 B：方向 ⇒ 参数 ────────────────────────────────────
check(
  'fxBlindsH + down ⇒ --ppt-reveal-pos "0% 0%"',
  registry.resolveEffect('fxBlindsH', { direction: 'down' }).params,
  { '--ppt-reveal-pos': '0% 0%' }
);
check(
  'fxBlindsH + up ⇒ --ppt-reveal-pos "0% 100%"',
  registry.resolveEffect('fxBlindsH', { direction: 'up' }).params,
  { '--ppt-reveal-pos': '0% 100%' }
);
check(
  'fxBlindsV + right ⇒ --ppt-reveal-pos "0% 0%"',
  registry.resolveEffect('fxBlindsV', { direction: 'right' }).params,
  { '--ppt-reveal-pos': '0% 0%' }
);
check(
  'fxBlindsV + left ⇒ --ppt-reveal-pos "100% 0%"',
  registry.resolveEffect('fxBlindsV', { direction: 'left' }).params,
  { '--ppt-reveal-pos': '100% 0%' }
);
check(
  'fxCheckerboardAcross + left ⇒ --ppt-reveal-pos "100% 0%"',
  registry.resolveEffect('fxCheckerboardAcross', { direction: 'left' }).params,
  { '--ppt-reveal-pos': '100% 0%' }
);
check(
  'fxCheckerboardDown + up ⇒ --ppt-reveal-pos "0% 100%"',
  registry.resolveEffect('fxCheckerboardDown', { direction: 'up' }).params,
  { '--ppt-reveal-pos': '0% 100%' }
);

// 阶梯的四个角：135 / 45 / 225 / 315（文档 §5.3）。
const STRIP_ANGLES = [
  ['bottomLeft', '135deg'],
  ['bottomRight', '45deg'],
  ['topLeft', '225deg'],
  ['topRight', '315deg'],
];
for (const [direction, angle] of STRIP_ANGLES) {
  check(
    `fxStrips + ${direction} ⇒ --ppt-strip-angle "${angle}"`,
    registry.resolveEffect('fxStrips', { direction }).params['--ppt-strip-angle'],
    angle
  );
}

// 动作路径：四个方向 ⇒ 位移轴与符号。
const MOTION_LANDINGS = [
  ['right', 'var(--ppt-motion-distance)', '0px'],
  ['left', 'calc(var(--ppt-motion-distance) * -1)', '0px'],
  ['down', '0px', 'var(--ppt-motion-distance-y)'],
  ['up', '0px', 'calc(var(--ppt-motion-distance-y) * -1)'],
];
for (const [direction, motionX, motionY] of MOTION_LANDINGS) {
  const params = registry.resolveEffect('fxMotionPathLine', { direction }).params;
  check(`fxMotionPathLine + ${direction} ⇒ --ppt-motion-x`, params['--ppt-motion-x'], motionX);
  check(`fxMotionPathLine + ${direction} ⇒ --ppt-motion-y`, params['--ppt-motion-y'], motionY);
}

// 切入：四个方向 ⇒ 六个 peek 变量的组合。
const PEEK_LANDINGS = [
  ['right', ['var(--ppt-peek)', '0%', '0%', '0%', '0%', '100%']],
  ['left', ['calc(var(--ppt-peek) * -1)', '0%', '0%', '100%', '0%', '0%']],
  ['up', ['0%', 'calc(var(--ppt-peek) * -1)', '100%', '0%', '0%', '0%']],
  ['down', ['0%', 'var(--ppt-peek)', '0%', '0%', '100%', '0%']],
];
const PEEK_KEYS = [
  '--ppt-peek-x',
  '--ppt-peek-y',
  '--ppt-peek-top',
  '--ppt-peek-right',
  '--ppt-peek-bottom',
  '--ppt-peek-left',
];
for (const [direction, expected] of PEEK_LANDINGS) {
  const params = registry.resolveEffect('fxPeek', { direction }).params;
  check(`fxPeek + ${direction} ⇒ 六个 peek 变量`, PEEK_KEYS.map((key) => params[key]), expected);
}

// 擦除的方向只能用参数（写法 B 的强制项）。
const WIPE_LANDINGS = [
  ['right', { '--ppt-wipe-top': '0%', '--ppt-wipe-right': '0%', '--ppt-wipe-bottom': '0%', '--ppt-wipe-left': '100%' }],
  ['left', { '--ppt-wipe-top': '0%', '--ppt-wipe-right': '100%', '--ppt-wipe-bottom': '0%', '--ppt-wipe-left': '0%' }],
  ['up', { '--ppt-wipe-top': '0%', '--ppt-wipe-right': '0%', '--ppt-wipe-bottom': '100%', '--ppt-wipe-left': '0%' }],
  ['down', { '--ppt-wipe-top': '100%', '--ppt-wipe-right': '0%', '--ppt-wipe-bottom': '0%', '--ppt-wipe-left': '0%' }],
];
for (const [direction, expected] of WIPE_LANDINGS) {
  check(
    `fxWipeIn 用参数表达 ${direction} 方向`,
    registry.resolveEffect('fxWipeIn', { params: expected }).params,
    expected
  );
}

// ── 4. 注意力家族没有方向（§4.3），本项目显式拒绝 ──────────────────
const ATTENTION_EFFECTS = registry.listEffects('attention');
check('注意力家族共 12 条', ATTENTION_EFFECTS.length, 12);
for (const effect of ATTENTION_EFFECTS) {
  expectThrow(
    `${effect} 没有方向，传 direction 必须抛错`,
    () => registry.resolveEffect(effect, { direction: 'up' }),
    ['没有方向', '§4.3']
  );
}

// ── 5. 参数编码的效果，其支持变量必须与文档 §6.2 一致 ───────────────
const EXPECTED_PARAMS_KEYS = {
  fxWipeIn: ['--ppt-wipe-top', '--ppt-wipe-right', '--ppt-wipe-bottom', '--ppt-wipe-left'],
  fxWipeOut: ['--ppt-wipe-top', '--ppt-wipe-right', '--ppt-wipe-bottom', '--ppt-wipe-left'],
  fxPeek: [
    '--ppt-peek',
    '--ppt-peek-x',
    '--ppt-peek-y',
    '--ppt-peek-top',
    '--ppt-peek-right',
    '--ppt-peek-bottom',
    '--ppt-peek-left',
  ],
  fxBlindsH: ['--ppt-slat', '--ppt-reveal-pos'],
  fxBlindsV: ['--ppt-slat', '--ppt-reveal-pos'],
  fxRandomBarsH: ['--ppt-bar-1', '--ppt-bar-2', '--ppt-bar-3', '--ppt-reveal-pos'],
  fxRandomBarsV: ['--ppt-bar-1', '--ppt-bar-2', '--ppt-bar-3', '--ppt-reveal-pos'],
  fxCheckerboardAcross: ['--ppt-reveal-pos'],
  fxCheckerboardDown: ['--ppt-reveal-pos'],
  fxStrips: ['--ppt-strip', '--ppt-strip-angle'],
  fxMotionPathLine: ['--ppt-motion-distance', '--ppt-motion-distance-y', '--ppt-motion-x', '--ppt-motion-y'],
};

const paramsEncoded = registry
  .listEffects()
  .filter((effect) => registry.ANIMATION_REGISTRY[effect].directionEncoding === 'params');
check('方向用参数表达的效果清单', paramsEncoded.slice().sort(), Object.keys(EXPECTED_PARAMS_KEYS).sort());

const DIRECTION_KEY_FORBIDDEN = ['fxWipeIn', 'fxWipeOut'];
const ALL_DIRECTIONS = ['up', 'down', 'left', 'right', 'topLeft', 'topRight', 'bottomLeft', 'bottomRight'];

for (const effect of paramsEncoded) {
  const entry = registry.ANIMATION_REGISTRY[effect];
  check(
    `${effect} 的参数键与 §6.2 一致`,
    Object.keys(entry.paramsRules || {}).sort(),
    EXPECTED_PARAMS_KEYS[effect].slice().sort()
  );

  const supported = ALL_DIRECTIONS.filter((direction) => {
    try {
      registry.resolveEffect(effect, { direction });
      return true;
    } catch (error) {
      return false;
    }
  });
  if (DIRECTION_KEY_FORBIDDEN.indexOf(effect) !== -1) {
    // 擦除家族的写法 B 是强制项：方向 key 全被拒绝，方向只能靠参数。
    check(`${effect} 拒绝所有方向 key（写法 B 强制）`, supported, []);
  } else {
    checkTrue(
      `${effect} 至少支持两个方向`,
      supported.length >= 2,
      `支持：${supported.join('、') || '（无）'}`
    );
  }
}

// ── 6. 04-03 写法 B 的落地知识：方向 → 预设、参数 → 方向 ─────────────
// 注册表只提供「知识」：引擎拿这张表把 presetKey 换掉（渲染动作在引擎里）。
function sortedPairs(object) {
  const source = object || {};
  return Object.keys(source)
    .sort()
    .map((key) => [key, source[key]]);
}

check(
  'DIRECTION_PRESET_MAP.fxWipeIn（没有 left：模板库无 wipe(left) 入场模板）',
  sortedPairs(registry.DIRECTION_PRESET_MAP && registry.DIRECTION_PRESET_MAP.fxWipeIn),
  [
    ['down', 'entr:22:4'],
    ['right', 'entr:29:0'],
    ['up', 'entr:12:4'],
  ]
);
check(
  'DIRECTION_PRESET_MAP.fxWipeOut（没有 down：模板库无 wipe(down) 退场模板）',
  sortedPairs(registry.DIRECTION_PRESET_MAP && registry.DIRECTION_PRESET_MAP.fxWipeOut),
  [
    ['left', 'exit:29:0'],
    ['right', 'exit:29:1'],
    ['up', 'exit:22:0'],
  ]
);
// 信任边界：映射表里的 presetKey 必须真实存在（不存在就只能 warning，不能抛错）。
for (const effect of Object.keys(registry.DIRECTION_PRESET_MAP || {})) {
  const map = registry.DIRECTION_PRESET_MAP[effect];
  for (const direction of Object.keys(map)) {
    const presetKey = map[direction];
    let exists = true;
    try {
      registry.getTemplateByPresetKey(presetKey);
    } catch (error) {
      exists = false;
    }
    checkTrue(
      `DIRECTION_PRESET_MAP 的 ${effect}/${direction} ⇒ ${presetKey} 在模板库里`,
      exists,
      exists ? presetKey : '取不到模板'
    );
  }
}

const derive = registry.deriveDirectionFromParams;
check('derive fxWipeIn --ppt-wipe-left:100% ⇒ right', derive('fxWipeIn', { '--ppt-wipe-left': '100%' }), 'right');
check('derive fxWipeIn --ppt-wipe-right:100% ⇒ left', derive('fxWipeIn', { '--ppt-wipe-right': '100%' }), 'left');
check('derive fxWipeIn --ppt-wipe-bottom:100% ⇒ up', derive('fxWipeIn', { '--ppt-wipe-bottom': '100%' }), 'up');
check('derive fxWipeIn --ppt-wipe-top:100% ⇒ down', derive('fxWipeIn', { '--ppt-wipe-top': '100%' }), 'down');
check(
  'derive fxWipeIn 四条边全 0% ⇒ 推不出方向',
  derive('fxWipeIn', {
    '--ppt-wipe-top': '0%',
    '--ppt-wipe-right': '0%',
    '--ppt-wipe-bottom': '0%',
    '--ppt-wipe-left': '0%',
  }),
  undefined
);
check('derive fxPeek --ppt-peek-left:100% ⇒ right', derive('fxPeek', { '--ppt-peek-left': '100%' }), 'right');
check('derive fxPeek --ppt-peek-bottom:100% ⇒ up', derive('fxPeek', { '--ppt-peek-bottom': '100%' }), 'up');
check('derive fxBlindsH --ppt-reveal-pos "0% 100%" ⇒ up', derive('fxBlindsH', { '--ppt-reveal-pos': '0% 100%' }), 'up');
check('derive fxBlindsH --ppt-reveal-pos "0% 0%" ⇒ down', derive('fxBlindsH', { '--ppt-reveal-pos': '0% 0%' }), 'down');
check('derive fxBlindsV --ppt-reveal-pos "100% 0%" ⇒ left', derive('fxBlindsV', { '--ppt-reveal-pos': '100% 0%' }), 'left');
check(
  'derive fxBlindsH --ppt-reveal-pos "50% 50%" ⇒ 推不出方向',
  derive('fxBlindsH', { '--ppt-reveal-pos': '50% 50%' }),
  undefined
);
const STRIP_DERIVE = [
  ['135deg', 'bottomLeft'],
  ['45deg', 'bottomRight'],
  ['225deg', 'topLeft'],
  ['315deg', 'topRight'],
];
for (const [angle, direction] of STRIP_DERIVE) {
  check(`derive fxStrips --ppt-strip-angle ${angle} ⇒ ${direction}`, derive('fxStrips', { '--ppt-strip-angle': angle }), direction);
}
check(
  'derive fxMotionPathLine x=var(...) ⇒ right',
  derive('fxMotionPathLine', { '--ppt-motion-x': 'var(--ppt-motion-distance)', '--ppt-motion-y': '0px' }),
  'right'
);
check(
  'derive fxMotionPathLine x=calc(... * -1) ⇒ left',
  derive('fxMotionPathLine', { '--ppt-motion-x': 'calc(var(--ppt-motion-distance) * -1)', '--ppt-motion-y': '0px' }),
  'left'
);
check(
  'derive fxMotionPathLine y=var(--ppt-motion-distance-y) ⇒ down',
  derive('fxMotionPathLine', { '--ppt-motion-x': '0px', '--ppt-motion-y': 'var(--ppt-motion-distance-y)' }),
  'down'
);
check(
  'derive fxMotionPathLine y=calc(var(--ppt-motion-distance-y) * -1) ⇒ up',
  derive('fxMotionPathLine', { '--ppt-motion-x': '0px', '--ppt-motion-y': 'calc(var(--ppt-motion-distance-y) * -1)' }),
  'up'
);
check('derive fxMotionPathLine 两个轴都是 0 ⇒ 推不出方向', derive('fxMotionPathLine', { '--ppt-motion-x': '0px', '--ppt-motion-y': '0px' }), undefined);
check('derive 非参数编码效果（fadeIn）⇒ 推不出方向', derive('fadeIn', { '--ppt-wipe-left': '100%' }), undefined);

// ── 7. 04-03 写法 A：config.direction 真的到达 resolveEffect ─────────
// 真实渲染：同一个宿主、同一个 elId，比较两段 <p:timing> 是否逐字符相同。
const engine = loadTsModule('src/animations/engine.ts');

function renderPage(config) {
  const host = { _slideObjects: [{ _type: 'shape', options: { id: 'card-a' } }] };
  return engine.buildPageAnimationTiming(host, [{ elId: 'card-a', config }], 'addAnimation');
}

const fadeInXml = renderPage({ effect: 'fadeIn', duration: 500 }).xml;
const fadeInLeftXml = renderPage({ effect: 'fadeInLeft', duration: 500 }).xml;

check(
  '写法 A：effect:"fadeIn" + direction:"right" ⇒ fadeInLeft 的 XML（逐字符相同）',
  renderPage({ effect: 'fadeIn', direction: 'right', duration: 500 }).xml,
  fadeInLeftXml
);
check(
  '写法 A：effect:"fadeIn" + direction:"left" ⇒ fadeInRight 的 XML（逐字符相同）',
  renderPage({ effect: 'fadeIn', direction: 'left', duration: 500 }).xml,
  renderPage({ effect: 'fadeInRight', duration: 500 }).xml
);
check(
  '写法 A：extensions.effectOptions.direction ⇒ fadeInUp 的 XML（逐字符相同）',
  renderPage({ effect: 'fadeIn', extensions: { effectOptions: { direction: 'up' } }, duration: 500 }).xml,
  renderPage({ effect: 'fadeInUp', duration: 500 }).xml
);
check(
  '写法 A：顶层 direction 优先于 extensions.effectOptions.direction',
  renderPage({ effect: 'fadeIn', direction: 'right', extensions: { effectOptions: { direction: 'up' } }, duration: 500 }).xml,
  fadeInLeftXml
);
checkTrue(
  '写法 A：方向真的换了模板（与不带方向的 fadeIn 不同）',
  fadeInLeftXml !== fadeInXml,
  '两者不应相同'
);
expectThrow(
  '写法 A：fxWipeIn 带 direction 抛错（§5.2：方向只能写一种）',
  () => renderPage({ effect: 'fxWipeIn', direction: 'right', duration: 500 }),
  ['方向', '§5.2', '--ppt-wipe-']
);
expectThrow(
  '写法 A：非法方向取值抛错',
  () => renderPage({ effect: 'fadeIn', direction: 'diagonal', duration: 500 }),
  ['不合法', '可用方向']
);

// ── 8. 04-03 写法 B：fx 家族的方向参数真的落到 OOXML 预设 ────────────
console.log('\n[04-03 T3] 写法 B：fx 方向参数 ⇒ 换 presetKey');

const wipeIn = (params) => renderPage({ effect: 'fxWipeIn', duration: 500, params });
const wipeOut = (params) => renderPage({ effect: 'fxWipeOut', duration: 500, params });

// 入场擦除：--ppt-wipe-left:100% ⇒ 方向 right ⇒ entr:29:0（wipe(right)）
const wipeInRight = wipeIn({ '--ppt-wipe-left': '100%' });
checkTrue(
  '写法 B：fxWipeIn --ppt-wipe-left:100% ⇒ 换到 wipe(right) 模板',
  wipeInRight.xml.indexOf('filter="wipe(right)"') !== -1,
  wipeInRight.xml
);
checkTrue(
  '写法 B：fxWipeIn --ppt-wipe-left:100% ⇒ 不再是默认的 wipe(down)',
  wipeInRight.xml.indexOf('filter="wipe(down)"') === -1
);
check('写法 B：fxWipeIn 命中方向模板时不产生 warning', wipeInRight.warnings, []);

// 入场擦除：--ppt-wipe-bottom:100% ⇒ 方向 up ⇒ entr:12:4（wipe(up)）
const wipeInUp = wipeIn({ '--ppt-wipe-bottom': '100%' });
checkTrue(
  '写法 B：fxWipeIn --ppt-wipe-bottom:100% ⇒ 换到 wipe(up) 模板',
  wipeInUp.xml.indexOf('filter="wipe(up)"') !== -1,
  wipeInUp.xml
);
check('写法 B：fxWipeIn --ppt-wipe-bottom:100% 无 warning', wipeInUp.warnings, []);

// 入场擦除：--ppt-wipe-top:100% ⇒ 方向 down ⇒ entr:22:4（就是默认预设，不换）
const wipeInDown = wipeIn({ '--ppt-wipe-top': '100%' });
checkTrue(
  '写法 B：fxWipeIn --ppt-wipe-top:100% ⇒ 仍是默认的 wipe(down)',
  wipeInDown.xml.indexOf('filter="wipe(down)"') !== -1,
  wipeInDown.xml
);
check('写法 B：fxWipeIn --ppt-wipe-top:100% 无 warning', wipeInDown.warnings, []);

// 入场擦除：--ppt-wipe-right:100% ⇒ 方向 left ⇒ 没有入场模板 ⇒ warning + 按默认预设渲染
const wipeInLeft = wipeIn({ '--ppt-wipe-right': '100%' });
check(
  '写法 B：fxWipeIn --ppt-wipe-right:100% ⇒ 方向 left 没有对应模板的 warning',
  wipeInLeft.warnings,
  ['方向 "left" 在 OOXML 预设里没有对应模板（fxWipeIn 可用方向：down、up、right），已按默认预设 entr:22:4 渲染。']
);
checkTrue(
  '写法 B：fxWipeIn --ppt-wipe-right:100% ⇒ 按默认预设 wipe(down) 渲染',
  wipeInLeft.xml.indexOf('filter="wipe(down)"') !== -1,
  wipeInLeft.xml
);

// 退场擦除：--ppt-wipe-right:100% ⇒ 方向 left ⇒ exit:29:0；--ppt-wipe-left:100% ⇒ 方向 right ⇒ exit:29:1
const wipeOutLeft = wipeOut({ '--ppt-wipe-right': '100%' });
checkTrue(
  '写法 B：fxWipeOut --ppt-wipe-right:100% ⇒ 换到 exit:29:0（x 轴向左移）',
  wipeOutLeft.xml.indexOf('presetSubtype="0"') !== -1 && wipeOutLeft.xml.indexOf('#ppt_x-1') !== -1,
  wipeOutLeft.xml
);
check('写法 B：fxWipeOut --ppt-wipe-right:100% 无 warning', wipeOutLeft.warnings, []);

const wipeOutRight = wipeOut({ '--ppt-wipe-left': '100%' });
checkTrue(
  '写法 B：fxWipeOut --ppt-wipe-left:100% ⇒ 换到 exit:29:1（x 轴向右移）',
  wipeOutRight.xml.indexOf('presetSubtype="1"') !== -1 && wipeOutRight.xml.indexOf('#ppt_x+1') !== -1,
  wipeOutRight.xml
);
check('写法 B：fxWipeOut --ppt-wipe-left:100% 无 warning', wipeOutRight.warnings, []);

// 退场擦除：--ppt-wipe-bottom:100% ⇒ 方向 up ⇒ exit:22:0（wipe(up)）
const wipeOutUp = wipeOut({ '--ppt-wipe-bottom': '100%' });
checkTrue(
  '写法 B：fxWipeOut --ppt-wipe-bottom:100% ⇒ 换到 wipe(up) 模板',
  wipeOutUp.xml.indexOf('filter="wipe(up)"') !== -1,
  wipeOutUp.xml
);
check('写法 B：fxWipeOut --ppt-wipe-bottom:100% 无 warning', wipeOutUp.warnings, []);

// 退场擦除：--ppt-wipe-top:100% ⇒ 方向 down ⇒ 没有退场模板 ⇒ warning + 按默认预设渲染
const wipeOutDown = wipeOut({ '--ppt-wipe-top': '100%' });
check(
  '写法 B：fxWipeOut --ppt-wipe-top:100% ⇒ 方向 down 没有对应模板的 warning',
  wipeOutDown.warnings,
  ['方向 "down" 在 OOXML 预设里没有对应模板（fxWipeOut 可用方向：up、left、right），已按默认预设 exit:22:0 渲染。']
);
checkTrue(
  '写法 B：fxWipeOut --ppt-wipe-top:100% ⇒ 按默认预设渲染',
  wipeOutDown.xml.indexOf('filter="wipe(up)"') !== -1,
  wipeOutDown.xml
);

// 推不出方向：参数全 0% ⇒ 不换模板、不告警
const wipeInZero = wipeIn({
  '--ppt-wipe-top': '0%',
  '--ppt-wipe-right': '0%',
  '--ppt-wipe-bottom': '0%',
  '--ppt-wipe-left': '0%',
});
check('写法 B：fxWipeIn 参数推不出方向 ⇒ 无 warning', wipeInZero.warnings, []);
checkTrue(
  '写法 B：fxWipeIn 参数推不出方向 ⇒ 不换模板',
  wipeInZero.xml.indexOf('filter="wipe(down)"') !== -1,
  wipeInZero.xml
);

// 其余 fx 家族没有方向变体 ⇒ warning 说明原因
const peekRight = renderPage({
  effect: 'fxPeek',
  duration: 500,
  params: { '--ppt-peek-left': '100%' },
});
checkTrue(
  '写法 B：fxPeek 没有方向变体 ⇒ warning 写明「没有方向变体」',
  peekRight.warnings.some((w) => w.indexOf('没有方向变体') !== -1 && w.indexOf('fxPeek') !== -1),
  JSON.stringify(peekRight.warnings)
);
checkTrue(
  '写法 B：fxPeek 的 warning 写明默认预设 entr:60:0',
  peekRight.warnings.some((w) => w.indexOf('entr:60:0') !== -1),
  JSON.stringify(peekRight.warnings)
);

const blindsUp = renderPage({
  effect: 'fxBlindsH',
  duration: 500,
  params: { '--ppt-reveal-pos': '0% 100%' },
});
check(
  '写法 B：fxBlindsH 的揭示位置不可表达 ⇒ warning',
  blindsUp.warnings,
  ['参数 "--ppt-reveal-pos" 表达的揭示位置在 OOXML 预设里不可表达（该预设只区分轴向），已按 entr:3:10 渲染。']
);

// ── 9. 04-03 T4：动作路径的方向落到 <p:animMotion>，幅度参数只告警 ─────
console.log('\n[04-03 T4] 动作路径改写与幅度参数告警');

const MOTION_NODE =
  '<p:animMotion origin="layout" path="M -0.46736 0.92887 C 0.0 0.0 " pathEditMode="relative" ptsTypes=""/>';

const motionRight = engine.rewriteMotionPath(MOTION_NODE, {
  '--ppt-motion-x': 'var(--ppt-motion-distance)',
  '--ppt-motion-y': '0px',
});
checkTrue(
  'T4：rewriteMotionPath 把 path 换成直线（M 0 0 L 0.25 0）',
  motionRight.changed === true && motionRight.xml.indexOf('path="M 0 0 L 0.25 0"') !== -1,
  motionRight.xml
);
checkTrue(
  'T4：rewriteMotionPath 保留 origin / pathEditMode / ptsTypes',
  motionRight.xml.indexOf('origin="layout"') !== -1 &&
    motionRight.xml.indexOf('pathEditMode="relative"') !== -1 &&
    motionRight.xml.indexOf('ptsTypes=""') !== -1,
  motionRight.xml
);

const motionUp = engine.rewriteMotionPath(MOTION_NODE, {
  '--ppt-motion-x': '0px',
  '--ppt-motion-y': 'calc(var(--ppt-motion-distance-y) * -1)',
});
checkTrue(
  'T4：rewriteMotionPath 负方向 ⇒ M 0 0 L 0 -0.25',
  motionUp.changed === true && motionUp.xml.indexOf('path="M 0 0 L 0 -0.25"') !== -1,
  motionUp.xml
);

const motionNone = engine.rewriteMotionPath(MOTION_NODE, undefined);
checkTrue(
  'T4：没有运动参数 ⇒ 不改写模板',
  motionNone.changed === false && motionNone.xml === MOTION_NODE
);

// REVIEW WR-04：一条轴解析不出形状时，另一条轴不能被静默归零（D-11/D-12）。
const wr04Warnings = [];
const motionPartial = engine.rewriteMotionPath(
  MOTION_NODE,
  { '--ppt-motion-x': 'var(--ppt-motion-distance)', '--ppt-motion-y': '50px' },
  wr04Warnings
);
checkTrue(
  'WR-04：单轴可解析时仍然改写（该轴按 0 处理）',
  motionPartial.changed === true && motionPartial.xml.indexOf('path="M 0 0 L 0.25 0"') !== -1,
  motionPartial.xml
);
checkTrue(
  'WR-04：解析不出形状的那条轴必须留下 warning（不得静默丢弃）',
  wr04Warnings.length > 0 && wr04Warnings[0].indexOf('--ppt-motion-y') !== -1,
  JSON.stringify(wr04Warnings)
);
checkTrue(
  'WR-04：warning 说明了原因与处置',
  wr04Warnings.length > 0 &&
    wr04Warnings[0].indexOf('无法换算成方向') !== -1 &&
    wr04Warnings[0].indexOf('按 0 处理') !== -1,
  JSON.stringify(wr04Warnings)
);

// 引擎级：fxMotionPathLine 的方向真的落到 path 属性
const motionPage = renderPage({
  effect: 'fxMotionPathLine',
  duration: 500,
  params: { '--ppt-motion-x': 'var(--ppt-motion-distance)', '--ppt-motion-y': '0px' },
});
checkTrue(
  'T4：fxMotionPathLine 的 path 被改成直线',
  motionPage.xml.indexOf('path="M 0 0 L 0.25 0"') !== -1,
  motionPage.xml
);
checkTrue(
  'T4：fxMotionPathLine 的模板原曲线被换掉',
  motionPage.xml.indexOf('M -0.46736 0.92887') === -1
);

// 写法 A 的方向（direction key）同样落到 path
const motionByDirection = renderPage({
  effect: 'fxMotionPathLine',
  direction: 'right',
  duration: 500,
});
checkTrue(
  'T4：fxMotionPathLine + direction:"right" 也落到 path',
  motionByDirection.xml.indexOf('path="M 0 0 L 0.25 0"') !== -1,
  motionByDirection.xml
);
checkTrue(
  'T4：fxMotionPathLine 的方向落在正文 ⇒ 不报「没有方向变体」',
  motionByDirection.warnings.every((w) => w.indexOf('没有方向变体') === -1),
  JSON.stringify(motionByDirection.warnings)
);

// 幅度参数：只做取值校验 ⇒ 告警
const motionDistance = renderPage({
  effect: 'fxMotionPathLine',
  duration: 500,
  params: {
    '--ppt-motion-x': 'var(--ppt-motion-distance)',
    '--ppt-motion-y': '0px',
    '--ppt-motion-distance': '40%',
  },
});
checkTrue(
  'T4：--ppt-motion-distance 只做取值校验并告警',
  motionDistance.warnings.indexOf(
    '参数 "--ppt-motion-distance" 只做了取值校验，尚未落到 OOXML（当前预设不支持该幅度）。'
  ) !== -1,
  JSON.stringify(motionDistance.warnings)
);

const blindsSlat = renderPage({
  effect: 'fxBlindsH',
  duration: 500,
  params: { '--ppt-slat': '16px' },
});
checkTrue(
  'T4：--ppt-slat 只做取值校验并告警',
  blindsSlat.warnings.indexOf(
    '参数 "--ppt-slat" 只做了取值校验，尚未落到 OOXML（当前预设不支持该幅度）。'
  ) !== -1,
  JSON.stringify(blindsSlat.warnings)
);

console.log(`\n${failures === 0 ? 'ALL PASS' : 'FAILURES'}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
