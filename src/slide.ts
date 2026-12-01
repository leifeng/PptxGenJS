/**
 * PptxGenJS: Slide Class
 */

import type { CHART_NAME, SHAPE_NAME } from './core-enums';
import type {
  AddSlideProps,
  AnimationConfig,
  AnimationEntry,
  AnimationValidationReport,
  BackgroundProps,
  HexColor,
  IChartMulti,
  IChartOpts,
  IChartOptsLib,
  IOptsChartData,
  ISlideObject,
  ISlideRel,
  ISlideRelChart,
  ISlideRelMedia,
  ImageProps,
  MediaProps,
  PresLayout,
  PresSlide,
  ShapeProps,
  SlideLayout,
  SlideNumberProps,
  TableProps,
  TableRow,
  TextProps,
  TextPropsOptions,
} from './core-interfaces';
import * as genObj from './gen-objects';
import { validateSlideAnimations } from './gen-xml';
import { buildPageAnimationTiming, preparePageEffects } from './animations/engine';
import type { AnimationHost } from './animations/engine';
import { escapeTemplateValue } from './animations/registry';

export default class Slide {
  private readonly _setSlideNum: (value: SlideNumberProps) => void;

  public addSlide: (options?: AddSlideProps) => PresSlide;
  public getSlide: (slideNum: number) => PresSlide;
  public _name: string;
  public _presLayout: PresLayout;
  public _rels: ISlideRel[];
  public _relsChart: ISlideRelChart[];
  public _relsMedia: ISlideRelMedia[];
  public _rId: number;
  public _slideId: number;
  public _slideLayout: SlideLayout;
  public _slideNum: number;
  public _slideNumberProps: SlideNumberProps;
  public _slideObjects: ISlideObject[];
  public _newAutoPagedSlides: PresSlide[];

  private _id: string;
  /**
   * 动画收集区（Phase 4 / GEN-03）：`addAnimation` 按调用顺序把配置攒在这里，
   * 写盘时由 `makeXmlSlide()` 一次性交给引擎渲染成一棵 `<p:timing>`（D-03 / D-09）。
   */
  public _animationEntries: AnimationEntry[];
  /**
   * 动画警告（Phase 4 / 口径 4）：写盘期的降级提示回填到这里，
   * 用户用 `getAnimationWarnings()` 取。
   */
  public _animationWarnings: string[];
  /**
   * 动画静态校验开关（Phase 5 / VLD-01）：由 `pptxgen` 建页时注入，
   * 返回 `pptx.options.validateAnimations`；没注入时按「开启」处理（口径 6）。
   */
  public _animationValidationEnabled: () => boolean;

  constructor(params: {
    addSlide: (options?: AddSlideProps) => PresSlide;
    getSlide: (slideNum: number) => PresSlide;
    presLayout: PresLayout;
    setSlideNum: (value: SlideNumberProps) => void;
    slideId: number;
    slideRId: number;
    slideNumber: number;
    slideLayout?: SlideLayout;
    animationValidationEnabled?: () => boolean;
  }) {
    this.addSlide = params.addSlide;
    this.getSlide = params.getSlide;
    this._name = `Slide ${params.slideNumber}`;
    this._presLayout = params.presLayout;
    this._rId = params.slideRId;
    this._rels = [];
    this._relsChart = [];
    this._relsMedia = [];
    this._setSlideNum = params.setSlideNum;
    this._slideId = params.slideId;
    this._slideLayout = params.slideLayout || null;
    this._slideNum = params.slideNumber;
    this._slideObjects = [];
    this._id = undefined;
    this._animationEntries = [];
    this._animationWarnings = [];
    this._animationValidationEnabled = params.animationValidationEnabled || (() => true);
    /** NOTE: Slide Numbers: In order for Slide Numbers to function they need to be in all 3 files: master/layout/slide
     * `defineSlideMaster` and `addNewSlide.slideNumber` will add {slideNumber} to `this.masterSlide` and `this.slideLayouts`
     * so, lastly, add to the Slide now.
     */
    this._slideNumberProps = this._slideLayout?._slideNumberProps
      ? this._slideLayout._slideNumberProps
      : null;
  }

  /**
   * Background color
   * @type {string|BackgroundProps}
   * @deprecated in v3.3.0 - use `background` instead
   */
  private _bkgd: string | BackgroundProps;
  public set bkgd(value: string | BackgroundProps) {
    this._bkgd = value;
    if (!this._background?.color) {
      this._background ||= {};
      if (typeof value === 'string') this._background.color = value;
    }
  }

