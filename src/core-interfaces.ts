/**
 * PptxGenJS Interfaces
 */

import type {
  CHART_NAME,
  PLACEHOLDER_TYPE,
  SHAPE_NAME,
  SLIDE_OBJECT_TYPES,
  TEXT_HALIGN,
  TEXT_VALIGN,
  WRITE_OUTPUT_TYPE,
} from './core-enums';

// Core Types
// ==========

/**
 * Coordinate number - either:
 * - Inches (0-n)
 * - Percentage (0-100)
 *
 * @example 10.25 // coordinate in inches
 * @example '75%' // coordinate as percentage of slide size
 */
export type Coord = number | `${number}%`;
export interface PositionProps {
  /**
   * Horizontal position
   * - inches or percentage
   * @example 10.25 // position in inches
   * @example '75%' // position as percentage of slide size
   */
  x?: Coord;
  /**
   * Vertical position
   * - inches or percentage
   * @example 10.25 // position in inches
   * @example '75%' // position as percentage of slide size
   */
  y?: Coord;
  /**
   * Height
   * - inches or percentage
   * @example 10.25 // height in inches
   * @example '75%' // height as percentage of slide size
   */
  h?: Coord;
  /**
   * Width
   * - inches or percentage
   * @example 10.25 // width in inches
   * @example '75%' // width as percentage of slide size
   */
  w?: Coord;
}
/**
 * Either `data` or `path` is required
 */
export interface DataOrPathProps {
  /**
   * URL or relative path
   *
   * @example 'https://onedrives.com/myimg.png` // retrieve image via URL
   * @example '/home/gitbrent/images/myimg.png` // retrieve image via local path
   */
  path?: string;
  /**
   * base64-encoded string
   * - Useful for avoiding potential path/server issues
   *
   * @example 'image/png;base64,iVtDafDrBF[...]=' // pre-encoded image in base-64
   */
  data?: string;
}
export interface BackgroundProps extends DataOrPathProps, ShapeFillProps {
  /**
   * Color (hex format)
   * @deprecated v3.6.0 - use `ShapeFillProps` instead
   */
  fill?: HexColor;

  /**
   * source URL
   * @deprecated v3.6.0 - use `DataOrPathProps` instead - remove in v4.0.0
   */
  src?: string;
}
/**
 * Color in Hex format
 * @example 'FF3399'
 */
export type HexColor = string;
export type ThemeColor =
  | 'tx1'
  | 'tx2'
  | 'bg1'
  | 'bg2'
  | 'accent1'
  | 'accent2'
  | 'accent3'
  | 'accent4'
  | 'accent5'
  | 'accent6';
export type Color = HexColor | ThemeColor;
export type Margin = number | [number, number, number, number];
export type HAlign = 'left' | 'center' | 'right' | 'justify';
export type VAlign = 'top' | 'middle' | 'bottom';

// used by charts, shape, text
export interface BorderProps {
  /**
   * Border type
   * @default solid
   */
  type?: 'none' | 'dash' | 'solid';
  /**
   * Border color (hex)
   * @example 'FF3399'
   * @default '666666'
   */
  color?: HexColor;

  // TODO: add `transparency` prop to Borders (0-100%)

  // TODO: add `width` - deprecate `pt`
  /**
   * Border size (points)
   * @default 1
   */
  pt?: number;
}
// used by: image, object, text,
export interface HyperlinkProps {
  _rId: number;
  /**
   * Slide number to link to
   */
  slide?: number;
  /**
   * Url to link to
   */
  url?: string;
  /**
   * Hyperlink Tooltip
   */
  tooltip?: string;
}
// used by: chart, text, image
export interface ShadowProps {
  /**
   * shadow type
   * @default 'none'
   */
  type: 'outer' | 'inner' | 'none';
  /**
   * opacity (percent)
   * - range: 0.0-1.0
   * @example 0.5 // 50% opaque
   */
  opacity?: number; // TODO: "Transparency (0-100%)" in PPT // TODO: deprecate and add `transparency`
  /**
   * blur (points)
   * - range: 0-100
   * @default 0
   */
  blur?: number;
  /**
   * angle (degrees)
   * - range: 0-359
   * @default 0
   */
  angle?: number;
  /**
   * shadow offset (points)
   * - range: 0-200
   * @default 0
   */
  offset?: number; // TODO: "Distance" in PPT
  /**
   * shadow color (hex format)
   * @example 'FF3399'
   */
  color?: HexColor;
  /**
   * whether to rotate shadow with shape
   * @default false
   */
  rotateWithShape?: boolean;
}
// used by: shape, table, text
export interface ShapeFillProps {
  /**
   * Fill color
   * - `HexColor` or `ThemeColor`
   * @example 'FF0000' // hex color (red)
   * @example pptx.SchemeColor.text1 // Theme color (Text1)
   */
  color?: Color;
  /**
   * Transparency (percent)
   * - MS-PPT > Format Shape > Fill & Line > Fill > Transparency
   * - range: 0-100
   * @default 0
   */
  transparency?: number;
  /**
   * Fill type
   * @default 'solid'
   */
  type?: 'none' | 'solid';

  /**
   * Transparency (percent)
   * @deprecated v3.3.0 - use `transparency`
   */
  alpha?: number;
}
export interface ShapeLineProps extends ShapeFillProps {
  /**
   * Line width (pt)
   * @default 1
   */
  width?: number;
  /**
   * Dash type
   * @default 'solid'
   */
  dashType?:
    | 'solid'
    | 'dash'
    | 'dashDot'
    | 'lgDash'
    | 'lgDashDot'
    | 'lgDashDotDot'
    | 'sysDash'
    | 'sysDot';
  /**
   * Begin arrow type
   * @since v3.3.0
   */
  beginArrowType?: 'none' | 'arrow' | 'diamond' | 'oval' | 'stealth' | 'triangle';
  /**
   * End arrow type
   * @since v3.3.0
   */
  endArrowType?: 'none' | 'arrow' | 'diamond' | 'oval' | 'stealth' | 'triangle';
  // FUTURE: beginArrowSize (1-9)
  // FUTURE: endArrowSize (1-9)

  /**
   * Dash type
   * @deprecated v3.3.0 - use `dashType`
   */
  lineDash?:
    | 'solid'
    | 'dash'
    | 'dashDot'
    | 'lgDash'
    | 'lgDashDot'
    | 'lgDashDotDot'
    | 'sysDash'
    | 'sysDot';
  /**
   * @deprecated v3.3.0 - use `beginArrowType`
   */
  lineHead?: 'none' | 'arrow' | 'diamond' | 'oval' | 'stealth' | 'triangle';
  /**
   * @deprecated v3.3.0 - use `endArrowType`
   */
  lineTail?: 'none' | 'arrow' | 'diamond' | 'oval' | 'stealth' | 'triangle';
  /**
   * Line width (pt)
   * @deprecated v3.3.0 - use `width`
   */
  pt?: number;
  /**
   * Line size (pt)
   * @deprecated v3.3.0 - use `width`
   */
  size?: number;
}
// used by: chart, slide, table, text
export interface TextBaseProps {
  /**
   * 首行缩进
   * @default 0
   */
  firstIndent?: number;
  /**
   * Horizontal alignment
   * @default 'left'
   */
  align?: HAlign;
  /**
   * Bold style
   * @default false
   */
  bold?: boolean;
  /**
   * Add a line-break
   * @default false
   */
  breakLine?: boolean;
  /**
   * Add standard or custom bullet
   * - use `true` for standard bullet
   * - pass object options for custom bullet
   * @default false
   */
  bullet?:
    | boolean
    | {
        /**
         * Bullet type
         * @default bullet
         */
        type?: 'bullet' | 'number';
        /**
         * Bullet character code (unicode)
         * @since v3.3.0
         * @example '25BA' // 'BLACK RIGHT-POINTING POINTER' (U+25BA)
         */
        characterCode?: string;
        /**
         * Indentation (space between bullet and text) (points)
         * @since v3.3.0
         * @default 27 // DEF_BULLET_MARGIN
         * @example 10 // Indents text 10 points from bullet
         */
        indent?: number;
        /**
         * Number type
         * @since v3.3.0
         * @example 'romanLcParenR' // roman numerals lower-case with paranthesis right
         */
        numberType?:
          | 'alphaLcParenBoth'
          | 'alphaLcParenR'
          | 'alphaLcPeriod'
          | 'alphaUcParenBoth'
          | 'alphaUcParenR'
          | 'alphaUcPeriod'
          | 'arabicParenBoth'
          | 'arabicParenR'
          | 'arabicPeriod'
          | 'arabicPlain'
          | 'romanLcParenBoth'
          | 'romanLcParenR'
          | 'romanLcPeriod'
          | 'romanUcParenBoth'
          | 'romanUcParenR'
          | 'romanUcPeriod';
        /**
         * Number bullets start at
         * @since v3.3.0
         * @default 1
         * @example 10 // numbered bullets start with 10
         */
        numberStartAt?: number;

        // DEPRECATED

        /**
         * Bullet code (unicode)
         * @deprecated v3.3.0 - use `characterCode`
         */
        code?: string;
        /**
         * Margin between bullet and text
         * @since v3.2.1
         * @deplrecated v3.3.0 - use `indent`
         */
        marginPt?: number;
        /**
         * Number to start with (only applies to type:number)
         * @deprecated v3.3.0 - use `numberStartAt`
         */
        startAt?: number;
        /**
         * Number type
         * @deprecated v3.3.0 - use `numberType`
         */
        style?: string;
      };
  /**
   * Text color
   * - `HexColor` or `ThemeColor`
   * - MS-PPT > Format Shape > Text Options > Text Fill & Outline > Text Fill > Color
   * @example 'FF0000' // hex color (red)
   * @example pptx.SchemeColor.text1 // Theme color (Text1)
   */
  color?: Color;
  /**
   * Font face name
   * @example 'Arial' // Arial font
   */
  fontFace?: string;
  /**
   * Font face name
   * @example 'Arial' // Arial font
   */
  fontFaceEn?: string;
  /**
   * Font size
   * @example 12 // Font size 12
   */
  fontSize?: number;
  /**
   * Text highlight color (hex format)
   * @example 'FFFF00' // yellow
   */
  highlight?: HexColor;
  /**
   * italic style
   * @default false
   */
  italic?: boolean;
  /**
   * language
   * - ISO 639-1 standard language code
   * @default 'en-US' // english US
   * @example 'fr-CA' // french Canadian
   */
  lang?: string;
  /**
   * Add a soft line-break (shift+enter) before line text content
   * @default false
   * @since v3.5.0
   */
  softBreakBefore?: boolean;
  /**
   * tab stops
   * - PowerPoint: Paragraph > Tabs > Tab stop position
   * @example [{ position:1 }, { position:3 }] // Set first tab stop to 1 inch, set second tab stop to 3 inches
   */
  tabStops?: Array<{ position: number; alignment?: 'l' | 'r' | 'ctr' | 'dec' }>;
  /**
   * text direction
   * `horz` = horizontal
   * `vert` = rotate 90^
   * `vert270` = rotate 270^
   * `wordArtVert` = stacked
   * @default 'horz'
   */
  textDirection?: 'horz' | 'vert' | 'vert270' | 'wordArtVert';
  /**
   * Transparency (percent)
   * - MS-PPT > Format Shape > Text Options > Text Fill & Outline > Text Fill > Transparency
   * - range: 0-100
   * @default 0
   */
  transparency?: number;
  /**
   * underline properties
   * - PowerPoint: Font > Color & Underline > Underline Style/Underline Color
   * @default (none)
   */
  underline?: {
    style?:
      | 'dash'
      | 'dashHeavy'
      | 'dashLong'
      | 'dashLongHeavy'
      | 'dbl'
      | 'dotDash'
      | 'dotDashHeave'
      | 'dotDotDash'
      | 'dotDotDashHeavy'
      | 'dotted'
      | 'dottedHeavy'
      | 'heavy'
      | 'none'
      | 'sng'
      | 'wavy'
      | 'wavyDbl'
      | 'wavyHeavy';
    color?: Color;
  };
  /**
   * vertical alignment
   * @default 'top'
   */
  valign?: VAlign;
}
export interface PlaceholderProps extends PositionProps, TextBaseProps {
  name: string;
  type: PLACEHOLDER_TYPE;
  /**
   * margin (points)
   */
  margin?: Margin;
}
export interface ObjectNameProps {
  /**
   * Object name
   * - used instead of default "Object N" name
   * - PowerPoint: Home > Arrange > Selection Pane...
   * @since v3.10.0
   * @default 'Object 1'
   * @example 'Antenna Design 9'
   */
  objectName?: string;
}
export interface ThemeProps {
  /**
   * Headings font face name
   * @example 'Arial Narrow'
   * @default 'Calibri Light'
   */
  headFontFace?: string;
  /**
   * Body font face name
   * @example 'Arial'
   * @default 'Calibri'
   */
  bodyFontFace?: string;
}

// image / media ==================================================================================
export type MediaType = 'audio' | 'online' | 'video';

export interface ImageProps extends PositionProps, DataOrPathProps, ObjectNameProps {
  /**
   * Alt Text value ("How would you describe this object and its contents to someone who is blind?")
   * - PowerPoint: [right-click on an image] > "Edit Alt Text..."
   */
  altText?: string;
  /**
   * Flip horizontally?
   * @default false
   */
  flipH?: boolean;
  /**
   * Flip vertical?
   * @default false
   */
  flipV?: boolean;
  hyperlink?: HyperlinkProps;
  /**
   * 自定义 ID，供后端实现动画使用
   * - 输出为图像的 `<p:cNvPr title="...">` 属性
   * - NOTE: `<p:cNvPr id>` 必须是数字（ECMA-376 `ST_DrawingElementId`），否则 PowerPoint 会拒绝打开该文件
   * @example 'myImage'
   */
  id?: string;
  /**
   * Placeholder type
   * - values: 'body' | 'header' | 'footer' | 'title' | et. al.
   * @example 'body'
   * @see https://docs.microsoft.com/en-us/office/vba/api/powerpoint.ppplaceholdertype
   */
  placeholder?: string;
  /**
   * Image rotation (degrees)
   * - range: -360 to 360
   * @default 0
   * @example 180 // rotate image 180 degrees
   */
  rotate?: number;
  /**
   * Enable image rounding
   * @default false
   */
  rounding?: boolean;
  /**
   * Shadow Props
   * - MS-PPT > Format Picture > Shadow
   * @example
   * { type: 'outer', color: '000000', opacity: 0.5, blur: 20,  offset: 20, angle: 270 }
   */
  shadow?: ShadowProps;
  /**
   * Image sizing options
   */
  sizing?: {
    /**
     * Sizing type
     */
    type: 'contain' | 'cover' | 'crop';
    /**
     * Image width
     * - inches or percentage
     * @example 10.25 // position in inches
     * @example '75%' // position as percentage of slide size
     */
    w: Coord;
    /**
     * Image height
     * - inches or percentage
     * @example 10.25 // position in inches
     * @example '75%' // position as percentage of slide size
     */
    h: Coord;
    /**
     * Offset from left to crop image
     * - `crop` only
     * - inches or percentage
     * @example 10.25 // position in inches
     * @example '75%' // position as percentage of slide size
     */
    x?: Coord;
    /**
     * Offset from top to crop image
     * - `crop` only
     * - inches or percentage
     * @example 10.25 // position in inches
     * @example '75%' // position as percentage of slide size
     */
    y?: Coord;
  };
  /**
   * Transparency (percent)
   * - MS-PPT > Format Picture > Picture > Picture Transparency > Transparency
   * - range: 0-100
   * @default 0
   * @example 25 // 25% transparent
   */
  transparency?: number;
  /** 边框，宽度单位磅 */
  outline?: {
    size: number;
    color: Color;
    style?: 'solid' | 'dashed';
  };
  /** 圆角 */
  radius?: boolean;
}
/**
 * Add media (audio/video) to slide
 * @requires either `link` or `path`
 */
export interface MediaProps extends PositionProps, DataOrPathProps, ObjectNameProps {
  /**
   * Media type
   * - Use 'online' to embed a YouTube video (only supported in recent versions of PowerPoint)
   */
  type: MediaType;
  /**
   * Cover image
   * @since 3.9.0
   * @default "play button" image, gray background
   */
  cover?: string;
  /**
   * media file extension
   * - use when the media file path does not already have an extension, ex: "/folder/SomeSong"
   * @since 3.9.0
   * @default extension from file provided
   */
  extn?: string;
  /**
   * video embed link
   * - works with YouTube
   * - other sites may not show correctly in PowerPoint
   * @example 'https://www.youtube.com/embed/Dph6ynRVyUc' // embed a youtube video
   */
  link?: string;
  /**
   * full or local path
   * @example 'https://freesounds/simpsons/bart.mp3' // embed mp3 audio clip from server
   * @example '/sounds/simpsons_haha.mp3' // embed mp3 audio clip from local directory
   */
  path?: string;
}

// shapes =========================================================================================

export interface ShapeProps extends PositionProps, ObjectNameProps {
  /**
   * Horizontal alignment
   * @default 'left'
   */
  align?: HAlign;
  /**
   * Radius (only for pptx.shapes.PIE, pptx.shapes.ARC, pptx.shapes.BLOCK_ARC)
   * - In the case of pptx.shapes.BLOCK_ARC you have to setup the arcThicknessRatio
   * - values: [0-359, 0-359]
   * @since v3.4.0
   * @default [270, 0]
   */
  angleRange?: [number, number];
  /**
   * Radius (only for pptx.shapes.BLOCK_ARC)
   * - You have to setup the angleRange values too
   * - values: 0.0-1.0
   * @since v3.4.0
   * @default 0.5
   */
  arcThicknessRatio?: number;
  /**
   * Shape fill color properties
   * @example { color:'FF0000' } // hex color (red)
   * @example { color:'0088CC', transparency:50 } // hex color, 50% transparent
   * @example { color:pptx.SchemeColor.accent1 } // Theme color Accent1
   */
  fill?: ShapeFillProps;
  /**
   * Flip shape horizontally?
   * @default false
   */
  flipH?: boolean;
  /**
   * Flip shape vertical?
   * @default false
   */
  flipV?: boolean;
  /**
   * Add hyperlink to shape
   * @example hyperlink: { url: "https://github.com/gitbrent/pptxgenjs", tooltip: "Visit Homepage" },
   */
  hyperlink?: HyperlinkProps;
  /**
   * Line options
   */
  line?: ShapeLineProps;
  /**
   * Points (only for pptx.shapes.CUSTOM_GEOMETRY)
   * - type: 'arc'
   * - `hR` Shape Arc Height Radius
   * - `wR` Shape Arc Width Radius
   * - `stAng` Shape Arc Start Angle
   * - `swAng` Shape Arc Swing Angle
   * @see http://www.datypic.com/sc/ooxml/e-a_arcTo-1.html
   * @example [{ x: 0, y: 0 }, { x: 10, y: 10 }] // draw a line between those two points
   */
  points?: Array<
    | { x: Coord; y: Coord; moveTo?: boolean }
    | {
        x: Coord;
        y: Coord;
        curve: { type: 'arc'; hR: Coord; wR: Coord; stAng: number; swAng: number };
      }
    | { x: Coord; y: Coord; curve: { type: 'cubic'; x1: Coord; y1: Coord; x2: Coord; y2: Coord } }
    | { x: Coord; y: Coord; curve: { type: 'quadratic'; x1: Coord; y1: Coord } }
    | { close: true }
  >;
  /**
   * Rounded rectangle radius (only for pptx.shapes.ROUNDED_RECTANGLE)
   * - values: 0.0 to 1.0
   * @default 0
   */
  rectRadius?: number;
  /**
   * Rotation (degrees)
   * - range: -360 to 360
   * @default 0
   * @example 180 // rotate 180 degrees
   */
  rotate?: number;
  /**
   * Shadow options
   * TODO: need new demo.js entry for shape shadow
   */
  shadow?: ShadowProps;