  public get bkgd(): string | BackgroundProps {
    return this._bkgd;
  }

  /**
   * Background color or image
   * @type {BackgroundProps}
   * @example solid color `background: { color:'FF0000' }`
   * @example color+trans `background: { color:'FF0000', transparency:0.5 }`
   * @example base64 `background: { data:'image/png;base64,ABC[...]123' }`
   * @example url `background: { path:'https://some.url/image.jpg'}`
   * @since v3.3.0
   */
  private _background: BackgroundProps;
  public set background(props: BackgroundProps) {
    this._background = props;
    // Add background (image data/path must be captured before `exportPresentation()` is called)
    if (props) genObj.addBackgroundDefinition(props, this);
  }

  public get background(): BackgroundProps {
    return this._background;
  }

  /**
   * Default font color
   * @type {HexColor}
   */
  private _color: HexColor;
  public set color(value: HexColor) {
    this._color = value;
  }

  public get color(): HexColor {
    return this._color;
  }

  /**
   * @type {boolean}
   */
  private _hidden: boolean;
  public set hidden(value: boolean) {
    this._hidden = value;
  }

  public get hidden(): boolean {
    return this._hidden;
  }

  /**
   * 自定义 ID，供后端实现动画使用
   * @type {string}
   */
  public set id(value: string) {
    this._id = value;
  }

  public get id(): string {
    return this._id;
  }

  /**
   * @type {SlideNumberProps}
   */
  public set slideNumber(value: SlideNumberProps) {
    // NOTE: Slide Numbers: In order for Slide Numbers to function they need to be in all 3 files: master/layout/slide
    this._slideNumberProps = value;
    this._setSlideNum(value);
  }

  public get slideNumber(): SlideNumberProps {
    return this._slideNumberProps;
  }

  public get newAutoPagedSlides(): PresSlide[] {
    return this._newAutoPagedSlides;
  }

  /**
   * Add chart to Slide
   * @param {CHART_NAME|IChartMulti[]} type - chart type
   * @param {object[]} data - data object
   * @param {IChartOpts} options - chart options
   * @return {Slide} this Slide
   */
  addChart(type: CHART_NAME | IChartMulti[], data: IOptsChartData[], options?: IChartOpts): this {
    // FUTURE: TODO-VERSION-4: Remove first arg - only take data and opts, with "type" required on opts
    // Set `_type` on IChartOptsLib as its what is used as object is passed around
    const optionsWithType: IChartOptsLib = options || {};
    optionsWithType._type = type;
    genObj.addChartDefinition(this, type, data, options);
    return this;
  }

  /**
   * Add image to Slide
   * @param {ImageProps} options - image options
   * @return {Slide} this Slide
   */
  addImage(options: ImageProps): this {
    genObj.addImageDefinition(this, options);
    return this;
  }

  /**
   * Add media (audio/video) to Slide
   * @param {MediaProps} options - media options
   * @return {Slide} this Slide
   */
  addMedia(options: MediaProps): this {
    genObj.addMediaDefinition(this, options);
    return this;
  }

  /**
   * Add speaker notes to Slide
   * @docs https://gitbrent.github.io/PptxGenJS/docs/speaker-notes.html
   * @param {string} notes - notes to add to slide
   * @return {Slide} this Slide
   */
  addNotes(notes: string): this {
    genObj.addNotesDefinition(this, notes);
    return this;
  }

  /**
   * Add shape to Slide
   * @param {SHAPE_NAME} shapeName - shape name
   * @param {ShapeProps} options - shape options
   * @return {Slide} this Slide
   */
  addShape(shapeName: SHAPE_NAME, options?: ShapeProps): this {
    // NOTE: As of v3.1.0, <script> users are passing the old shape object from the shapes file (orig to the project)
    // But React/TypeScript users are passing the shapeName from an enum, which is a simple string, so lets cast
    // <script./> => `pptx.shapes.RECTANGLE` [string] "rect" ... shapeName['name'] = 'rect'
    // TypeScript => `pptxgen.shapes.RECTANGLE` [string] "rect" ... shapeName = 'rect'
    // let shapeNameDecode = typeof shapeName === 'object' && shapeName['name'] ? shapeName['name'] : shapeName
    genObj.addShapeDefinition(this, shapeName, options);
    return this;
  }