  /**
   * @deprecated v3.3.0
   */
  lineSize?: number;
  /**
   * @deprecated v3.3.0
   */
  lineDash?:
    | 'dash'
    | 'dashDot'
    | 'lgDash'
    | 'lgDashDot'
    | 'lgDashDotDot'
    | 'solid'
    | 'sysDash'
    | 'sysDot';
  /**
   * @deprecated v3.3.0
   */
  lineHead?: 'arrow' | 'diamond' | 'none' | 'oval' | 'stealth' | 'triangle';
  /**
   * @deprecated v3.3.0
   */
  lineTail?: 'arrow' | 'diamond' | 'none' | 'oval' | 'stealth' | 'triangle';
  /**
   * Shape name (used instead of default "Shape N" name)
   * @deprecated v3.10.0 - use `objectName`
   */
  shapeName?: string;
  /**
   * 渐变
   */
  gradient?: {
    type: 'linear';
    rotate: number;
    colors: Array<{
      color: string;
      pos: number;
      alpha: number;
    }>;
  };
  /**
   * 自定义 ID，供后端实现动画使用
   * - 输出为形状的 `<p:cNvPr title="...">` 属性
   * - NOTE: `<p:cNvPr id>` 必须是数字（ECMA-376 `ST_DrawingElementId`），否则 PowerPoint 会拒绝打开该文件
   * @example 'myShape'
   */
  id?: string;
}

// tables =========================================================================================

export interface TableToSlidesProps extends TableProps {
  _arrObjTabHeadRows?: TableRow[];
  // _masterSlide?: SlideLayout

  /**
   * Add an image to slide(s) created during autopaging
   * - `image` prop requires either `path` or `data`
   * - see `DataOrPathProps` for details on `image` props
   * - see `PositionProps` for details on `options` props
   */
  addImage?: { image: DataOrPathProps; options: PositionProps };
  /**
   * Add a shape to slide(s) created during autopaging
   */
  addShape?: { shapeName: SHAPE_NAME; options: ShapeProps };
  /**
   * Add a table to slide(s) created during autopaging
   */
  addTable?: { rows: TableRow[]; options: TableProps };
  /**
   * Add a text object to slide(s) created during autopaging
   */
  addText?: { text: TextProps[]; options: TextPropsOptions };
  /**
   * Whether to enable auto-paging
   * - auto-paging creates new slides as content overflows a slide
   * @default true
   */
  autoPage?: boolean;
  /**
   * Auto-paging character weight
   * - adjusts how many characters are used before lines wrap
   * - range: -1.0 to 1.0
   * @see https://gitbrent.github.io/PptxGenJS/docs/api-tables.html
   * @default 0.0
   * @example 0.5 // lines are longer (increases the number of characters that can fit on a given line)
   */
  autoPageCharWeight?: number;
  /**
   * Auto-paging line weight
   * - adjusts how many lines are used before slides wrap
   * - range: -1.0 to 1.0
   * @see https://gitbrent.github.io/PptxGenJS/docs/api-tables.html
   * @default 0.0
   * @example 0.5 // tables are taller (increases the number of lines that can fit on a given slide)
   */
  autoPageLineWeight?: number;
  /**
   * Whether to repeat head row(s) on new tables created by autopaging
   * @since v3.3.0
   * @default false
   */
  autoPageRepeatHeader?: boolean;
  /**
   * The `y` location to use on subsequent slides created by autopaging
   * @default (top margin of Slide)
   */
  autoPageSlideStartY?: number;
  /**
   * Column widths (inches)
   */
  colW?: number | number[];
  /**
   * Master slide name
   * - define a master slide to have your auto-paged slides have corporate design, etc.
   * @see https://gitbrent.github.io/PptxGenJS/docs/masters.html
   */
  masterSlideName?: string;
  /**
   * Slide margin
   * - this margin will be across all slides created by auto-paging
   */
  slideMargin?: Margin;

  /**
   * @deprecated v3.3.0 - use `autoPageRepeatHeader`
   */
  addHeaderToEach?: boolean;
  /**
   * @deprecated v3.3.0 - use `autoPageSlideStartY`
   */
  newSlideStartY?: number;
}
export interface TableCellProps extends TextBaseProps {
  /**
   * Auto-paging character weight
   * - adjusts how many characters are used before lines wrap
   * - range: -1.0 to 1.0
   * @see https://gitbrent.github.io/PptxGenJS/docs/api-tables.html
   * @default 0.0
   * @example 0.5 // lines are longer (increases the number of characters that can fit on a given line)
   */
  autoPageCharWeight?: number;
  /**
   * Auto-paging line weight
   * - adjusts how many lines are used before slides wrap
   * - range: -1.0 to 1.0
   * @see https://gitbrent.github.io/PptxGenJS/docs/api-tables.html
   * @default 0.0
   * @example 0.5 // tables are taller (increases the number of lines that can fit on a given slide)
   */
  autoPageLineWeight?: number;
  /**
   * Cell border
   */
  border?: BorderProps | [BorderProps, BorderProps, BorderProps, BorderProps];
  /**
   * Cell colspan
   */
  colspan?: number;
  /**
   * Fill color
   * @example { color:'FF0000' } // hex color (red)
   * @example { color:'0088CC', transparency:50 } // hex color, 50% transparent
   * @example { color:pptx.SchemeColor.accent1 } // theme color Accent1
   */
  fill?: ShapeFillProps;
  hyperlink?: HyperlinkProps;
  /**
   * Cell margin (inches)
   * @default 0
   */
  margin?: Margin;
  /**
   * Cell rowspan
   */
  rowspan?: number;
}
export interface TableProps extends PositionProps, TextBaseProps, ObjectNameProps {
  _arrObjTabHeadRows?: TableRow[];

  /**
   * Whether to enable auto-paging
   * - auto-paging creates new slides as content overflows a slide
   * @default false
   */
  autoPage?: boolean;
  /**
   * Auto-paging character weight
   * - adjusts how many characters are used before lines wrap
   * - range: -1.0 to 1.0
   * @see https://gitbrent.github.io/PptxGenJS/docs/api-tables.html
   * @default 0.0
   * @example 0.5 // lines are longer (increases the number of characters that can fit on a given line)
   */
  autoPageCharWeight?: number;
  /**
   * Auto-paging line weight
   * - adjusts how many lines are used before slides wrap
   * - range: -1.0 to 1.0
   * @see https://gitbrent.github.io/PptxGenJS/docs/api-tables.html
   * @default 0.0
   * @example 0.5 // tables are taller (increases the number of lines that can fit on a given slide)
   */
  autoPageLineWeight?: number;
  /**
   * Whether table header row(s) should be repeated on each new slide creating by autoPage.
   * Use `autoPageHeaderRows` to designate how many rows comprise the table header (1+).
   * @default false
   * @since v3.3.0
   */
  autoPageRepeatHeader?: boolean;
  /**
   * Number of rows that comprise table headers
   * - required when `autoPageRepeatHeader` is set to true.
   * @example 2 - repeats the first two table rows on each new slide created
   * @default 1
   * @since v3.3.0
   */
  autoPageHeaderRows?: number;
  /**
   * The `y` location to use on subsequent slides created by autopaging
   * @default (top margin of Slide)
   */
  autoPageSlideStartY?: number;
  /**
   * Table border
   * - single value is applied to all 4 sides
   * - array of values in TRBL order for individual sides
   */
  border?: BorderProps | [BorderProps, BorderProps, BorderProps, BorderProps];
  /**
   * Width of table columns (inches)
   * - single value is applied to every column equally based upon `w`
   * - array of values in applied to each column in order
   * @default columns of equal width based upon `w`
   */
  colW?: number | number[];
  /**
   * Cell background color
   * @example { color:'FF0000' } // hex color (red)
   * @example { color:'0088CC', transparency:50 } // hex color, 50% transparent
   * @example { color:pptx.SchemeColor.accent1 } // theme color Accent1
   */
  fill?: ShapeFillProps;
  /**
   * Cell margin (inches)
   * - affects all table cells, is superceded by cell options
   */
  margin?: Margin;
  /**
   * Height of table rows (inches)
   * - single value is applied to every row equally based upon `h`
   * - array of values in applied to each row in order
   * @default rows of equal height based upon `h`
   */
  rowH?: number | number[];
  /**
   * DEV TOOL: Verbose Mode (to console)
   * - tell the library to provide an almost ridiculous amount of detail during auto-paging calculations
   * @default false // obviously
   */
  verbose?: boolean; // Undocumented; shows verbose output

  /**
   * @deprecated v3.3.0 - use `autoPageSlideStartY`
   */
  newSlideStartY?: number;
}
export interface TableCell {
  _type: SLIDE_OBJECT_TYPES.tablecell;
  /** lines in this cell (autoPage) */
  _lines?: TableCell[][];
  /** `text` prop but guaranteed to hold "TableCell[]" */
  _tableCells?: TableCell[];
  /** height in EMU */
  _lineHeight?: number;
  _hmerge?: boolean;
  _vmerge?: boolean;
  _rowContinue?: number;
  _optImp?: any;

  text?: string | number | TableCell[]; // TODO: FUTURE: 20210815: ONly allow `TableCell[]` dealing with string|TableCell[] *SUCKS*
  options?: TableCellProps;
}
export interface TableRowSlide {
  rows: TableRow[];
}
export type TableRow = TableCell[];

// text ===========================================================================================
export interface TextGlowProps {
  /**
   * Border color (hex format)
   * @example 'FF3399'
   */
  color?: HexColor;
  /**
   * opacity (0.0 - 1.0)
   * @example 0.5
   * 50% opaque
   */
  opacity?: number;
  /**
   * size (points)
   */
  size: number;
}

export interface TextPropsOptions
  extends PositionProps, DataOrPathProps, TextBaseProps, ObjectNameProps {
  _bodyProp?: {
    // Note: Many of these duplicated as user options are transformed to _bodyProp options for XML processing
    autoFit?: boolean;
    align?: TEXT_HALIGN;
    anchor?: TEXT_VALIGN;
    lIns?: number;
    rIns?: number;
    tIns?: number;
    bIns?: number;
    vert?:
      | 'eaVert'
      | 'horz'
      | 'mongolianVert'
      | 'vert'
      | 'vert270'
      | 'wordArtVert'
      | 'wordArtVertRtl';
    wrap?: boolean;
  };
  _lineIdx?: number;
  /** 公式显示方式 */
  mathBlock?: boolean;
  /** 是公式 */
  isMath?: boolean;

  baseline?: number;
  /**
   * Character spacing
   */
  charSpacing?: number;
  /**
   * Text fit options
   *
   * MS-PPT > Format Shape > Shape Options > Text Box > "[unlabeled group]": [3 options below]
   * - 'none' = Do not Autofit
   * - 'shrink' = Shrink text on overflow
   * - 'resize' = Resize shape to fit text
   *
   * **Note** 'shrink' and 'resize' only take effect after editing text/resize shape.
   * Both PowerPoint and Word dynamically calculate a scaling factor and apply it when edit/resize occurs.
   *
   * There is no way for this library to trigger that behavior, sorry.
   * @since v3.3.0
   * @default "none"
   */
  fit?: 'none' | 'shrink' | 'resize';
  /**
   * Shape fill
   * @example { color:'FF0000' } // hex color (red)
   * @example { color:'0088CC', transparency:50 } // hex color, 50% transparent
   * @example { color:pptx.SchemeColor.accent1 } // theme color Accent1
   */
  fill?: ShapeFillProps;
  /**
   * Flip shape horizontally?
   * @default false
   */
  flipH?: boolean;
  /**
   * Flip shape vertical?
   * @default false
   */
  flipV?: boolean;
  glow?: TextGlowProps;
  hyperlink?: HyperlinkProps;
  /**
   * 自定义 ID，供后端实现动画使用
   * - 输出为形状的 `<p:cNvPr title="...">` 属性
   * - NOTE: `<p:cNvPr id>` 必须是数字（ECMA-376 `ST_DrawingElementId`），否则 PowerPoint 会拒绝打开该文件
   * @example 'myText'
   */
  id?: string;
  indentLevel?: number;
  isTextBox?: boolean;
  line?: ShapeLineProps;
  /**
   * Line spacing (pt)
   * - PowerPoint: Paragraph > Indents and Spacing > Line Spacing: > "Exactly"
   * @example 28 // 28pt
   */
  lineSpacing?: number;
  /**
   * line spacing multiple (percent)
   * - range: 0.0-9.99
   * - PowerPoint: Paragraph > Indents and Spacing > Line Spacing: > "Multiple"
   * @example 1.5 // 1.5X line spacing
   * @since v3.5.0
   */
  lineSpacingMultiple?: number;
  // TODO: [20220219] powerpoint uses inches but library has always been pt... @future @deprecated - update in v4.0? [range: 0.0-22.0]
  /**
   * Margin (points)
   * - PowerPoint: Format Shape > Shape Options > Size & Properties > Text Box > Left/Right/Top/Bottom margin
   * @default "Normal" margin in PowerPoint [3.5, 7.0, 3.5, 7.0] // (this library sets no value, but PowerPoint defaults to "Normal" [0.05", 0.1", 0.05", 0.1"])
   * @example 0 // Top/Right/Bottom/Left margin 0 [0.0" in powerpoint]
   * @example 10 // Top/Right/Bottom/Left margin 10 [0.14" in powerpoint]
   * @example [10,5,10,5] // Top margin 10, Right margin 5, Bottom margin 10, Left margin 5
   */
  margin?: Margin;
  outline?: { color: Color; size: number; style?: 'solid' | 'dashed' };
  paraSpaceAfter?: number;
  paraSpaceBefore?: number;
  placeholder?: string;
  /**
   * Rounded rectangle radius (only for pptx.shapes.ROUNDED_RECTANGLE)
   * - values: 0.0 to 1.0
   * @default 0
   */
  rectRadius?: number;
  /**
   * Rotation (degrees)
   * - range: -360 to 360
   * @default 0
   * @example 180 // rotate 180 degrees
   */
  rotate?: number;
  /**
   * Whether to enable right-to-left mode
   * @default false
   */
  rtlMode?: boolean;
  shadow?: ShadowProps;
  shape?: SHAPE_NAME;
  strike?: boolean | 'dblStrike' | 'sngStrike';
  subscript?: boolean;
  superscript?: boolean;
  /**
   * Vertical alignment
   * @default middle
   */
  valign?: VAlign;
  vert?:
    | 'eaVert'
    | 'horz'
    | 'mongolianVert'
    | 'vert'
    | 'vert270'
    | 'wordArtVert'
    | 'wordArtVertRtl';
  /**
   * Text wrap
   * @since v3.3.0
   * @default true
   */
  wrap?: boolean;

  /**
   * Whether "Fit to Shape?" is enabled
   * @deprecated v3.3.0 - use `fit`
   */
  autoFit?: boolean;
  /**
   * Whather "Shrink Text on Overflow?" is enabled
   * @deprecated v3.3.0 - use `fit`
   */
  shrinkText?: boolean;
  /**
   * Inset
   * @deprecated v3.10.0 - use `margin`
   */
  inset?: number;
  /**
   * Dash type
   * @deprecated v3.3.0 - use `line.dashType`
   */
  lineDash?:
    | 'solid'
    | 'dash'
    | 'dashDot'
    | 'lgDash'
    | 'lgDashDot'
    | 'lgDashDotDot'
    | 'sysDash'
    | 'sysDot';
  /**
   * @deprecated v3.3.0 - use `line.beginArrowType`
   */
  lineHead?: 'none' | 'arrow' | 'diamond' | 'oval' | 'stealth' | 'triangle';
  /**
   * @deprecated v3.3.0 - use `line.width`
   */
  lineSize?: number;
  /**
   * @deprecated v3.3.0 - use `line.endArrowType`
   */
  lineTail?: 'none' | 'arrow' | 'diamond' | 'oval' | 'stealth' | 'triangle';
}
export interface TextProps {
  text?: string;
  options?: TextPropsOptions;
  /**
   * 自定义 ID，供后端实现动画使用
   * - 一个 `addText()` 的所有文本项属于同一个形状（一个 `<p:cNvPr>`），因此该 ID 会作为形状的
   *   `<p:cNvPr title="...">` 属性输出
   * - 形状级 `options.id` 优先于文本项的 `id`
   * - NOTE: `<p:cNvPr id>` 必须是数字（ECMA-376 `ST_DrawingElementId`），否则 PowerPoint 会拒绝打开该文件
   * @example 'myText'
   */
  id?: string;
}

// charts =========================================================================================
// FUTURE: BREAKING-CHANGE: (soln: use `OptsDataLabelPosition|string` until 3.5/4.0)
/*
export interface OptsDataLabelPosition {
	pie: 'ctr' | 'inEnd' | 'outEnd' | 'bestFit'
	scatter: 'b' | 'ctr' | 'l' | 'r' | 't'
	// TODO: add all othere chart types
}
*/

export type ChartAxisTickMark = 'none' | 'inside' | 'outside' | 'cross';
export type ChartLineCap = 'flat' | 'round' | 'square';

export interface OptsChartData {
  _dataIndex?: number;