  /**
   * Add table to Slide
   * @param {TableRow[]} tableRows - table rows
   * @param {TableProps} options - table options
   * @return {Slide} this Slide
   */
  addTable(tableRows: TableRow[], options?: TableProps): this {
    // FUTURE: we pass `this` - we dont need to pass layouts - they can be read from this!
    this._newAutoPagedSlides = genObj.addTableDefinition(
      this,
      tableRows,
      options,
      this._slideLayout,
      this._presLayout,
      this.addSlide,
      this.getSlide,
    );
    return this;
  }

  /**
   * Add text to Slide
   * @param {string|TextProps[]} text - text string or complex object
   * @param {TextPropsOptions} options - text options
   * @return {Slide} this Slide
   */
  addText(text: string | TextProps[], options?: TextPropsOptions): this {
    const textParam =
      typeof text === 'string' || typeof text === 'number' ? [{ text, options }] : text;
    genObj.addTextDefinition(this, textParam, options, false);
    return this;
  }

  /**
   * 给目标对象添加动画效果（Phase 4 / GEN-03，D-01 / D-02）。
   *
   * **调用即校验**（D-05）：效果名、参数键与取值、duration、delay、trigger、
   * easing、fill —— 任何一条不合法当场抛错，
   * 错误前缀是 `ERROR: addAnimation() error: <原因>`。
   *
   * `type` 不在校验项之列：它被容忍但不生效，族恒由注册表条目的
   * `presetClass` 决定（D-19 路线 A）—— 传错既不抛错也不告警。
   *
   * **不**在调用时解析 elId → 数字 spid：调用时目标对象可能还没被加进来
   * （D-05），真正的解析推迟到写盘（D-06）。
   *
   * 同页多次调用按调用顺序累积进 `_animationEntries`，写盘时合并成**一棵**
   * `<p:timing>`（D-03 / SC1）。
   *
   * @param {string} elId - 目标对象的自定义 ID
   * @param {AnimationConfig|AnimationConfig[]} config - 一条或一组动画配置
   * @return {Slide} this Slide
   */
  public addAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): this {
    assertAnimationTargetId(elId, 'addAnimation');
    // 校验用「未拆分」的条目：引擎对配置数组的错误文案（第 N 项不是对象）要原样保留。
    // 宿主是**占位**的 —— 真正的 elId → spid 解析推迟到写盘（D-05）。
    const pending: AnimationEntry = { elId, config: config as AnimationConfig };
    const prospective = this._animationEntries.concat([pending]);
    this.validateAnimationEntries(prospective, 'addAnimation', true, {
      _slideObjects: stubSlideObjects(prospective),
    });
    // 落进收集区时按 D-02 拆开：配置里写了自己的 elId 就用它，否则跟组里的 elId。
    for (const item of splitAnimationEntries(elId, config)) {
      this._animationEntries.push(item);
    }
    return this;
  }

  /**
   * 把一条（或一组）动画配置加入收集区，并返回**当前整页**的 `<p:timing>` XML。
   *
   * 旧语义是「渲染这一条 elId 的 timing 字符串」，新语义是「加入收集区 +
   * 返回当前收集区渲染出的整页 timing」（D-04）：单元素单次调用时两者逐字节
   * 相同（收集区里只有这一条 ⇒ 整页 = 这一条）。
   *
   * 同 elId 重复调用时**覆盖**旧条目，不同 elId **追加** —— 旧调用方重复调用
   * 不会攒出重复效果。
   *
   * @deprecated v4.0 - 用 `addAnimation()`：写盘时由库自动注入 `<p:timing>`。
   * @param {string} elId - 目标对象的自定义 ID
   * @param {AnimationConfig|AnimationConfig[]} config - 动画配置
   * @return {string} 整段 `<p:timing>` XML
   */
  public genXmlAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): string {
    // 收集区里同 elId 覆盖、不同 elId 追加（口径决定）。
    const entries = splitAnimationEntries(elId, config);
    const prospective = replaceAnimationEntries(this._animationEntries, elId, entries);
    // 先校验、后产出（GEN-01）：校验用「未拆分」的条目（保留引擎对配置数组的原文错误），
    // 且**只校验本次调用自己的条目** —— 目标 ID → spid 按真实页面解析（旧入口的既有
    // 口径：本调用给的目标必须当下就在页面上）。收集区里更早的条目不再重复解析，
    // 否则一条被 addAnimation 合法延迟解析的目标会牵连到无关的后续调用（REVIEW WR-03）。
    const pending: AnimationEntry = { elId, config: config as AnimationConfig };
    // fill 也校验（IN-01）：两个公开入口必须守同一条契约 —— 引擎不校验 fill，
    // 写错会被静默忽略，宁可报错（见 assertAnimationFill）。
    this.validateAnimationEntries([pending], 'genXmlAnimation', true, this);
    // 渲染整页：真实对象 + 仅为「页面上还没有的」收集区条目补占位对象。
    // 补出来的 spid 只存在于这次返回的预览里 —— 写盘时按真实页面重算（D-05 / D-06）。
    const result = buildPageAnimationTiming(animationRenderHost(this, prospective), prospective, 'genXmlAnimation');
    // 渲染成功才落到收集区。
    this._animationEntries = prospective;
    // 整页渲染 ⇒ result.warnings 是**整页**的警告集合，不是本次调用的；
    // 不去重的话第 n 次调用会把前 n-1 次的警告再推一遍（O(calls²)）。
    // 与写盘期的回填（src/gen-xml.ts）用同一条 indexOf 守卫。
    for (const warning of result.warnings) {
      if (this._animationWarnings.indexOf(warning) === -1) {
        this._animationWarnings.push(warning);
      }
    }
    return result.xml;
  }

  /**
   * 取回本页累积的动画降级 / 警告信息（D3-22）。
   *
   * @return {string[]} 警告列表（副本，改它不影响内部状态）
   */
  public getAnimationWarnings(): string[] {
    return this._animationWarnings.slice();
  }

  /**
   * 动画静态校验（Phase 5 / VLD-01）：本页的 `<p:timing>` 跑一遍 7 条规则。
   *
   * 走的是写盘同一条渲染路径（`renderSlideXml`），所以页级结论与写盘结论一致（D-15）。
   * 校验不通过**不抛错**：报告里 `ok === false`，违规明细在 `rules` 里；
   * 抛错只发生在写盘闸门（`makeXmlSlide`）上。
   *
   * @return {AnimationValidationReport} 本页的报告
   */
  public validateAnimations(): AnimationValidationReport {
    return validateSlideAnimations(this);
  }

  /**
   * 调用即校验：用引擎跑一遍这批条目（**不产出任何 XML**）。
   *
   * 效果名、参数键与取值、duration、delay、trigger、easing 的原因文案与错误
   * 前缀都由引擎给，入口不另写一套。
   *
   * @param {AnimationEntry[]} entries 要校验的条目（配置数组保持原样，好让引擎给出原文错误）
   * @param {string} api 错误前缀用的 API 名
   * @param {boolean} checkFill 是否额外校验 `fill`（引擎不管它，写错会被静默忽略）
   * @param {AnimationHost} host 宿主：真实页面（解析 spid）或占位宿主（不解析）
   */
  private validateAnimationEntries(
    entries: AnimationEntry[],
    api: string,
    checkFill: boolean,
    host: AnimationHost
  ): void {
    preparePageEffects(host, entries, api);
    if (!checkFill) return;
    for (const entry of entries) {
      const configs = Array.isArray(entry.config) ? entry.config : [entry.config];
      for (const config of configs) {
        assertAnimationFill(config, api);
      }
    }
  }
}