  /**
   * category labels
   * @example ['Year 2000', 'Year 2010', 'Year 2020'] // single-level category axes labels
   * @example [['Year 2000', 'Year 2010', 'Year 2020'], ['Decades', '', '']] // multi-level category axes labels
   * @since `labels` string[][] type added v3.11.0
   */
  labels?: string[] | string[][];
  /**
   * series name
   * @example 'Locations'
   */
  name?: string;
  /**
   * bubble sizes
   * @example [5, 1, 5, 1]
   */
  sizes?: number[];
  /**
   * category values
   * @example [2000, 2010, 2020]
   */
  values?: number[];
  /**
   * Override `chartColors`
   */
  // color?: string // TODO: WIP: (Pull #727)
}
// Used internally, probably shouldn't be used by end users
export interface IOptsChartData extends OptsChartData {
  labels?: string[][];
}
export interface OptsChartGridLine {
  /**
   * MS-PPT > Chart format > Format Major Gridlines > Line > Cap type
   * - line cap type
   * @default flat
   */
  cap?: ChartLineCap;
  /**
   * Gridline color (hex)
   * @example 'FF3399'
   */
  color?: HexColor;
  /**
   * Gridline size (points)
   */
  size?: number;
  /**
   * Gridline style
   */
  style?: 'solid' | 'dash' | 'dot' | 'none';
}
// TODO: 202008: chart types remain with predicated with "I" in v3.3.0 (ran out of time!)
export interface IChartMulti {
  type: CHART_NAME;
  data: IOptsChartData[];
  options: IChartOptsLib;
}
export interface IChartPropsFillLine {
  /**
   * PowerPoint: Format Chart Area/Plot > Border ["Line"]
   * @example border: {color: 'FF0000', pt: 1} // hex RGB color, 1 pt line
   */
  border?: BorderProps;
  /**
   * PowerPoint: Format Chart Area/Plot Area > Fill
   * @example fill: {color: '696969'} // hex RGB color value
   * @example fill: {color: pptx.SchemeColor.background2} // Theme color value
   * @example fill: {transparency: 50} // 50% transparency
   */
  fill?: ShapeFillProps;
}
export interface IChartAreaProps extends IChartPropsFillLine {
  /**
   * Whether the chart area has rounded corners
   * - only applies when either `fill` or `border` is used
   * @default true
   * @since v3.11
   */
  roundedCorners?: boolean;
}
export interface IChartPropsBase {
  /**
   * Axis position
   */
  axisPos?: 'b' | 'l' | 'r' | 't';
  chartColors?: HexColor[];
  /**
   * opacity (0 - 100)
   * @example 50 // 50% opaque
   */
  chartColorsOpacity?: number;
  dataBorder?: BorderProps;
  displayBlanksAs?: string;
  /**
   * 自定义 ID，供后端实现动画使用
   * - 输出为图表的 `<p:cNvPr title="...">` 属性
   * - NOTE: `<p:cNvPr id>` 必须是数字（ECMA-376 `ST_DrawingElementId`），否则 PowerPoint 会拒绝打开该文件
   * @example 'myChart'
   */
  id?: string;
  invertedColors?: HexColor[];
  lang?: string;
  layout?: PositionProps;
  shadow?: ShadowProps;
  /**
   * @default false
   */
  showLabel?: boolean;
  showLeaderLines?: boolean;
  /**
   * @default false
   */
  showLegend?: boolean;
  /**
   * @default false
   */
  showPercent?: boolean;
  /**
   * @default false
   */
  showSerName?: boolean;
  /**
   * @default false
   */
  showTitle?: boolean;
  /**
   * @default false
   */
  showValue?: boolean;
  /**
   * 3D Perspecitve
   * - range: 0-120
   * @default 30
   */
  v3DPerspective?: number;
  /**
   * Right Angle Axes
   * - Shows chart from first-person perspective
   * - Overrides `v3DPerspective` when true
   * - PowerPoint: Chart Options > 3-D Rotation
   * @default false
   */
  v3DRAngAx?: boolean;
  /**
   * X Rotation
   * - PowerPoint: Chart Options > 3-D Rotation
   * - range: 0-359.9
   * @default 30
   */
  v3DRotX?: number;
  /**
   * Y Rotation
   * - range: 0-359.9
   * @default 30
   */
  v3DRotY?: number;

  /**
   * PowerPoint: Format Chart Area (Fill & Border/Line)
   * @since v3.11
   */
  chartArea?: IChartAreaProps;
  /**
   * PowerPoint: Format Plot Area (Fill & Border/Line)
   * @since v3.11
   */
  plotArea?: IChartPropsFillLine;

  /**
   * @deprecated v3.11.0 - use `plotArea.border`
   */
  border?: BorderProps;
  /**
   * @deprecated v3.11.0 - use `plotArea.fill`
   */
  fill?: HexColor;
}
export interface IChartPropsAxisCat {
  /**
   * Multi-Chart prop: array of cat axes
   */
  catAxes?: IChartPropsAxisCat[];
  catAxisBaseTimeUnit?: string;
  catAxisCrossesAt?: number | 'autoZero';
  catAxisHidden?: boolean;
  catAxisLabelColor?: string;
  catAxisLabelFontBold?: boolean;
  catAxisLabelFontFace?: string;
  catAxisLabelFontItalic?: boolean;
  catAxisLabelFontSize?: number;
  catAxisLabelFrequency?: string;
  catAxisLabelPos?: 'none' | 'low' | 'high' | 'nextTo';
  catAxisLabelRotate?: number;
  catAxisLineColor?: string;
  catAxisLineShow?: boolean;
  catAxisLineSize?: number;
  catAxisLineStyle?: 'solid' | 'dash' | 'dot';
  catAxisMajorTickMark?: ChartAxisTickMark;
  catAxisMajorTimeUnit?: string;
  catAxisMajorUnit?: number;
  catAxisMaxVal?: number;
  catAxisMinorTickMark?: ChartAxisTickMark;
  catAxisMinorTimeUnit?: string;
  catAxisMinorUnit?: number;
  catAxisMinVal?: number;
  /** @since v3.11.0 */
  catAxisMultiLevelLabels?: boolean;
  catAxisOrientation?: 'minMax';
  catAxisTitle?: string;
  catAxisTitleColor?: string;
  catAxisTitleFontFace?: string;
  catAxisTitleFontSize?: number;
  catAxisTitleRotate?: number;
  catGridLine?: OptsChartGridLine;
  catLabelFormatCode?: string;
  /**
   * Whether data should use secondary category axis (instead of primary)
   * @default false
   */
  secondaryCatAxis?: boolean;
  showCatAxisTitle?: boolean;
}
export interface IChartPropsAxisSer {
  serAxisBaseTimeUnit?: string;
  serAxisHidden?: boolean;
  serAxisLabelColor?: string;
  serAxisLabelFontBold?: boolean;
  serAxisLabelFontFace?: string;
  serAxisLabelFontItalic?: boolean;
  serAxisLabelFontSize?: number;
  serAxisLabelFrequency?: string;
  serAxisLabelPos?: 'none' | 'low' | 'high' | 'nextTo';
  serAxisLineColor?: string;
  serAxisLineShow?: boolean;
  serAxisMajorTimeUnit?: string;
  serAxisMajorUnit?: number;
  serAxisMinorTimeUnit?: string;
  serAxisMinorUnit?: number;
  serAxisOrientation?: string;
  serAxisTitle?: string;
  serAxisTitleColor?: string;
  serAxisTitleFontFace?: string;
  serAxisTitleFontSize?: number;
  serAxisTitleRotate?: number;
  serGridLine?: OptsChartGridLine;
  serLabelFormatCode?: string;
  showSerAxisTitle?: boolean;
}
export interface IChartPropsAxisVal {
  /**
   * Whether data should use secondary value axis (instead of primary)
   * @default false
   */
  secondaryValAxis?: boolean;
  showValAxisTitle?: boolean;
  /**
   * Multi-Chart prop: array of val axes
   */
  valAxes?: IChartPropsAxisVal[];
  valAxisCrossesAt?: number | 'autoZero';
  valAxisDisplayUnit?:
    | 'billions'
    | 'hundredMillions'
    | 'hundreds'
    | 'hundredThousands'
    | 'millions'
    | 'tenMillions'
    | 'tenThousands'
    | 'thousands'
    | 'trillions';
  valAxisDisplayUnitLabel?: boolean;
  valAxisHidden?: boolean;
  valAxisLabelColor?: string;
  valAxisLabelFontBold?: boolean;
  valAxisLabelFontFace?: string;
  valAxisLabelFontItalic?: boolean;
  valAxisLabelFontSize?: number;
  valAxisLabelFormatCode?: string;
  valAxisLabelPos?: 'none' | 'low' | 'high' | 'nextTo';
  valAxisLabelRotate?: number;
  valAxisLineColor?: string;
  valAxisLineShow?: boolean;
  valAxisLineSize?: number;
  valAxisLineStyle?: 'solid' | 'dash' | 'dot';
  /**
   * PowerPoint: Format Axis > Axis Options > Logarithmic scale - Base
   * - range: 2-99
   * @since v3.5.0
   */
  valAxisLogScaleBase?: number;
  valAxisMajorTickMark?: ChartAxisTickMark;
  valAxisMajorUnit?: number;
  valAxisMaxVal?: number;
  valAxisMinorTickMark?: ChartAxisTickMark;
  valAxisMinVal?: number;
  valAxisOrientation?: 'minMax';
  valAxisTitle?: string;
  valAxisTitleColor?: string;
  valAxisTitleFontFace?: string;
  valAxisTitleFontSize?: number;
  valAxisTitleRotate?: number;
  valGridLine?: OptsChartGridLine;
  /**
   * Value label format code
   * - this also directs Data Table formatting
   * @since v3.3.0
   * @example '#%' // round percent
   * @example '0.00%' // shows values as '0.00%'
   * @example '$0.00' // shows values as '$0.00'
   */
  valLabelFormatCode?: string;
}
export interface IChartPropsChartBar {
  bar3DShape?: string;
  barDir?: string;
  barGapDepthPct?: number;
  /**
   * MS-PPT > Format chart > Format Data Point > Series Options >  "Gap Width"
   * - width (percent)
   * - range: `0`-`500`
   * @default 150
   */
  barGapWidthPct?: number;
  barGrouping?: string;
  /**
   * MS-PPT > Format chart > Format Data Point > Series Options >  "Series Overlap"
   * - overlap (percent)
   * - range: `-100`-`100`
   * @since v3.9.0
   * @default 0
   */
  barOverlapPct?: number;
}
export interface IChartPropsChartDoughnut {
  dataNoEffects?: boolean;
  holeSize?: number;
}
export interface IChartPropsChartLine {
  /**
   * MS-PPT > Chart format > Format Data Series > Line > Cap type
   * - line cap type
   * @default flat
   */
  lineCap?: ChartLineCap;
  /**
   * MS-PPT > Chart format > Format Data Series > Marker Options > Built-in > Type
   * - line dash type
   * @default solid
   */
  lineDash?:
    | 'dash'
    | 'dashDot'
    | 'lgDash'
    | 'lgDashDot'
    | 'lgDashDotDot'
    | 'solid'
    | 'sysDash'
    | 'sysDot';
  /**
   * MS-PPT > Chart format > Format Data Series > Marker Options > Built-in > Type
   * - marker type
   * @default circle
   */
  lineDataSymbol?: 'circle' | 'dash' | 'diamond' | 'dot' | 'none' | 'square' | 'triangle';
  /**
   * MS-PPT > Chart format > Format Data Series > [Marker Options] > Border > Color
   * - border color
   * @default circle
   */
  lineDataSymbolLineColor?: string;
  /**
   * MS-PPT > Chart format > Format Data Series > [Marker Options] > Border > Width
   * - border width (points)
   * @default 0.75
   */
  lineDataSymbolLineSize?: number;
  /**
   * MS-PPT > Chart format > Format Data Series > Marker Options > Built-in > Size
   * - marker size
   * - range: 2-72
   * @default 6
   */
  lineDataSymbolSize?: number;
  /**
   * MS-PPT > Chart format > Format Data Series > Line > Width
   * - line width (points)
   * - range: 0-1584
   * @default 2
   */
  lineSize?: number;
  /**
   * MS-PPT > Chart format > Format Data Series > Line > Smoothed line
   * - "Smoothed line"
   * @default false
   */
  lineSmooth?: boolean;
}
export interface IChartPropsChartPie {
  dataNoEffects?: boolean;
  /**
   * MS-PPT > Format chart > Format Data Series > Series Options >  "Angle of first slice"
   * - angle (degrees)
   * - range: 0-359
   * @since v3.4.0
   * @default 0
   */
  firstSliceAng?: number;
}
export interface IChartPropsChartRadar {
  /**
   * MS-PPT > Chart Type > Waterfall
   * - radar chart type
   * @default standard
   */
  radarStyle?: 'standard' | 'marker' | 'filled'; // TODO: convert to 'radar'|'markers'|'filled' in 4.0 (verbatim with PPT app UI)
}
export interface IChartPropsDataLabel {
  dataLabelBkgrdColors?: boolean;
  dataLabelColor?: string;
  dataLabelFontBold?: boolean;
  dataLabelFontFace?: string;
  dataLabelFontItalic?: boolean;
  dataLabelFontSize?: number;
  /**
   * Data label format code
   * @example '#%' // round percent
   * @example '0.00%' // shows values as '0.00%'
   * @example '$0.00' // shows values as '$0.00'
   */
  dataLabelFormatCode?: string;
  dataLabelFormatScatter?: 'custom' | 'customXY' | 'XY';
  dataLabelPosition?: 'b' | 'bestFit' | 'ctr' | 'l' | 'r' | 't' | 'inEnd' | 'outEnd';
}
export interface IChartPropsDataTable {
  dataTableFontSize?: number;
  /**
   * Data table format code
   * @since v3.3.0
   * @example '#%' // round percent
   * @example '0.00%' // shows values as '0.00%'
   * @example '$0.00' // shows values as '$0.00'
   */
  dataTableFormatCode?: string;
  /**
   * Whether to show a data table adjacent to the chart
   * @default false
   */
  showDataTable?: boolean;
  showDataTableHorzBorder?: boolean;
  showDataTableKeys?: boolean;
  showDataTableOutline?: boolean;
  showDataTableVertBorder?: boolean;
}
export interface IChartPropsLegend {
  legendColor?: string;
  legendFontFace?: string;
  legendFontSize?: number;
  legendPos?: 'b' | 'l' | 'r' | 't' | 'tr';
}
export interface IChartPropsTitle extends TextBaseProps {
  title?: string;
  titleAlign?: string;
  titleBold?: boolean;
  titleColor?: string;
  titleFontFace?: string;
  titleFontSize?: number;
  titlePos?: { x: number; y: number };
  titleRotate?: number;
}
export interface IChartOpts
  extends
    IChartPropsAxisCat,
    IChartPropsAxisSer,
    IChartPropsAxisVal,
    IChartPropsBase,
    IChartPropsChartBar,
    IChartPropsChartDoughnut,
    IChartPropsChartLine,
    IChartPropsChartPie,
    IChartPropsChartRadar,
    IChartPropsDataLabel,
    IChartPropsDataTable,
    IChartPropsLegend,
    IChartPropsTitle,
    ObjectNameProps,
    OptsChartGridLine,
    PositionProps {
  /**
   * Alt Text value ("How would you describe this object and its contents to someone who is blind?")
   * - PowerPoint: [right-click on a chart] > "Edit Alt Text..."
   */
  altText?: string;
}
export interface IChartOptsLib extends IChartOpts {
  _type?: CHART_NAME | IChartMulti[]; // TODO: v3.4.0 - move to `IChartOpts`, remove `IChartOptsLib`
}
export interface ISlideRelChart extends OptsChartData {
  type: CHART_NAME | IChartMulti[];
  opts: IChartOptsLib;
  data: IOptsChartData[];
  // internal below
  rId: number;
  Target: string;
  globalId: number;
  fileName: string;
}

// Core
// ====
// PRIVATE vvv
export interface ISlideRel {
  type: SLIDE_OBJECT_TYPES;
  Target: string;
  fileName?: string;
  data: any[] | string;
  opts?: IChartOpts;
  path?: string;
  extn?: string;
  globalId?: number;
  rId: number;
}
export interface ISlideRelMedia {
  type: string;
  opts?: MediaProps;
  path?: string;
  extn?: string;
  data?: string | ArrayBuffer;
  /** used to indicate that a media file has already been read/enocded (PERF) */
  isDuplicate?: boolean;
  isSvgPng?: boolean;
  svgSize?: { w: number; h: number };
  rId: number;
  Target: string;
}
export interface ISlideObject {
  _type: SLIDE_OBJECT_TYPES;
  options?: ObjectOptions;
  // text
  text?: TextProps[];
  // table
  arrTabRows?: TableCell[][];
  // chart
  chartRid?: number;
  // image:
  image?: string;
  imageRid?: number;
  hyperlink?: HyperlinkProps;
  // media
  media?: string;
  mtype?: MediaType;
  mediaRid?: number;
  shape?: SHAPE_NAME;
}
// PRIVATE ^^^

export interface WriteBaseProps {
  /**
   * Whether to compress export (can save substantial space, but takes a bit longer to export)
   * @default false
   * @since v3.5.0
   */
  compression?: boolean;
}
export interface WriteProps extends WriteBaseProps {
  /**
   * Output type
   * - values: 'arraybuffer' | 'base64' | 'binarystring' | 'blob' | 'nodebuffer' | 'uint8array' | 'STREAM'
   * @default 'blob'
   */
  outputType?: WRITE_OUTPUT_TYPE;
}
export interface WriteFileProps extends WriteBaseProps {
  /**
   * Export file name
   * @default 'Presentation.pptx'
   */
  fileName?: string;
}
export interface SectionProps {
  _type: 'user' | 'default';
  _slides: PresSlide[];

  /**
   * Section title
   */
  title: string;
  /**
   * Section order - uses to add section at any index
   * - values: 1-n
   */
  order?: number;
}
export interface PresLayout {
  _sizeW?: number;
  _sizeH?: number;

  /**
   * Layout Name
   * @example 'LAYOUT_WIDE'
   */
  name: string;
  width: number;
  height: number;
}
export interface SlideNumberProps extends PositionProps, TextBaseProps {
  /**
   * margin (points)
   */
  margin?: Margin; // TODO: convert to inches in 4.0 (valid values are 0-22)
}
export interface SlideMasterProps {
  /**
   * Unique name for this master
   */
  title: string;
  background?: BackgroundProps;
  margin?: Margin;
  slideNumber?: SlideNumberProps;
  objects?: Array<
    | { chart: IChartOpts }
    | { image: ImageProps }
    | { line: ShapeProps }
    | { rect: ShapeProps }
    | { text: TextProps }
    | {
        placeholder: {
          options: PlaceholderProps;
          /**
           * Text to be shown in placeholder (shown until user focuses textbox or adds text)
           * - Leave blank to have powerpoint show default phrase (ex: "Click to add title")
           */
          text?: string;
        };
      }
  >;

  /**
   * @deprecated v3.3.0 - use `background`
   */
  bkgd?: string | BackgroundProps;
}
export interface ObjectOptions
  extends ImageProps, PositionProps, ShapeProps, TableCellProps, TextPropsOptions {
  _placeholderIdx?: number;
  _placeholderType?: PLACEHOLDER_TYPE;

  cx?: Coord;
  cy?: Coord;
  margin?: Margin;
  colW?: number | number[]; // table
  rowH?: number | number[]; // table
}
export interface SlideBaseProps {
  _bkgdImgRid?: number;
  _margin?: Margin;
  _name?: string;
  _presLayout: PresLayout;
  _rels: ISlideRel[];
  _relsChart: ISlideRelChart[]; // needed as we use args:"PresSlide|SlideLayout" often
  _relsMedia: ISlideRelMedia[]; // needed as we use args:"PresSlide|SlideLayout" often
  _slideNum: number;
  _slideNumberProps?: SlideNumberProps;
  _slideObjects?: ISlideObject[];