/**
 * 校验目标 ID 的形状（**不**解析 spid —— 那是写盘期的事，D-05）。
 *
 * 文案与引擎 `resolveTargetSpid` 的两条一致。
 *
 * @param {string} elId 目标对象的自定义 ID
 * @param {string} api 调用方的 API 名（错误前缀）
 */
function assertAnimationTargetId(elId: string, api: string): void {
  if (typeof elId !== 'string') {
    throw new Error(`ERROR: ${api}() error: 目标 ID 必须是字符串，收到 ${typeof elId}。`);
  }
  if (elId.length === 0) {
    throw new Error(`ERROR: ${api}() error: 目标 ID 不能为空字符串。`);
  }
}

/**
 * 校验 `fill` 的取值（引擎不校验它，写错时会被静默忽略 —— 宁可报错）。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} api 调用方的 API 名（错误前缀）
 */
function assertAnimationFill(config: AnimationConfig, api: string): void {
  const fill = config.fill as string | undefined;
  if (fill === undefined || fill === null) return;
  if (fill !== 'hold' && fill !== 'remove') {
    throw new Error(`ERROR: ${api}() error: fill 只接受 hold、remove，收到 ${escapeTemplateValue(String(fill))}。`);
  }
}

/**
 * 按 D-02 把配置数组拆成收集区条目。
 *
 * 每条配置可以带自己的 `elId`（写了就用它），否则整组共享调用参数里的 `elId`
 * —— 这样上游 JSON 的 `animations[]` 可以原样传进来。
 *
 * @param {string} elId 调用参数里的目标 ID
 * @param {AnimationConfig|AnimationConfig[]} config 动画配置
 * @returns {AnimationEntry[]} 收集区条目
 */