  background?: BackgroundProps;
  /**
   * @deprecated v3.3.0 - use `background`
   */
  bkgd?: string | BackgroundProps;
}
export interface SlideLayout extends SlideBaseProps {
  _slide?: {
    _bkgdImgRid?: number;
    back: string;
    color: string;
    hidden?: boolean;
  };
}
export interface PresSlide extends SlideBaseProps {
  _rId: number;
  _slideLayout: SlideLayout;
  _slideId: number;
  /**
   * 动画收集区（Phase 4 / GEN-03）：`addAnimation` 按调用顺序把配置攒在这里，
   * 写盘时由 `makeXmlSlide()` 一次性交给引擎渲染成一棵 `<p:timing>`（D-03 / D-09）。
   *
   * 可选字段：`masterSlide` 等不带动画的构造点没有这个字段（口径 6）。
   */
  _animationEntries?: AnimationEntry[];
  /**
   * 动画警告（Phase 4 / 口径 4）：写盘期的降级提示回填到这里，
   * 用户用 `getAnimationWarnings()` 取。
   */
  _animationWarnings?: string[];
  /**
   * 动画静态校验开关的读取入口（Phase 5 / VLD-01）。
   *
   * 由 `pptxgen` 建页时注入，返回 `pptx.options.validateAnimations`；
   * 读不到时按「默认开启」处理（口径 6）。
   */
  _animationValidationEnabled?: () => boolean;

  addChart: (
    type: CHART_NAME | IChartMulti[],
    data: IOptsChartData[],
    options?: IChartOpts,
  ) => PresSlide;
  /**
   * 给目标对象添加动画效果（Phase 4 / GEN-03）。
   *
   * 调用即校验（效果名 / 参数键与取值 / duration / delay / trigger / easing /
   * fill），目标 ID → spid 的解析推迟到写盘时（D-05）。
   *
   * `type` **不在**校验项之列：它被容忍但不生效，族恒由命中条目的
   * `presetClass` 决定（D-19 路线 A）—— 传错既不抛错也不告警。
   *
   * 可选：`masterSlide` 的构造点（`src/pptxgen.ts`）不带动画入口，
   * 与收集区一样按「可缺席」处理（口径 6）。
   *
   * @param {string} elId 目标对象的自定义 ID
   * @param {AnimationConfig|AnimationConfig[]} config 一条或一组动画配置
   * @returns {PresSlide} 自身（可链式调用）
   */
  addAnimation?: (elId: string, config: AnimationConfig | AnimationConfig[]) => PresSlide;
  addImage: (options: ImageProps) => PresSlide;
  addMedia: (options: MediaProps) => PresSlide;
  addNotes: (notes: string) => PresSlide;
  addShape: (shapeName: SHAPE_NAME, options?: ShapeProps) => PresSlide;
  addTable: (tableRows: TableRow[], options?: TableProps) => PresSlide;
  addText: (text: string | TextProps[], options?: TextPropsOptions) => PresSlide;
  /**
   * 动画静态校验（Phase 5 / VLD-01）：本页的 `<p:timing>` 跑一遍 7 条规则。
   *
   * `Slide` 类实现了该方法；`masterSlide` 这类普通对象字面量
   * 用 `null` 占位（它不参与动画渲染）。
   */
  validateAnimations: () => AnimationValidationReport;

  /**
   * Background color or image (`color` | `path` | `data`)
   * @example { color: 'FF3399' } - hex color
   * @example { color: 'FF3399', transparency:50 } - hex color with 50% transparency
   * @example { path: 'https://onedrives.com/myimg.png` } - retrieve image via URL
   * @example { path: '/home/gitbrent/images/myimg.png` } - retrieve image via local path
   * @example { data: 'image/png;base64,iVtDaDrF[...]=' } - base64 string
   * @since v3.3.0
   */
  background?: BackgroundProps;
  /**
   * Default text color (hex format)
   * @example 'FF3399'
   * @default '000000' (DEF_FONT_COLOR)
   */
  color?: HexColor;
  /**
   * Whether slide is hidden
   * @default false
   */
  hidden?: boolean;
  /**
   * Slide number options
   */
  slideNumber?: SlideNumberProps;
  /**
   * 自定义 ID，供后端实现动画使用
   * - 输出为幻灯片的 `<p:cSld id="...">` 属性
   * @example 'slide1'
   */
  id?: string;
}
export interface AddSlideProps {
  masterName?: string; // TODO: 20200528: rename to "masterTitle" (createMaster uses `title` so lets be consistent)
  sectionTitle?: string;
}
export interface PresentationProps {
  author: string;
  company: string;
  layout: string;
  masterSlide: PresSlide;
  /**
   * Presentation's layout
   * read-only
   */
  presLayout: PresLayout;
  revision: string;
  /**
   * Whether to enable right-to-left mode
   * @default false
   */
  rtlMode: boolean;
  subject: string;
  theme: ThemeProps;
  title: string;
}
/* ------------------------------------------------------------------------- *
 * Animation library (Phase 2) — public type mirror.
 *
 * Field-for-field mirror of the internal types in `src/animations/registry.ts`,
 * which stays the single source of truth. Phase 2 published the internal asset
 * layer only (D-16); Phase 4 unfroze that guard and added the user-facing
 * animation entry point (`addAnimation`, declared on `PresSlide` above).
 *
 * The same seven names are mirrored in `types/index.d.ts`; the dual-write
 * assertion in `tests/animation-templates.test.cjs` fails the regression when
 * one side drifts.
 * ------------------------------------------------------------------------- */

/** Animation direction. */
export type AnimationDirection =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'topLeft'
  | 'topRight'
  | 'bottomLeft'
  | 'bottomRight';

/** Metadata of one placeholderized template. */
export interface AnimationTemplate {
  /**
   * 实例键（`entrance_fade` / `exit_zoom_out_bottom` …），也是注册表的查表键。
   *
   * 三元组（`presetClass` / `presetId` / `presetSubtype`）只是注册表属性：
   * 可查询、可在错误信息里展示，**不能作为入参键**（传三元组会抛错并列出可用名）。
   */
  presetKey: string;
  /** Template family. */
  presetClass: 'entr' | 'emph' | 'exit' | 'path';
  /** PowerPoint presetID. */
  presetId: number;
  /** PowerPoint presetSubtype (literal value, never direction-encoded). */
  presetSubtype: number;
  /** Template body with placeholders (`__ID__` / `__SPID__` / `__DUR__` / ...). */
  xml: string;
  /** 模板来源：语料重建之后只有 corpus 一种。 */
  source: 'sample' | 'derived' | 'handwritten' | 'corpus';
  /** Source presetKey of a derived template. */
  sourcePresetKey?: string;
  /** 语料给出的默认时长（毫秒）—— 整条链的总长（D3-26）。 */
  defaultDuration: number;
  /**
   * 链的时间跨度（毫秒）：参与缩放的各段里 `max(该段 delay + 该段 dur)`。
   *
   * 跨度 ≠ 各段时长之和（`entrance_bounce` 跨度 2000 / 求和 4994）；它是引擎按
   * `duration` 缩放整条链时的除数。与 `defaultDuration` 并存、互不覆盖。
   */
  chainLength: number;
  /**
   * 参与缩放的各段（按文档顺序，含不参与缩放的显隐段）。
   *
   * 这份数据由生成器固化；引擎按它换算每一段的新时长与新起始延时，
   * **不在运行期解析模板 XML**（D3-27）。
   */
  segments: Array<{ dur: number; delay: number; scales: boolean }>;
  /**
   * 命中 hidden 语义那一处（把形状置为 hidden 的 `<p:set>`）的字面延时（毫秒）。
   *
   * 没命中 hidden 语义时缺省 —— 退场模板恒有值，其余模板恒缺省。
   */
  hiddenDelay?: number;
  /** Whether the body carries a formula. */
  hasFormula: boolean;
}

/** One effect-name => template mapping entry. */
export interface EffectMapping {
  /** Effect name (unique). */
  effect: string;
  /** Effect family. */
  type: 'in' | 'out' | 'attention' | 'path';
  /**
   * 命中的实例键数组（语料 1:1 ⇒ 恒为长度 1）。
   *
   * 三元组只是属性不是入参：查表键与入参键都只能是实例键。
   */
  presetKeys: string[];
  /**
   * How the direction is encoded (D-10):
   * `key` folds it into the effect name, `params` writes it into the params
   * variables, `none` means the effect has no direction.
   */
  directionEncoding?: 'key' | 'params' | 'none';
  /** Match quality. */
  match: 'exact' | 'approx' | 'none';
  /** Mapping note: differences against the effect catalog description. */
  note?: string;
  /** Where the effect name comes from (document section). */
  source?: string;
  /** Per-parameter value rules. */
  paramsRules?: Record<string, { min?: number; max?: number; step?: number; unit?: string; default: string }>;
  /** Fallback templates. */
  alternates?: Array<{ presetKey: string; degrade: boolean; note: string }>;
  /** Fill behaviour after the animation ends. */
  defaultFill?: 'hold' | 'remove';
  /** Default duration in milliseconds (D-23): 1000, 700 for `fx*`, 100 for `fxAppear`. */
  defaultDuration?: number;
}

/** Options of `resolveEffect()`. */
export interface ResolveOptions {
  /**
   * 容忍但不生效（D-19 / D-21 路线 A）：族恒由命中条目的 `presetClass` 决定
   * （`entr` → `in`、`emph` → `attention`、`exit` → `out`、`path` → `path`），
   * 本字段不读、不校验、不透传 —— 传跨家族的 `type` 既不抛错也不告警。
   * 字段保留只为让上游载荷（`PPTAnimation.type`）直接赋值不报编译错。
   */
  type?: 'in' | 'out' | 'attention' | 'path';
  /** Expected direction. */
  direction?: AnimationDirection;
  /** Caller-supplied parameters. */
  params?: Record<string, string>;
}

/** Result of `resolveEffect()`. */
export interface ResolveResult {
  /** Hit presetKey list. */
  presetKeys: string[];
  /** Template bodies, one per presetKey. */
  templates: string[];
  /** Validated and escaped parameters (direction variables + caller parameters). */
  params?: Record<string, string>;
  /** Warnings. */
  warnings: string[];
}

/**
 * Animation configuration (Phase 3) — public input type.
 *
 * Field-for-field mirror of `types/index.d.ts`. Consumed by the engine
 * through `slide.genXmlAnimation(elId, config)` (D3-01).
 *
 *   - `effect` / `presetKey` are the two entrances to the same behaviour
 *     (D3-20): exactly one of them has to be given;
 *   - `duration` is mandatory (D3-16) — a missing value is an error, not a default;
 *   - the index signature tolerates the unknown keys real payloads carry
 *     (`id` / `groupId`, ...): the engine reads only the keys it
 *     knows and never fails because of an unknown one.
 */
export interface AnimationConfig {
  /** Effect name (resolved through `resolveEffect`). */
  effect?: string;
  /** Template key (resolved through `getTemplateByPresetKey`); mutually exclusive with `effect`. */
  presetKey?: string;
  /** Duration in milliseconds — mandatory (D3-16); 1…4294967295 (`p:ST_TLTime` upper bound). */
  duration: number;
  /** Delay in milliseconds; defaults to 0; 0…4294967295 (`p:ST_TLTime` upper bound). */
  delay?: number;
  /** Trigger kind; defaults to `click`. */
  trigger?: 'click' | 'meantime' | 'auto';
  /**
   * 容忍但不生效（D-19 / D-21 路线 A）：族恒等于模板 `presetClass` 的换算结果
   * （`entr` → `in`、`emph` → `attention`、`exit` → `out`、`path` → `path`）；
   * 传跨家族的 `type` 不抛错、不告警、不影响渲染。
   * 保留是为了让上游载荷直接赋值不报编译错；索引签名同样容忍它。
   */
  type?: 'in' | 'out' | 'attention' | 'path';
  /**
   * 缓动（D3-37）：只接受数值型 accel / decel（千分比 0–100000，落在 `<p:cTn>` 的
   * 同名数值属性上）。不给时不改模板自带的 accel / decel。
   */
  easing?: { accel?: number; decel?: number };
  /** Fill behaviour（D3-36）：默认保留模板自带的 hold，显式给出时按 config。 */
  fill?: 'hold' | 'remove';
  /**
   * 模板参数（D3-38）：面已永久关闭 —— 任何键都会在渲染前抛错并点名，
   * 参数已折进实例键名（如 `entrance_fade_from_bottom`）。空对象视同未给。
   */
  params?: Record<string, string>;
  /**
   * @deprecated 方向面已退役（D3-38）：方向折进了实例键名
   * （`entrance_fade_from_bottom` / `exit_zoom_out_right`）。
   * 运行时**恒抛错**，但**不带 `error.code`**：`slide.addAnimation()` 走
   * `validateAnimationConfig()` 的 `engineError()`，只拼文案，不要按
   * `error.code === 'E-ANIM-104'` 分支。`E-ANIM-104`（`DIRECTION_REJECTED`）
   * 只在直接调用注册表的 `resolveEffect()` 时出现。
   * 绝不静默忽略、绝不让它落到 XML 上；要换方向请直接换带方向的键名。
   */
  direction?: AnimationDirection;
  /** 播放总次数（含首次；落成 `repeatCount`）。≥1 的整数。 */
  repeatCount?: number;
  /** 是否自动反向播放（落成 `autoRev`）。 */
  autoReverse?: boolean;
  /** 加速占比（落成 `accel`）：true → 50%，0–1 数值 → 百分比。 */
  accelerate?: boolean | number;
  /** 减速占比（落成 `decel`）：true → 50%，0–1 数值 → 百分比。 */
  decelerate?: boolean | number;
  /** 扩展参数容器（顶层优先，其次 `extensions.*`）；未识别的键被忽略。 */
  extensions?: Record<string, unknown>;
  /** Tolerates the unknown keys a real payload carries (`id` / `groupId`, ...). */
  [key: string]: unknown;
}

/**
 * 整页动画条目（Phase 4）—— 公开输入类型。
 *
 * 这个接口在 `src/core-interfaces.ts` 与 `types/index.d.ts` 两处各有一份，
 * 内容**逐字一致**（D-16）：两份说的是同一个定义。
 *
 * 它说明动画挂在哪个元素上：`elId` 是目标对象的自定义 ID
 * （D-02：每条 config 都可以带自己的 `elId`），`config` 是一条动画配置。
 */
export interface AnimationEntry {
  /** 目标对象的自定义 ID（D-02：每条 config 都可以带自己的 `elId`）。 */
  elId: string;
  /** 挂在该对象上的一条动画配置。 */
  config: AnimationConfig;
}

/* ------------------------------------------------------------------------- *
 * Animation static validation (Phase 5 / VLD-01) — public type mirror.
 *
 * Field-for-field mirror of the internal types in `src/animations/validate.ts`,
 * which stays the single source of truth. The same names are mirrored in
 * `types/index.d.ts`; the dual-write assertion in
 * `tests/animation-templates.test.cjs` fails the regression when one side drifts.
 * ------------------------------------------------------------------------- */

/** 一条规则违规（动画静态校验）。 */
export interface AnimationValidationViolation {
  /** 违规描述。 */
  message: string;
  /** 修复建议。 */
  fixHint: string;
}

/** 一条规则的校验结果。 */
export interface AnimationValidationRuleResult {
  /** 规则号（如 `R1`）。 */
  rule: string;
  /** 规则标题。 */
  title: string;
  /** 规则状态：`pass` 通过 / `fail` 不通过 / `na` 本页无适用数据。 */
  status: 'pass' | 'fail' | 'na';
  /** 违规明细（`status === 'fail'` 时非空）。 */
  violations: AnimationValidationViolation[];
  /**
   * 「不适用」的理由文本（只在 `status === 'na'` 时给出）。
   *
   * 规则只有 pass / fail 两档、没有 warn —— 「没有适用数据」只能落在 na 上。
   * 这个字段说清**为什么**不适用（例如 R2：`<p:bldLst>` 缺省即不输出），
   * 免得报告里一条 na 看起来像被跳过的检查。
   */
  note?: string;
}

/** 本页一个动画效果的校验摘要。 */
export interface AnimationValidationEffect {
  /** 效果序号（从 0 开始）。 */
  index: number;
  /** PowerPoint presetID。 */
  presetID: string;
  /** 模板家族（`entr` / `emph` / `exit` / `path`）。 */
  presetClass: string;
  /** 触发方式；节点上没有触发属性时为 `null`。 */
  trigger: 'click' | 'meantime' | 'auto' | null;
  /** 期望时长（毫秒）；读不到时为 `null`。 */
  expectedDuration: number | null;
  /** 目标元素的 `spid`；读不到时为 `null`。 */
  targetSpid: string | null;
}

/** 单页的动画静态校验报告。 */
export interface AnimationValidationReport {
  /** 是否全部通过（没有任何规则判 fail）。
   *
   * 与 `skipped` **相互独立**：`skipped` 表示「这一页没有可校验的数据」
   * （既没有 <p:timing>，也没有配置任何效果），`ok` 只回答「有没有规则判 fail」。
   */
  ok: boolean;
  /** 页码；读不到时为 `null`。 */
  pageNumber: number | null;
  /** 是否跳过（没有可校验的数据）。 */
  skipped: boolean;
  /** 跳过原因；未跳过时为 `null`。 */
  skipReason: string | null;
  /** 逐条规则的结果。 */
  rules: AnimationValidationRuleResult[];
  /** 本页的效果摘要。 */
  effects: AnimationValidationEffect[];
  /** 渲染 / 配置侧的错误（**不抛错**，落在这里）。
   *
   * 校验本身只回答「页面渲染出来的时序合不合规」；渲染根本没跑起来时
   * （例如动画目标 ID 在页面上找不到），原因记在这里，`ok` 恒为 `false`。
   */
  errors: AnimationValidationViolation[];
}

/** 演示文稿级选项（Phase 5 / VLD-01）。 */
export interface PresentationOptions {
  /**
   * 是否开启动画静态校验（写盘闸门）。
   * @default true
   */
  validateAnimations: boolean;
}

/** 演示文稿级的动画静态校验报告。 */
export interface PresentationAnimationValidationReport {
  /** 是否全部通过。 */
  ok: boolean;
  /**
   * 是否整份文稿都没执行校验（每一页都跳过）。
   *
   * 与页级同名同义：`true` = 校验没跑，`false` = 至少有一页真跑过规则。
   * 闸门关闭（`pptx.options.validateAnimations = false`）时恒为 `true`。
   */
  skipped: boolean;
  /** 跳过原因；未跳过时为 `null`。 */
  skipReason: string | null;
  /** 逐页报告。 */
  pages: Array<{ pageNumber: number; report: AnimationValidationReport }>;
  /** 有失败的规则号（去重）。 */
  failedRules: string[];
  /** 逐页报告里的渲染 / 配置错误（原样汇总，顺序与 `pages` 一致）。 */
  errors: AnimationValidationViolation[];
  /** 一句话结论。 */
  summary: string;
}

// PRIVATE interface
export interface IPresentationProps extends PresentationProps {
  /** 演示文稿级选项（Phase 5 / VLD-01）。 */
  options: PresentationOptions;
  sections: SectionProps[];
  slideLayouts: SlideLayout[];
  slides: PresSlide[];
}