function splitAnimationEntries(elId: string, config: AnimationConfig | AnimationConfig[]): AnimationEntry[] {
  const list = Array.isArray(config) ? config : [config];
  const entries: AnimationEntry[] = [];
  for (const item of list) {
    const own = item && typeof item === 'object' ? (item as Record<string, unknown>).elId : undefined;
    const target = typeof own === 'string' && own.length > 0 ? own : elId;
    entries.push({ elId: target, config: item as AnimationConfig });
  }
  return entries;
}

/**
 * 收集区里「同 elId 覆盖、不同 elId 追加」。
 *
 * 覆盖时**保持原位置**：同一个目标 ID 反复调用不会把效果挪到页面末尾，
 * 也不会攒出重复效果。
 *
 * ⚠ 覆盖的键是**替换集**（外层 elId + 每条配置自带的 elId），不是只看外层
 * elId —— D-02 允许配置数组里每条带自己的 `elId`，只认外层的话被覆盖目标的
 * 旧条目会活下来，每次重复调用都追加一份（REVIEW WR-02）。
 *
 * @param {AnimationEntry[]} entries 当前收集区
 * @param {string} elId 被覆盖的目标 ID（外层）
 * @param {AnimationEntry[]} replacement 新的条目
 * @returns {AnimationEntry[]} 替换后的收集区
 */
function replaceAnimationEntries(
  entries: AnimationEntry[],
  elId: string,
  replacement: AnimationEntry[]
): AnimationEntry[] {
  const targets = new Set<string>([elId]);
  for (const entry of replacement) targets.add(entry.elId);
  const next: AnimationEntry[] = [];
  let replaced = false;
  for (const item of entries) {
    if (targets.has(item.elId)) {
      if (!replaced) {
        for (const entry of replacement) next.push(entry);
        replaced = true;
      }
      continue;
    }
    next.push(item);
  }
  if (!replaced) {
    for (const entry of replacement) next.push(entry);
  }
  return next;
}

/**
 * 造一批占位对象：每个目标 ID 一个，让引擎在调用期能解析出 spid。
 *
 * 真正的 spid 在写盘时按真实页面对象解析（D-05 / D-06）。
 *
 * @param {AnimationEntry[]} entries 条目
 * @returns {ISlideObject[]} 占位对象
 */
function stubSlideObjects(entries: AnimationEntry[]): ISlideObject[] {
  const ids: string[] = [];
  for (const entry of entries) {
    if (typeof entry.elId === 'string' && entry.elId.length > 0 && ids.indexOf(entry.elId) === -1) {
      ids.push(entry.elId);
    }
  }
  return ids.map((id) => ({ _type: 'text', options: { id } } as unknown as ISlideObject));
}

/**
 * 渲染宿主：真实页面对象 + **仅为页面上还没有的**收集区条目补占位对象。
 *
 * `addAnimation()` 允许目标 ID 还没上页面（D-05：elId → spid 推迟到写盘）。
 * 旧入口 `genXmlAnimation()` 要立即返回整页 timing，若直接拿真实页面去解析，
 * 一条延迟条目就会让**无关**的后续调用抛错（REVIEW WR-03）。
 *
 * 补出来的占位对象排在真实对象之后 ⇒ 真实对象的 spid（索引 + 2）不受影响；
 * 占位 spid 只存在于这次返回的预览里，写盘时按真实页面重算（D-05 / D-06）。
 *
 * @param {AnimationHost} host 真实宿主
 * @param {AnimationEntry[]} entries 本页收集区条目
 * @returns {AnimationHost} 可解析全部条目的宿主（无需补时原样返回）
 */
function animationRenderHost(host: AnimationHost, entries: AnimationEntry[]): AnimationHost {
  const real = (host && host._slideObjects) || [];
  const present: string[] = [];
  for (const obj of real) {
    const id = obj && obj.options ? (obj.options as { id?: unknown }).id : undefined;
    if (typeof id === 'string' && id.length > 0) present.push(id);
  }
  const missing: AnimationEntry[] = [];
  const seen: string[] = [];
  for (const entry of entries) {
    const id = entry.elId;
    if (
      typeof id === 'string' &&
      id.length > 0 &&
      present.indexOf(id) === -1 &&
      seen.indexOf(id) === -1
    ) {
      seen.push(id);
      missing.push(entry);
    }
  }
  if (missing.length === 0) return host;
  return { _slideObjects: real.concat(stubSlideObjects(missing)) };
}
