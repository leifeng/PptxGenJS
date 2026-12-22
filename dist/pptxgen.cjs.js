/* PptxGenJS 3.13.3 @ 2026-12-14T01:42:07.169Z */
'use strict';

var JSZip = require('jszip');

function _interopDefaultLegacy (e) { return e && typeof e === 'object' && 'default' in e ? e : { 'default': e }; }

var JSZip__default = /*#__PURE__*/_interopDefaultLegacy(JSZip);

/**
 * PptxGenJS Enums
 * NOTE: `enum` wont work for objects, so use `Object.freeze`
 */
// CONST
const EMU = 914400; // One (1) inch (OfficeXML measures in EMU (English Metric Units))
const ONEPT = 12700; // One (1) point (pt)
const CRLF = '\r\n'; // AKA: Chr(13) & Chr(10)
const LAYOUT_IDX_SERIES_BASE = 2147483649;
const REGEX_HEX_COLOR = /^[0-9a-fA-F]{6}$/;
const LINEH_MODIFIER = 1.67; // AKA: Golden Ratio Typography
const DEF_BULLET_MARGIN = 27;
const DEF_CELL_BORDER = { type: 'solid', color: '666666', pt: 1 };
const DEF_CELL_MARGIN_IN = [0.05, 0.1, 0.05, 0.1]; // "Normal" margins in PPT-2021 ("Narrow" is `0.05` for all 4)
const DEF_CHART_BORDER = { type: 'solid', color: '363636', pt: 1 };
const DEF_CHART_GRIDLINE = {
    color: '888888',
    style: 'solid',
    size: 1,
    cap: 'flat',
};
const DEF_FONT_COLOR = '000000';
const DEF_FONT_SIZE = 12;
const DEF_FONT_TITLE_SIZE = 18;
const DEF_PRES_LAYOUT = 'LAYOUT_16x9';
const DEF_PRES_LAYOUT_NAME = 'DEFAULT';
const DEF_SHAPE_LINE_COLOR = '333333';
const DEF_SHAPE_SHADOW = {
    type: 'outer',
    blur: 3,
    offset: 23000 / 12700,
    angle: 90,
    color: '000000',
    opacity: 0.35,
    rotateWithShape: true,
};
const DEF_SLIDE_MARGIN_IN = [0.5, 0.5, 0.5, 0.5]; // TRBL-style
const DEF_TEXT_SHADOW = {
    type: 'outer',
    blur: 8,
    offset: 4,
    angle: 270,
    color: '000000',
    opacity: 0.75,
};
const DEF_TEXT_GLOW = { size: 8, color: 'FFFFFF', opacity: 0.75 };
const AXIS_ID_VALUE_PRIMARY = '2094734552';
const AXIS_ID_VALUE_SECONDARY = '2094734553';
const AXIS_ID_CATEGORY_PRIMARY = '2094734554';
const AXIS_ID_CATEGORY_SECONDARY = '2094734555';
const AXIS_ID_SERIES_PRIMARY = '2094734556';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const BARCHART_COLORS = [
    'C0504D',
    '4F81BD',
    '9BBB59',
    '8064A2',
    '4BACC6',
    'F79646',
    '628FC6',
    'C86360',
    'C0504D',
    '4F81BD',
    '9BBB59',
    '8064A2',
    '4BACC6',
    'F79646',
    '628FC6',
    'C86360',
];
const PIECHART_COLORS = [
    '5DA5DA',
    'FAA43A',
    '60BD68',
    'F17CB0',
    'B2912F',
    'B276B2',
    'DECF3F',
    'F15854',
    'A7A7A7',
    '5DA5DA',
    'FAA43A',
    '60BD68',
    'F17CB0',
    'B2912F',
    'B276B2',
    'DECF3F',
    'F15854',
    'A7A7A7',
];
var TEXT_HALIGN;
(function (TEXT_HALIGN) {
    TEXT_HALIGN["left"] = "left";
    TEXT_HALIGN["center"] = "center";
    TEXT_HALIGN["right"] = "right";
    TEXT_HALIGN["justify"] = "justify";
})(TEXT_HALIGN || (TEXT_HALIGN = {}));
var TEXT_VALIGN;
(function (TEXT_VALIGN) {
    TEXT_VALIGN["b"] = "b";
    TEXT_VALIGN["ctr"] = "ctr";
    TEXT_VALIGN["t"] = "t";
})(TEXT_VALIGN || (TEXT_VALIGN = {}));
const SLDNUMFLDID = '{F7021451-1387-4CA6-816F-3879F97B5CBC}';
// ENUM
// TODO: 3.5 or v4.0: rationalize ts-def exported enum names/case!
// NOTE: First tsdef enum named correctly (shapes -> 'Shape', colors -> 'Color'), etc.
var OutputType;
(function (OutputType) {
    OutputType["arraybuffer"] = "arraybuffer";
    OutputType["base64"] = "base64";
    OutputType["binarystring"] = "binarystring";
    OutputType["blob"] = "blob";
    OutputType["nodebuffer"] = "nodebuffer";
    OutputType["uint8array"] = "uint8array";
})(OutputType || (OutputType = {}));
var ChartType;
(function (ChartType) {
    ChartType["area"] = "area";
    ChartType["bar"] = "bar";
    ChartType["bar3d"] = "bar3D";
    ChartType["bubble"] = "bubble";
    ChartType["bubble3d"] = "bubble3D";
    ChartType["doughnut"] = "doughnut";
    ChartType["line"] = "line";
    ChartType["pie"] = "pie";
    ChartType["radar"] = "radar";
    ChartType["scatter"] = "scatter";
})(ChartType || (ChartType = {}));
var ShapeType;
(function (ShapeType) {
    ShapeType["accentBorderCallout1"] = "accentBorderCallout1";
    ShapeType["accentBorderCallout2"] = "accentBorderCallout2";
    ShapeType["accentBorderCallout3"] = "accentBorderCallout3";
    ShapeType["accentCallout1"] = "accentCallout1";
    ShapeType["accentCallout2"] = "accentCallout2";
    ShapeType["accentCallout3"] = "accentCallout3";
    ShapeType["actionButtonBackPrevious"] = "actionButtonBackPrevious";
    ShapeType["actionButtonBeginning"] = "actionButtonBeginning";
    ShapeType["actionButtonBlank"] = "actionButtonBlank";
    ShapeType["actionButtonDocument"] = "actionButtonDocument";
    ShapeType["actionButtonEnd"] = "actionButtonEnd";
    ShapeType["actionButtonForwardNext"] = "actionButtonForwardNext";
    ShapeType["actionButtonHelp"] = "actionButtonHelp";
    ShapeType["actionButtonHome"] = "actionButtonHome";
    ShapeType["actionButtonInformation"] = "actionButtonInformation";
    ShapeType["actionButtonMovie"] = "actionButtonMovie";
    ShapeType["actionButtonReturn"] = "actionButtonReturn";
    ShapeType["actionButtonSound"] = "actionButtonSound";
    ShapeType["arc"] = "arc";
    ShapeType["bentArrow"] = "bentArrow";
    ShapeType["bentUpArrow"] = "bentUpArrow";
    ShapeType["bevel"] = "bevel";
    ShapeType["blockArc"] = "blockArc";
    ShapeType["borderCallout1"] = "borderCallout1";
    ShapeType["borderCallout2"] = "borderCallout2";
    ShapeType["borderCallout3"] = "borderCallout3";
    ShapeType["bracePair"] = "bracePair";
    ShapeType["bracketPair"] = "bracketPair";
    ShapeType["callout1"] = "callout1";
    ShapeType["callout2"] = "callout2";
    ShapeType["callout3"] = "callout3";
    ShapeType["can"] = "can";
    ShapeType["chartPlus"] = "chartPlus";
    ShapeType["chartStar"] = "chartStar";
    ShapeType["chartX"] = "chartX";
    ShapeType["chevron"] = "chevron";
    ShapeType["chord"] = "chord";
    ShapeType["circularArrow"] = "circularArrow";
    ShapeType["cloud"] = "cloud";
    ShapeType["cloudCallout"] = "cloudCallout";
    ShapeType["corner"] = "corner";
    ShapeType["cornerTabs"] = "cornerTabs";
    ShapeType["cube"] = "cube";
    ShapeType["curvedDownArrow"] = "curvedDownArrow";
    ShapeType["curvedLeftArrow"] = "curvedLeftArrow";
    ShapeType["curvedRightArrow"] = "curvedRightArrow";
    ShapeType["curvedUpArrow"] = "curvedUpArrow";
    ShapeType["custGeom"] = "custGeom";
    ShapeType["decagon"] = "decagon";
    ShapeType["diagStripe"] = "diagStripe";
    ShapeType["diamond"] = "diamond";
    ShapeType["dodecagon"] = "dodecagon";
    ShapeType["donut"] = "donut";
    ShapeType["doubleWave"] = "doubleWave";
    ShapeType["downArrow"] = "downArrow";
    ShapeType["downArrowCallout"] = "downArrowCallout";
    ShapeType["ellipse"] = "ellipse";
    ShapeType["ellipseRibbon"] = "ellipseRibbon";
    ShapeType["ellipseRibbon2"] = "ellipseRibbon2";
    ShapeType["flowChartAlternateProcess"] = "flowChartAlternateProcess";
    ShapeType["flowChartCollate"] = "flowChartCollate";
    ShapeType["flowChartConnector"] = "flowChartConnector";
    ShapeType["flowChartDecision"] = "flowChartDecision";
    ShapeType["flowChartDelay"] = "flowChartDelay";
    ShapeType["flowChartDisplay"] = "flowChartDisplay";
    ShapeType["flowChartDocument"] = "flowChartDocument";
    ShapeType["flowChartExtract"] = "flowChartExtract";
    ShapeType["flowChartInputOutput"] = "flowChartInputOutput";
    ShapeType["flowChartInternalStorage"] = "flowChartInternalStorage";
    ShapeType["flowChartMagneticDisk"] = "flowChartMagneticDisk";
    ShapeType["flowChartMagneticDrum"] = "flowChartMagneticDrum";
    ShapeType["flowChartMagneticTape"] = "flowChartMagneticTape";
    ShapeType["flowChartManualInput"] = "flowChartManualInput";
    ShapeType["flowChartManualOperation"] = "flowChartManualOperation";
    ShapeType["flowChartMerge"] = "flowChartMerge";
    ShapeType["flowChartMultidocument"] = "flowChartMultidocument";
    ShapeType["flowChartOfflineStorage"] = "flowChartOfflineStorage";
    ShapeType["flowChartOffpageConnector"] = "flowChartOffpageConnector";
    ShapeType["flowChartOnlineStorage"] = "flowChartOnlineStorage";
    ShapeType["flowChartOr"] = "flowChartOr";
    ShapeType["flowChartPredefinedProcess"] = "flowChartPredefinedProcess";
    ShapeType["flowChartPreparation"] = "flowChartPreparation";
    ShapeType["flowChartProcess"] = "flowChartProcess";
    ShapeType["flowChartPunchedCard"] = "flowChartPunchedCard";
    ShapeType["flowChartPunchedTape"] = "flowChartPunchedTape";
    ShapeType["flowChartSort"] = "flowChartSort";
    ShapeType["flowChartSummingJunction"] = "flowChartSummingJunction";
    ShapeType["flowChartTerminator"] = "flowChartTerminator";
    ShapeType["folderCorner"] = "folderCorner";
    ShapeType["frame"] = "frame";
    ShapeType["funnel"] = "funnel";
    ShapeType["gear6"] = "gear6";
    ShapeType["gear9"] = "gear9";
    ShapeType["halfFrame"] = "halfFrame";
    ShapeType["heart"] = "heart";
    ShapeType["heptagon"] = "heptagon";
    ShapeType["hexagon"] = "hexagon";
    ShapeType["homePlate"] = "homePlate";
    ShapeType["horizontalScroll"] = "horizontalScroll";
    ShapeType["irregularSeal1"] = "irregularSeal1";
    ShapeType["irregularSeal2"] = "irregularSeal2";
    ShapeType["leftArrow"] = "leftArrow";
    ShapeType["leftArrowCallout"] = "leftArrowCallout";
    ShapeType["leftBrace"] = "leftBrace";
    ShapeType["leftBracket"] = "leftBracket";
    ShapeType["leftCircularArrow"] = "leftCircularArrow";
    ShapeType["leftRightArrow"] = "leftRightArrow";
    ShapeType["leftRightArrowCallout"] = "leftRightArrowCallout";
    ShapeType["leftRightCircularArrow"] = "leftRightCircularArrow";
    ShapeType["leftRightRibbon"] = "leftRightRibbon";
    ShapeType["leftRightUpArrow"] = "leftRightUpArrow";
    ShapeType["leftUpArrow"] = "leftUpArrow";
    ShapeType["lightningBolt"] = "lightningBolt";
    ShapeType["line"] = "line";
    ShapeType["lineInv"] = "lineInv";
    ShapeType["mathDivide"] = "mathDivide";
    ShapeType["mathEqual"] = "mathEqual";
    ShapeType["mathMinus"] = "mathMinus";
    ShapeType["mathMultiply"] = "mathMultiply";
    ShapeType["mathNotEqual"] = "mathNotEqual";
    ShapeType["mathPlus"] = "mathPlus";
    ShapeType["moon"] = "moon";
    ShapeType["noSmoking"] = "noSmoking";
    ShapeType["nonIsoscelesTrapezoid"] = "nonIsoscelesTrapezoid";
    ShapeType["notchedRightArrow"] = "notchedRightArrow";
    ShapeType["octagon"] = "octagon";
    ShapeType["parallelogram"] = "parallelogram";
    ShapeType["pentagon"] = "pentagon";
    ShapeType["pie"] = "pie";
    ShapeType["pieWedge"] = "pieWedge";
    ShapeType["plaque"] = "plaque";
    ShapeType["plaqueTabs"] = "plaqueTabs";
    ShapeType["plus"] = "plus";
    ShapeType["quadArrow"] = "quadArrow";
    ShapeType["quadArrowCallout"] = "quadArrowCallout";
    ShapeType["rect"] = "rect";
    ShapeType["ribbon"] = "ribbon";
    ShapeType["ribbon2"] = "ribbon2";
    ShapeType["rightArrow"] = "rightArrow";
    ShapeType["rightArrowCallout"] = "rightArrowCallout";
    ShapeType["rightBrace"] = "rightBrace";
    ShapeType["rightBracket"] = "rightBracket";
    ShapeType["round1Rect"] = "round1Rect";
    ShapeType["round2DiagRect"] = "round2DiagRect";
    ShapeType["round2SameRect"] = "round2SameRect";
    ShapeType["roundRect"] = "roundRect";
    ShapeType["rtTriangle"] = "rtTriangle";
    ShapeType["smileyFace"] = "smileyFace";
    ShapeType["snip1Rect"] = "snip1Rect";
    ShapeType["snip2DiagRect"] = "snip2DiagRect";
    ShapeType["snip2SameRect"] = "snip2SameRect";
    ShapeType["snipRoundRect"] = "snipRoundRect";
    ShapeType["squareTabs"] = "squareTabs";
    ShapeType["star10"] = "star10";
    ShapeType["star12"] = "star12";
    ShapeType["star16"] = "star16";
    ShapeType["star24"] = "star24";
    ShapeType["star32"] = "star32";
    ShapeType["star4"] = "star4";
    ShapeType["star5"] = "star5";
    ShapeType["star6"] = "star6";
    ShapeType["star7"] = "star7";
    ShapeType["star8"] = "star8";
    ShapeType["stripedRightArrow"] = "stripedRightArrow";
    ShapeType["sun"] = "sun";
    ShapeType["swooshArrow"] = "swooshArrow";
    ShapeType["teardrop"] = "teardrop";
    ShapeType["trapezoid"] = "trapezoid";
    ShapeType["triangle"] = "triangle";
    ShapeType["upArrow"] = "upArrow";
    ShapeType["upArrowCallout"] = "upArrowCallout";
    ShapeType["upDownArrow"] = "upDownArrow";
    ShapeType["upDownArrowCallout"] = "upDownArrowCallout";
    ShapeType["uturnArrow"] = "uturnArrow";
    ShapeType["verticalScroll"] = "verticalScroll";
    ShapeType["wave"] = "wave";
    ShapeType["wedgeEllipseCallout"] = "wedgeEllipseCallout";
    ShapeType["wedgeRectCallout"] = "wedgeRectCallout";
    ShapeType["wedgeRoundRectCallout"] = "wedgeRoundRectCallout";
})(ShapeType || (ShapeType = {}));
/**
 * TODO: FUTURE: v4.0: rename to `ThemeColor`
 */
var SchemeColor;
(function (SchemeColor) {
    SchemeColor["text1"] = "tx1";
    SchemeColor["text2"] = "tx2";
    SchemeColor["background1"] = "bg1";
    SchemeColor["background2"] = "bg2";
    SchemeColor["accent1"] = "accent1";
    SchemeColor["accent2"] = "accent2";
    SchemeColor["accent3"] = "accent3";
    SchemeColor["accent4"] = "accent4";
    SchemeColor["accent5"] = "accent5";
    SchemeColor["accent6"] = "accent6";
})(SchemeColor || (SchemeColor = {}));
var AlignH;
(function (AlignH) {
    AlignH["left"] = "left";
    AlignH["center"] = "center";
    AlignH["right"] = "right";
    AlignH["justify"] = "justify";
})(AlignH || (AlignH = {}));
var AlignV;
(function (AlignV) {
    AlignV["top"] = "top";
    AlignV["middle"] = "middle";
    AlignV["bottom"] = "bottom";
})(AlignV || (AlignV = {}));
var SHAPE_TYPE;
(function (SHAPE_TYPE) {
    SHAPE_TYPE["ACTION_BUTTON_BACK_OR_PREVIOUS"] = "actionButtonBackPrevious";
    SHAPE_TYPE["ACTION_BUTTON_BEGINNING"] = "actionButtonBeginning";
    SHAPE_TYPE["ACTION_BUTTON_CUSTOM"] = "actionButtonBlank";
    SHAPE_TYPE["ACTION_BUTTON_DOCUMENT"] = "actionButtonDocument";
    SHAPE_TYPE["ACTION_BUTTON_END"] = "actionButtonEnd";
    SHAPE_TYPE["ACTION_BUTTON_FORWARD_OR_NEXT"] = "actionButtonForwardNext";
    SHAPE_TYPE["ACTION_BUTTON_HELP"] = "actionButtonHelp";
    SHAPE_TYPE["ACTION_BUTTON_HOME"] = "actionButtonHome";
    SHAPE_TYPE["ACTION_BUTTON_INFORMATION"] = "actionButtonInformation";
    SHAPE_TYPE["ACTION_BUTTON_MOVIE"] = "actionButtonMovie";
    SHAPE_TYPE["ACTION_BUTTON_RETURN"] = "actionButtonReturn";
    SHAPE_TYPE["ACTION_BUTTON_SOUND"] = "actionButtonSound";
    SHAPE_TYPE["ARC"] = "arc";
    SHAPE_TYPE["BALLOON"] = "wedgeRoundRectCallout";
    SHAPE_TYPE["BENT_ARROW"] = "bentArrow";
    SHAPE_TYPE["BENT_UP_ARROW"] = "bentUpArrow";
    SHAPE_TYPE["BEVEL"] = "bevel";
    SHAPE_TYPE["BLOCK_ARC"] = "blockArc";
    SHAPE_TYPE["CAN"] = "can";
    SHAPE_TYPE["CHART_PLUS"] = "chartPlus";
    SHAPE_TYPE["CHART_STAR"] = "chartStar";
    SHAPE_TYPE["CHART_X"] = "chartX";
    SHAPE_TYPE["CHEVRON"] = "chevron";
    SHAPE_TYPE["CHORD"] = "chord";
    SHAPE_TYPE["CIRCULAR_ARROW"] = "circularArrow";
    SHAPE_TYPE["CLOUD"] = "cloud";
    SHAPE_TYPE["CLOUD_CALLOUT"] = "cloudCallout";
    SHAPE_TYPE["CORNER"] = "corner";
    SHAPE_TYPE["CORNER_TABS"] = "cornerTabs";
    SHAPE_TYPE["CROSS"] = "plus";
    SHAPE_TYPE["CUBE"] = "cube";
    SHAPE_TYPE["CURVED_DOWN_ARROW"] = "curvedDownArrow";
    SHAPE_TYPE["CURVED_DOWN_RIBBON"] = "ellipseRibbon";
    SHAPE_TYPE["CURVED_LEFT_ARROW"] = "curvedLeftArrow";
    SHAPE_TYPE["CURVED_RIGHT_ARROW"] = "curvedRightArrow";
    SHAPE_TYPE["CURVED_UP_ARROW"] = "curvedUpArrow";
    SHAPE_TYPE["CURVED_UP_RIBBON"] = "ellipseRibbon2";
    SHAPE_TYPE["CUSTOM_GEOMETRY"] = "custGeom";
    SHAPE_TYPE["DECAGON"] = "decagon";
    SHAPE_TYPE["DIAGONAL_STRIPE"] = "diagStripe";
    SHAPE_TYPE["DIAMOND"] = "diamond";
    SHAPE_TYPE["DODECAGON"] = "dodecagon";
    SHAPE_TYPE["DONUT"] = "donut";
    SHAPE_TYPE["DOUBLE_BRACE"] = "bracePair";
    SHAPE_TYPE["DOUBLE_BRACKET"] = "bracketPair";
    SHAPE_TYPE["DOUBLE_WAVE"] = "doubleWave";
    SHAPE_TYPE["DOWN_ARROW"] = "downArrow";
    SHAPE_TYPE["DOWN_ARROW_CALLOUT"] = "downArrowCallout";
    SHAPE_TYPE["DOWN_RIBBON"] = "ribbon";
    SHAPE_TYPE["EXPLOSION1"] = "irregularSeal1";
    SHAPE_TYPE["EXPLOSION2"] = "irregularSeal2";
    SHAPE_TYPE["FLOWCHART_ALTERNATE_PROCESS"] = "flowChartAlternateProcess";
    SHAPE_TYPE["FLOWCHART_CARD"] = "flowChartPunchedCard";
    SHAPE_TYPE["FLOWCHART_COLLATE"] = "flowChartCollate";
    SHAPE_TYPE["FLOWCHART_CONNECTOR"] = "flowChartConnector";
    SHAPE_TYPE["FLOWCHART_DATA"] = "flowChartInputOutput";
    SHAPE_TYPE["FLOWCHART_DECISION"] = "flowChartDecision";
    SHAPE_TYPE["FLOWCHART_DELAY"] = "flowChartDelay";
    SHAPE_TYPE["FLOWCHART_DIRECT_ACCESS_STORAGE"] = "flowChartMagneticDrum";
    SHAPE_TYPE["FLOWCHART_DISPLAY"] = "flowChartDisplay";
    SHAPE_TYPE["FLOWCHART_DOCUMENT"] = "flowChartDocument";
    SHAPE_TYPE["FLOWCHART_EXTRACT"] = "flowChartExtract";
    SHAPE_TYPE["FLOWCHART_INTERNAL_STORAGE"] = "flowChartInternalStorage";
    SHAPE_TYPE["FLOWCHART_MAGNETIC_DISK"] = "flowChartMagneticDisk";
    SHAPE_TYPE["FLOWCHART_MANUAL_INPUT"] = "flowChartManualInput";
    SHAPE_TYPE["FLOWCHART_MANUAL_OPERATION"] = "flowChartManualOperation";
    SHAPE_TYPE["FLOWCHART_MERGE"] = "flowChartMerge";
    SHAPE_TYPE["FLOWCHART_MULTIDOCUMENT"] = "flowChartMultidocument";
    SHAPE_TYPE["FLOWCHART_OFFLINE_STORAGE"] = "flowChartOfflineStorage";
    SHAPE_TYPE["FLOWCHART_OFFPAGE_CONNECTOR"] = "flowChartOffpageConnector";
    SHAPE_TYPE["FLOWCHART_OR"] = "flowChartOr";
    SHAPE_TYPE["FLOWCHART_PREDEFINED_PROCESS"] = "flowChartPredefinedProcess";
    SHAPE_TYPE["FLOWCHART_PREPARATION"] = "flowChartPreparation";
    SHAPE_TYPE["FLOWCHART_PROCESS"] = "flowChartProcess";
    SHAPE_TYPE["FLOWCHART_PUNCHED_TAPE"] = "flowChartPunchedTape";
    SHAPE_TYPE["FLOWCHART_SEQUENTIAL_ACCESS_STORAGE"] = "flowChartMagneticTape";
    SHAPE_TYPE["FLOWCHART_SORT"] = "flowChartSort";
    SHAPE_TYPE["FLOWCHART_STORED_DATA"] = "flowChartOnlineStorage";
    SHAPE_TYPE["FLOWCHART_SUMMING_JUNCTION"] = "flowChartSummingJunction";
    SHAPE_TYPE["FLOWCHART_TERMINATOR"] = "flowChartTerminator";
    SHAPE_TYPE["FOLDED_CORNER"] = "folderCorner";
    SHAPE_TYPE["FRAME"] = "frame";
    SHAPE_TYPE["FUNNEL"] = "funnel";
    SHAPE_TYPE["GEAR_6"] = "gear6";
    SHAPE_TYPE["GEAR_9"] = "gear9";
    SHAPE_TYPE["HALF_FRAME"] = "halfFrame";
    SHAPE_TYPE["HEART"] = "heart";
    SHAPE_TYPE["HEPTAGON"] = "heptagon";
    SHAPE_TYPE["HEXAGON"] = "hexagon";
    SHAPE_TYPE["HORIZONTAL_SCROLL"] = "horizontalScroll";
    SHAPE_TYPE["ISOSCELES_TRIANGLE"] = "triangle";
    SHAPE_TYPE["LEFT_ARROW"] = "leftArrow";
    SHAPE_TYPE["LEFT_ARROW_CALLOUT"] = "leftArrowCallout";
    SHAPE_TYPE["LEFT_BRACE"] = "leftBrace";
    SHAPE_TYPE["LEFT_BRACKET"] = "leftBracket";
    SHAPE_TYPE["LEFT_CIRCULAR_ARROW"] = "leftCircularArrow";
    SHAPE_TYPE["LEFT_RIGHT_ARROW"] = "leftRightArrow";
    SHAPE_TYPE["LEFT_RIGHT_ARROW_CALLOUT"] = "leftRightArrowCallout";
    SHAPE_TYPE["LEFT_RIGHT_CIRCULAR_ARROW"] = "leftRightCircularArrow";
    SHAPE_TYPE["LEFT_RIGHT_RIBBON"] = "leftRightRibbon";
    SHAPE_TYPE["LEFT_RIGHT_UP_ARROW"] = "leftRightUpArrow";
    SHAPE_TYPE["LEFT_UP_ARROW"] = "leftUpArrow";
    SHAPE_TYPE["LIGHTNING_BOLT"] = "lightningBolt";
    SHAPE_TYPE["LINE_CALLOUT_1"] = "borderCallout1";
    SHAPE_TYPE["LINE_CALLOUT_1_ACCENT_BAR"] = "accentCallout1";
    SHAPE_TYPE["LINE_CALLOUT_1_BORDER_AND_ACCENT_BAR"] = "accentBorderCallout1";
    SHAPE_TYPE["LINE_CALLOUT_1_NO_BORDER"] = "callout1";
    SHAPE_TYPE["LINE_CALLOUT_2"] = "borderCallout2";
    SHAPE_TYPE["LINE_CALLOUT_2_ACCENT_BAR"] = "accentCallout2";
    SHAPE_TYPE["LINE_CALLOUT_2_BORDER_AND_ACCENT_BAR"] = "accentBorderCallout2";
    SHAPE_TYPE["LINE_CALLOUT_2_NO_BORDER"] = "callout2";
    SHAPE_TYPE["LINE_CALLOUT_3"] = "borderCallout3";
    SHAPE_TYPE["LINE_CALLOUT_3_ACCENT_BAR"] = "accentCallout3";
    SHAPE_TYPE["LINE_CALLOUT_3_BORDER_AND_ACCENT_BAR"] = "accentBorderCallout3";
    SHAPE_TYPE["LINE_CALLOUT_3_NO_BORDER"] = "callout3";
    SHAPE_TYPE["LINE_CALLOUT_4"] = "borderCallout3";
    SHAPE_TYPE["LINE_CALLOUT_4_ACCENT_BAR"] = "accentCallout3";
    SHAPE_TYPE["LINE_CALLOUT_4_BORDER_AND_ACCENT_BAR"] = "accentBorderCallout3";
    SHAPE_TYPE["LINE_CALLOUT_4_NO_BORDER"] = "callout3";
    SHAPE_TYPE["LINE"] = "line";
    SHAPE_TYPE["LINE_INVERSE"] = "lineInv";
    SHAPE_TYPE["MATH_DIVIDE"] = "mathDivide";
    SHAPE_TYPE["MATH_EQUAL"] = "mathEqual";
    SHAPE_TYPE["MATH_MINUS"] = "mathMinus";
    SHAPE_TYPE["MATH_MULTIPLY"] = "mathMultiply";
    SHAPE_TYPE["MATH_NOT_EQUAL"] = "mathNotEqual";
    SHAPE_TYPE["MATH_PLUS"] = "mathPlus";
    SHAPE_TYPE["MOON"] = "moon";
    SHAPE_TYPE["NON_ISOSCELES_TRAPEZOID"] = "nonIsoscelesTrapezoid";
    SHAPE_TYPE["NOTCHED_RIGHT_ARROW"] = "notchedRightArrow";
    SHAPE_TYPE["NO_SYMBOL"] = "noSmoking";
    SHAPE_TYPE["OCTAGON"] = "octagon";
    SHAPE_TYPE["OVAL"] = "ellipse";
    SHAPE_TYPE["OVAL_CALLOUT"] = "wedgeEllipseCallout";
    SHAPE_TYPE["PARALLELOGRAM"] = "parallelogram";
    SHAPE_TYPE["PENTAGON"] = "homePlate";
    SHAPE_TYPE["PIE"] = "pie";
    SHAPE_TYPE["PIE_WEDGE"] = "pieWedge";
    SHAPE_TYPE["PLAQUE"] = "plaque";
    SHAPE_TYPE["PLAQUE_TABS"] = "plaqueTabs";
    SHAPE_TYPE["QUAD_ARROW"] = "quadArrow";
    SHAPE_TYPE["QUAD_ARROW_CALLOUT"] = "quadArrowCallout";
    SHAPE_TYPE["RECTANGLE"] = "rect";
    SHAPE_TYPE["RECTANGULAR_CALLOUT"] = "wedgeRectCallout";
    SHAPE_TYPE["REGULAR_PENTAGON"] = "pentagon";
    SHAPE_TYPE["RIGHT_ARROW"] = "rightArrow";
    SHAPE_TYPE["RIGHT_ARROW_CALLOUT"] = "rightArrowCallout";
    SHAPE_TYPE["RIGHT_BRACE"] = "rightBrace";
    SHAPE_TYPE["RIGHT_BRACKET"] = "rightBracket";
    SHAPE_TYPE["RIGHT_TRIANGLE"] = "rtTriangle";
    SHAPE_TYPE["ROUNDED_RECTANGLE"] = "roundRect";
    SHAPE_TYPE["ROUNDED_RECTANGULAR_CALLOUT"] = "wedgeRoundRectCallout";
    SHAPE_TYPE["ROUND_1_RECTANGLE"] = "round1Rect";
    SHAPE_TYPE["ROUND_2_DIAG_RECTANGLE"] = "round2DiagRect";
    SHAPE_TYPE["ROUND_2_SAME_RECTANGLE"] = "round2SameRect";
    SHAPE_TYPE["SMILEY_FACE"] = "smileyFace";
    SHAPE_TYPE["SNIP_1_RECTANGLE"] = "snip1Rect";
    SHAPE_TYPE["SNIP_2_DIAG_RECTANGLE"] = "snip2DiagRect";
    SHAPE_TYPE["SNIP_2_SAME_RECTANGLE"] = "snip2SameRect";
    SHAPE_TYPE["SNIP_ROUND_RECTANGLE"] = "snipRoundRect";
    SHAPE_TYPE["SQUARE_TABS"] = "squareTabs";
    SHAPE_TYPE["STAR_10_POINT"] = "star10";
    SHAPE_TYPE["STAR_12_POINT"] = "star12";
    SHAPE_TYPE["STAR_16_POINT"] = "star16";
    SHAPE_TYPE["STAR_24_POINT"] = "star24";
    SHAPE_TYPE["STAR_32_POINT"] = "star32";
    SHAPE_TYPE["STAR_4_POINT"] = "star4";
    SHAPE_TYPE["STAR_5_POINT"] = "star5";
    SHAPE_TYPE["STAR_6_POINT"] = "star6";
    SHAPE_TYPE["STAR_7_POINT"] = "star7";
    SHAPE_TYPE["STAR_8_POINT"] = "star8";
    SHAPE_TYPE["STRIPED_RIGHT_ARROW"] = "stripedRightArrow";
    SHAPE_TYPE["SUN"] = "sun";
    SHAPE_TYPE["SWOOSH_ARROW"] = "swooshArrow";
    SHAPE_TYPE["TEAR"] = "teardrop";
    SHAPE_TYPE["TRAPEZOID"] = "trapezoid";
    SHAPE_TYPE["UP_ARROW"] = "upArrow";
    SHAPE_TYPE["UP_ARROW_CALLOUT"] = "upArrowCallout";
    SHAPE_TYPE["UP_DOWN_ARROW"] = "upDownArrow";
    SHAPE_TYPE["UP_DOWN_ARROW_CALLOUT"] = "upDownArrowCallout";
    SHAPE_TYPE["UP_RIBBON"] = "ribbon2";
    SHAPE_TYPE["U_TURN_ARROW"] = "uturnArrow";
    SHAPE_TYPE["VERTICAL_SCROLL"] = "verticalScroll";
    SHAPE_TYPE["WAVE"] = "wave";
})(SHAPE_TYPE || (SHAPE_TYPE = {}));
var CHART_TYPE;
(function (CHART_TYPE) {
    CHART_TYPE["AREA"] = "area";
    CHART_TYPE["BAR"] = "bar";
    CHART_TYPE["BAR3D"] = "bar3D";
    CHART_TYPE["BUBBLE"] = "bubble";
    CHART_TYPE["BUBBLE3D"] = "bubble3D";
    CHART_TYPE["DOUGHNUT"] = "doughnut";
    CHART_TYPE["LINE"] = "line";
    CHART_TYPE["PIE"] = "pie";
    CHART_TYPE["RADAR"] = "radar";
    CHART_TYPE["SCATTER"] = "scatter";
})(CHART_TYPE || (CHART_TYPE = {}));
var SCHEME_COLOR_NAMES;
(function (SCHEME_COLOR_NAMES) {
    SCHEME_COLOR_NAMES["TEXT1"] = "tx1";
    SCHEME_COLOR_NAMES["TEXT2"] = "tx2";
    SCHEME_COLOR_NAMES["BACKGROUND1"] = "bg1";
    SCHEME_COLOR_NAMES["BACKGROUND2"] = "bg2";
    SCHEME_COLOR_NAMES["ACCENT1"] = "accent1";
    SCHEME_COLOR_NAMES["ACCENT2"] = "accent2";
    SCHEME_COLOR_NAMES["ACCENT3"] = "accent3";
    SCHEME_COLOR_NAMES["ACCENT4"] = "accent4";
    SCHEME_COLOR_NAMES["ACCENT5"] = "accent5";
    SCHEME_COLOR_NAMES["ACCENT6"] = "accent6";
})(SCHEME_COLOR_NAMES || (SCHEME_COLOR_NAMES = {}));
var MASTER_OBJECTS;
(function (MASTER_OBJECTS) {
    MASTER_OBJECTS["chart"] = "chart";
    MASTER_OBJECTS["image"] = "image";
    MASTER_OBJECTS["line"] = "line";
    MASTER_OBJECTS["rect"] = "rect";
    MASTER_OBJECTS["text"] = "text";
    MASTER_OBJECTS["placeholder"] = "placeholder";
})(MASTER_OBJECTS || (MASTER_OBJECTS = {}));
var SLIDE_OBJECT_TYPES;
(function (SLIDE_OBJECT_TYPES) {
    SLIDE_OBJECT_TYPES["chart"] = "chart";
    SLIDE_OBJECT_TYPES["hyperlink"] = "hyperlink";
    SLIDE_OBJECT_TYPES["image"] = "image";
    SLIDE_OBJECT_TYPES["media"] = "media";
    SLIDE_OBJECT_TYPES["online"] = "online";
    SLIDE_OBJECT_TYPES["placeholder"] = "placeholder";
    SLIDE_OBJECT_TYPES["table"] = "table";
    SLIDE_OBJECT_TYPES["tablecell"] = "tablecell";
    SLIDE_OBJECT_TYPES["text"] = "text";
    SLIDE_OBJECT_TYPES["notes"] = "notes";
})(SLIDE_OBJECT_TYPES || (SLIDE_OBJECT_TYPES = {}));
var PLACEHOLDER_TYPES;
(function (PLACEHOLDER_TYPES) {
    PLACEHOLDER_TYPES["title"] = "title";
    PLACEHOLDER_TYPES["body"] = "body";
    PLACEHOLDER_TYPES["image"] = "pic";
    PLACEHOLDER_TYPES["chart"] = "chart";
    PLACEHOLDER_TYPES["table"] = "tbl";
    PLACEHOLDER_TYPES["media"] = "media";
})(PLACEHOLDER_TYPES || (PLACEHOLDER_TYPES = {}));
/**
 * NOTE: 20170304: BULLET_TYPES: Only default is used so far. I'd like to combine the two pieces of code that use these before implementing these as options
 * Since we close <p> within the text object bullets, its slightly more difficult than combining into a func and calling to get the paraProp
 * and i'm not sure if anyone will even use these... so, skipping for now.
 */
var BULLET_TYPES;
(function (BULLET_TYPES) {
    BULLET_TYPES["DEFAULT"] = "&#x2022;";
    BULLET_TYPES["CHECK"] = "&#x2713;";
    BULLET_TYPES["STAR"] = "&#x2605;";
    BULLET_TYPES["TRIANGLE"] = "&#x25B6;";
})(BULLET_TYPES || (BULLET_TYPES = {}));
// IMAGES (base64)
const IMG_BROKEN = 'data:image/png;base64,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';
const IMG_PLAYBTN = 'data:image/png;base64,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AAAAAACAlFAAAwAAAAAAAKSEAhgAAAAAAAAgJRTAAAAAAAAAACmhAAYAAAAAAABICQUwAAAAAAAAQEoogAEAAAAAAABSQgEMAAAAAAAAkBIKYAAAAAAAAICUUAADAAAAAAAApIQCGAAAAAAAACAlFMAAAAAAAAAAKaEABgAAAAAAAEgJBTAAAAAAAABASiiAAQAAAAAAAFJCAQwAAAAAAACQEgpgAAAAAAAAgJRQAAMAAAAAAACkhAIYAAAAAAAAICUUwAAAAAAAAAApoQAGAAAAAAAASAkFMAAAAAAAAEBKKIABAAAAAAAAUkIBDAAAAAAAAJASCmAAAAAAAACAlFAAAwAAAAAAAKSEAhgAAAAAAAAgJRTAAAAAAAAAACmhAAYAAAAAAABICQUwAAAAAAAAQEoogAEAAAAAAABSQgEMAAAAAAAAkBIKYAAAAAAAAICUUAADAAAAAAAApIQCGAAAAAAAACAlFMAAAAAAAAAAKaEABgAAAAAAAEgJBTAAAAAAAABASiiAAQAAAAAAAFJCAQwAAAAAAACQEgpgAAAAAAAAgJRQAAMAAAAAAACkhAIYAAAAAAAAICUUwAAAAAAAAAApoQAGAAAAAAAASAkFMAAAAAAAAEBKKIABAAAAAAAAUkIBDAAAAAAAAJASCmAAAAAAAACAlFAAAwAAAAAAAKSEAhgAAAAAAAAgJRTAAAAAAAAAACmhAAYAAAAAAABICQUwAAAAAAAAQEoogAEAAAAAAABSQgEMAAAAAAAAkBIKYAAAAAAAAICUUAADAAAAAAAApIQCGAAAAAAAACAlFMAAAAAAAAAAKaEABgAAAAAAAEgJBTAAAAAAAABASiiAAQAAAAAAAFJCAQwAAAAAAACQEgpgAAAAAAAAgJRQAAMAAAAAAACkhAIYAAAAAAAAICUUwAAAAAAAAAApoQAGAAAAAAAASAkFMAAAAAAAAEBKKIABAAAAAAAAUkIBDAAAAAAAAJASCmAAAAAAAACAlFAAAwAAAAAAAKSEAhgAAAAAAAAgJRTAAAAAAAAAACmhAAYAAAAAAABICQUwAAAAAAAAQEoogAEAAAAAAABSQgEMAAAAAAAAkBIKYAAAAAAAAICUUAADAAAAAAAApIQCGAAAAAAAACAlFMAAAAAAAAAAKaEABgAAAAAAAEgJBTAAAAAAAABASiiAAQAAAAAAAFJCAQwAAAAAAACQEgpgAAAAAAAAgJRQAAMAAAAAAACkhAIYAAAAAAAAICUUwAAAAAAAAAApoQAGAAAAAAAASAkFMAAAAAAAAEBKKIABAAAAAAAAUkIBDAAAAAAAAJASCmAAAAAAAACAlFAAAwAAAAAAAKSEAhgAAAAAAAAgJRTAAAAAAAAAACmhAAYAAAAAAABICQUwAAAAAAAAQEoogAEAAAAAAABSQgEMAAAAAAAAkBIKYAAAAAAAAICUUAADAAAAAAAApIQCGAAAAAAAACAlFMAAAAAAAAAAKaEABgAAAAAAAEgJBTAAAAAAAABASiiAAQAAAAAAAFJCAQwAAAAAAACQEgpgAAAAAAAAgJRQAAMAAAAAAACkhAIYAAAAAAAAICUUwAAAAAAAAAApoQAGAAAAAAAASAkFMAAAAAAAAEBKKIABAAAAAAAAUkIBDAAAAAAAAJASCmAAAAAAAACAlFAAAwAAAAAAAKSEAhgAAAAAAAAgJRTAAAAAAAAAACmhAAYAAAAAAABICQUwAAAAAAAAQEoogAEAAAAAAABSQgEMAAAAAAAAkBIKYAAAAAAAAICUUAADAAAAAAAApIQCGAAAAAAAACAlFMAAAAAAAAAAKaEABgAAAAAAAEgJBTAAAAAAAABASiiAAQAAAAAAAFJCAQwAAAAAAACQEgpgAAAAAAAAgJRQAAMAAAAAAACkhAIYAAAAAAAAICUUwAAAAAAAAAApoQAGAAAAAAAASAkFMAAAAAAAAEBKKIABAAAAAAAAUkIBDAAAAAAAAJASCmAAAAAAAACAlFAAAwAAAAAAAKSEAhgAAAAAAAAgJRTAAAAAAAAAACmhAAYAAAAAAABICQUwAAAAAAAAQEoogAEAAAAAAABSQgEMAAAAAAAAkBIKYAAAAAAAAICUUAADAAAAAAAApIQCGAAAAAAAACAlFMAAAAAAAAAAKaEABgAAAAAAAEgJBTAAAAAAAABASiiAAQAAAAAAAFJCAQwAAAAAAACQEgpgAAAAAAAAgJRQAAMAAAAAAACkhAIYAAAAAAAAICUUwAAAAAAAAAApoQAGAAAAAAAASAkFMAAAAAAAAEBKKIABAAAAAAAAUkIBDAAAAAAAAJASCmAAAAAAAACAlFAAAwAAAAAAAKSEAhgAAAAAAAAgJRTAAAAAAAAAACmhAAYAAAAAAABICQUwAAAAAAAAQEoogAEAAAAAAABSQgEMAAAAAAAAkBIKYAAAAAAAAICUUAADAAAAAAAApIQCGAAAAAAAACAlFMAAAAAAAAAAKaEABgAAAAAAAEgJBTAAAAAAAABASiiAAQAAAAAAAFJCAQwAAAAAAACQEgpgAAAAAAAAgJRQAAMAAAAAAACkhAIYAAAAAAAAICUUwAAAAAAAAAApoQAGAAAAAAAASAkFMAAAAAAAAEBKKIABAAAAAAAAUkIBDAAAAAAAAJASCmAAAAAAAACAlFAAAwAAAAAAAKSEAhgAAAAAAAAgJRTAAAAAAAAAACmhAAYAAAAAAABICQUwAAAAAAAAQEoogAEAAAAAAABSQgEMAAAAAAAAkBIKYAAAAAAAAICUUAADAAAAAAAApIQCGAAAAAAAACAlFMAAAAAAAAAAKaEABgAAAAAAAEgJBTAAAAAAAABASiiAAQAAAAAAAFJCAQwAAAAAAACQEgpgAAAAAAAAgJRQAAMAAAAAAACkhAIYAAAAAAAAICUUwAAAAAAAAAApoQAGAAAAAAAASAkFMAAAAAAAAEBKKIABAAAAAAAAUkIBDAAAAAAAAJASCmAAAAAAAACAlFAAAwAAAAAAAKREkRUAAACwrUpLSwuGDRvWfMCAAS26du3avKysrLiioqKkZcuWzZs1a1bcvHnz0tLS0rJsNtusuLi4ebNmzUoLCgo+8/eijY2N9Zs3b66pra2tqqur21xTU1NdVVVVs2nTptqNGzdWbdiwoeYvf/nL5hUrVlQtWLBgw6xZs6pqamoaJQYAAEDaKYABAACIiIghQ4aUHnTQQW379u3bql27dq3at2/fpkWLFq2bN29eWVpa2qpZs2bNCwsLm2ez2fLCwsLyoqKi8sLCwtKknK+hoaG6vr6+qqGh4S91dXV/aWhoqNq8eXNVTU3NuqqqqvUbNmxYu2rVqjWrV69e99Zbb6177rnnPpgzZ06NTwYAAABJogAGAADIA8OGDWt+xBFHdBwwYECnLl26dGjdunXHFi1adCgtLe1YUlLSvlmzZq0KCgqK07yDwsLCssLCwrKIaPdp/zuNjY21mzdvXrdp06ZVNTU172/YsGHl2rVr31+2bNnKBQsWrHjyySffnzVrVpVPGAAAAE1Fpuexsd9HfaF+ZcSal0ptCAAAIAE6deqUPf744zvtueeeXbp3796lbdu2XSorKzuXlpZ2KS0t7VBYWFhhSztGQ0PDxpqampU1NTXL169fv+yDDz5Y9s477yybPXv2sj/96U8rVqxYUWdLAAAAbE9t9q6Jog4f/TUFMAAAQEJks9nMt7/97Y4jRozo1bdv397t2rXrXl5e3rWsrKxzcXFx+4gosKUmp7G2tnZVTU3Nso0bNy5btWrV0tdff/2tJ598cvG999672noAAADYFgpgAACAhPne977X6a9Fb/v27Xu1bNmyV1lZWa8kvXOXLauvr9/wl7/8ZdG6desWL1u2bNHChQsX/fGPf1w8derUjbYDAADAliiAAQAAmqhsNps59dRTuxx66KH9+/Tp87n27dv3Ly8v719UVOSRzXlq06ZNKzZu3Pj6+++//8abb775xqOPPvrG3XffvcpmAAAA+CsFMAAAQBNx6qmndvniF784qHfv3v3btWv3uYqKis8VFhaW2wxbUl9fv37Dhg1vfPDBB68vXrz4jccee2z+jTfeuNxmAAAA8pMCGAAAYBc45phjWn/rW9/aq3///kPatGnTv6Kiop9HOLO9NDQ0VG/cuPGtNWvWLFy4cOGcO+6445WHHnporc0AAACknwIYAABgJzjjjDO6f+lLX9qrV69eg1u3bj2orKysR0RkbIadJFddXb103bp18xcvXjz30UcffeXqq69+x1oAAADSRwEMAACwnZWWlhb86le/2u3QQw8d1r17931btmw5qLCwsMxmaEoaGhqqP/zww/nvvPPOzGeeeWbW2LFj36ipqWm0GQAAgGRTAAMAAGwHP/7xj7t+9atf3bdXr15D27Ztu1c2m21jKyRJXV3dmg8++OCVRYsWvfznP/95xh/+8IdltgIAAJA8CmAAAIBtcOKJJ7Y75ZRTDujXr9+w1q1bD81ms61shTSpq6tbt3bt2pfffPPNWbfccsvUe++9d7WtAAAANH0KYAAAgE+hoqKi4IILLhg0YsSI/bp27bpfy5YtB2YymUKbIR/kcrmGDz/8cP6777474/nnn59x4YUXvrZx40aPiwYAAGiCFMAAAAAf4/jjj2/7/e9//8D+/fsf2Lp1630KCgpKbAUiGhsbN61fv37eW2+9NeWGG2545u67715lKwAAAE2DAhgAAOB/ZLPZzAUXXPC5I4888sDu3bsfWFFRsVtEFNgMbFl1dfWSd999d8qsWbNmnnvuuS+vW7euwVYAAAB2DQUwAACQ10pLSwsuvfTSQYcccsjBXbt2HVFWVtbDVmDb1dbWrnr//fdfmDp16uRf/vKXL65evbreVgAAAHYeBTAAAJB3Bg0aVHrBBRd8fs899zywQ4cOBxQVFbWwFdj+Ghsba9euXTtrzpw5T59//vmTX3755WpbAQAA2LEUwAAAQF4YNmxY8/POO+/gIUOGHOZ9vrDz/W0ZfNFFFz07a9asKlsBAADY/hTAAABAarVq1arwyiuv3HfEiBEjO3TocFBhYWGZrcCu19DQUP3+++8/O2XKlIk/+clPZm7cuLHRVgAAALYPBTAAAJAqrVq1Kvztb3+7/3777Xd4x44dRxQWFpbbCjRdDQ0NG99///0pM2bMeOqHP/zhC8pgAACAz0YBDAAApMJZZ53V45vf/OaRvXr1GllaWtrVRiB5ampq3l28ePHEO++8c9LVV1/9jo0AAABsPQUwAACQWMOHDy+/6KKLvjB48OCjW7RoMdBGID0+/PDDV+fNmzfhvPPOe3L69Ol/sREAAIBPRwEMAAAkSqtWrQpvuOGGQ/bbb79/atOmzX6ZTCZrK5BeuVyubs2aNTNmzJjx2JgxYyavW7euwVYAAAA+ngIYAABIhB//+Mddv/e9732lZ8+e/1RcXNzWRiD/1NbWfvD2228/dssttzz029/+9l0bAQAA+L8UwAAAQJNVUVFRcO21137+4IMPPrZ169b7ZTKZAlsBIqJxzZo1M59//vnxp5122hR3BQMAAPx/CmAAAKDJOeWUUzqefvrpx/bu3ftL2Wy2jY0AH6e+vn7j0qVLH/vd7373x+uvv36ZjQAAAPlOAQwAADQJ2Ww2c+uttx5wyCGHnNC6deu9I8LdvsDWaFy7du1L06ZN+/OPfvSjZ1evXl1vJQAAQD5SAAMAALtU//79S6655pp/2nPPPY8tLy/vayPAZ1VTU7NswYIF488999wHp06dutFGAACAfKIABgAAdomf//znPU855ZQTu3btemRhYWGZjQDbW2NjY92KFSuevOWWW+689NJLF9kIAACQDxTAAADATuMxz8Cusn79+rlPP/30f5188slT6+rqcjYCAACklQIYAADY4fr27Vv8hz/84a+Pee5nI8CuUlNT8+68efPu/8EPfvDgwoULN9kIAACQNgpgAABghxkyZEjpNddc89XBgwefWFxc3MFGgKaitrZ21dy5c+/5yU9+8uc5c+bU2AgAAJAWWyqAPYoNAADYJqNHj+4wb968n06ZMuXRYcOGnaH8BZqa4uLi9sOGDTtjypQpj86bN++nJ510UntbAQAA0s4dwAAAwFY599xze33/+9//dufOnY/IZDJZGwGSIpfL1S1fvvzJG2644fbLLrvsbRsBAACSyiOgAQCAz+y8887r+53vfOfbHTt2PDyTyRTaCJBUuVyuYcWKFU/cdNNN//XrX/96sY0AAABJowAGAAC22WWXXTboG9/4xg9at249zDaAtFm7du2su++++9pzzjnnNdsAAACSQgEMAABsNcUvkE8UwQAAQJIogAEAgE9N8Qvks7Vr18665557rvv5z38+3zYAAICmaksFcGHlwOj6UV9orIqoWZG1PQAAyBO/+MUvet9xxx3nHHrooT8pLS3tYiNAPiotLe2y7777HvP973+/X1lZ2ZIpU6assxUAAKCpKetcHwXlH/01BTAAAOS5M844o/u99957zpe//OWflZeX94qIjK0AeS5TXl7e8+CDDx71/e9/v3dEvDVjxowPrQUAAGgqFMAAAMD/ceKJJ7a77777fjJq1Kh/KS8v7xOKX4B/lCkvL+99+OGHj/rWt77VfvXq1Qvnz59fbS0AAMCutqUC2DuAAQAgzwwdOrTs+uuvP6l///4nFRYWltkI20NjY2Ns2rQpqquro6amJurr62PTpk2xefPmqK+vj+rq6qivr4/NmzfHpk2boqGhYZv/fxUWFkZJSUk0a9YsioqKoqysLIqKiqJZs2ZRUlISRUVFUVpa+r9/FRQUCIjtoqGhoeq11167a8yYMffMmTOnxkYAAIBdZUvvAFYAAwBAnujUqVP2nnvuGbXXXnudnM1mK22Ej9PQ0BAbN26MDRs2/J+/Nm7cGBs3boyamprYtGlTbNq0KWpqaqK2trbJnqe4uDhKSkqitLT0f/9eUVERFRUV0aJFi//zV0VFRRQWFvog8LHq6urWvvjii7eceOKJf169enW9jQAAADubAhgAAPLcXXfdddAXv/jF00tLS7vZRn7L5XKxYcOGWLt2baxbty7Wrl37d3+tW7cuNmzYkPd7atGiRbRu3TpatWoVrVu3jjZt2vzvf27dunW0aNHCh4morq5e+sgjj1zzne98Z6ptAAAAO5MCGAAA8tTVV189+MQTTzyzoqJioG3kj8bGxli5cmUsX748Pvjgg1i9evX//n3t2rXR2NhoSZ9RYWFhtGrVKtq1axdt27b937937tw5OnTo4LHTeWbDhg3z77333qvOPPPMebYBAADsDApgAADIM1/72tfaXHrppad27979qIjQRKVUQ0NDrFq1KlasWBHvv//+//595cqVTfqRzGlXXFwcHTp0iI4dO0bnzp2jY8eO0alTp2jXrp1HS6dYLpdrfOeddx76+c9/fv2ECRPW2QgAALAjKYABACBP9OrVq9ldd931jT322OM7hYWFZTaSHh9++GG88847sXTp0njvvfdixYoVsXr16mhoaLCchCgsLIz27dtHp06dolu3btG9e/fo3r27x0mnTENDQ9W8efNu++Y3v/nHJUuWbLYRAABgR1AAAwBAHrjrrrtG/NM//dOZJSUlXWwj2davXx9Lly6Nd955539L3w8//NBiUqqysvJ/y+C//tWqVSuLSbiamppljz322G9Gjx49xTYAAIDtTQEMAAAp9qtf/arPD3/4w5+1atVqL9tIno0bN8aSJUvirbfeikWLFsV7770XmzZtspg8V1JSEl27do0+ffpE3759o3fv3lFeXm4xCbRu3bqXr7322ivGjh27yDYAAIDtRQEMAAApNGjQoNI77rjju7vttttJBQUFWRtJhtWrV8ebb74ZixcvjiVLlsTy5cujsbHRYtiigoKC6Ny5c/Tu3Tt69+4d/fr1i7Zt21pMQjQ2Nta98cYbd33rW9+6ff78+TU2AgAAfFYKYAAASJHS0tKCBx988Jj99tvvn7PZbBsbaboaGhri7bffjrfeeisWLFgQS5YscXcv201FRUX06tUr+vbtG3379o2ePXtGYWGhxTRhdXV1a2bMmHHjV77ylYdqamr85gcAALDNFMAAAJASp59+erdf/vKX51ZWVu5jG03T6tWr47XXXouFCxfGm2++GRs3brQUdooWLVpE3759Y8CAATFw4EB3CDdh69evf/E//uM//vPqq69+xzYAAIBtoQAGAICEGzRoUOm99977w969ex+byWTc4teErF+/PubNmxcLFiyIN954Q+FLk9GiRYvo169fDBgwIPbYY4+orKy0lCYkl8s1LF68eNyJJ554rcdCAwAAW0sBDAAACXbNNdcMOemkk35RVlbWyzZ2vVwuF++++27MnTs3XnvttViyZIl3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B7lcrm7y5Mm//vKXv/yIbQAAwK63pXcAK4ABAMg7paWlBTNnzjyzT58+x9vG39uwYUOMGzcuZsyY4VHPQF7KZDKx3377xde//vWoqKiwkH+waNGiP+27775X1dTUeCwEAADsQgpgAAD4H926dctOnjz5V506dRppG/9fLpeLqVOnxp///OfYuHGjhQB5r6KiIkaNGhX777+/x0L/g+XLlz9+6KGHXvLuu+/W2QYAAOwaWyqAvQMYAIC8MXz48PInnnjiynbt2o2wjf/vnXfeiWuvvTaee+652Lx5s4UARMTmzZtjzpw58dprr0XPnj2jRYsWlvI/Kioq+n7rW98aMnXq1Ofee+89f3AAAMAusKV3ACuAAQDIC9/+9rc73n777X9o0aLFANv4b1VVVXHXXXfFvffeG+vXr7cQgI+wbt26eP7552P9+vWx2267RVFRkaVERElJSefjjjvuoA8++GDKK6+88hcbAQCAnUsBDABAXjv//PP7XXzxxX8oKSnpbBv/bfr06XHttdfGokWLLAPgU3jnnXdi2rRp0bp16+jc2R8nERHZbLbyC1/4whElJSUvTp48eY2NAADAzqMABgAgb/3ud7/b60c/+tFVRUVFrWwjYs2aNXHzzTfHpEmTora21kIAtkJtbW289NJL8c4770Tfvn2jtLQ073dSWFhYNnz48C/26dNn4UMPPbTMpwQAAHYOBTAAAHnp1ltv3f+b3/zmfxYWFjbP913kcrl4/vnn4/rrr4/ly5f7cAB8BitXroxp06ZFRUVFdOvWLTKZTF7vo6CgIDto0KBDBw0atOiBBx54xycEAAB2vC0VwJmex8Z+H/WF+pURa17ym6wAACTTww8//KXDDjvsXzKZTN6/rPGDDz6I22+/Pd544w0fDIDtbMCAAfGtb30r2rRpk/e7yOVyjVOmTPn1yJEjH/LJAACAHavN3jVR1OGjv6YABgAgdV555ZXTPve5z30r3/fQ0NAQjz32WDz++ONRV1fngwGwg2Sz2Tj66KPjC1/4QhQUFOT9Pl5//fU79tprr9/7ZAAAwI6jAAYAIC9ks9nMyy+/fFafPn2Oz/ddvPvuu3HbbbfFe++954MBsJN069YtvvOd70S3bt3yfhdLliy5f5999rmypqam0ScDAAC2PwUwAACpV1paWjBr1qyzevfufVw+7yGXy8WTTz4ZDz74oLt+AXaBbDYbxxxzTBxxxBF5fzfw0qVLHxg6dOjlSmAAANj+FMAAAKRar169mk2ePHlsu3btDsrnPaxcuTJuueWWePvtt30oAHaxnj17ximnnBIdOnTI6z2sXr16yiGHHPIvS5Ys2exTAQAA28+WCuDCyoHR9aO+0FgVUbMia3sAADRpQ4cOLXvqqacub9Omzf75uoNcLhfPPPNMXH/99bF27VofCoAmYP369TFlypQoKSmJnj17RiaTycs9NG/evPtJJ500ZPLkyc+sWLHCoykAAGA7KetcHwXlH/01BTAAAIk1ZMiQ0kceeeSKVq1a7Z2vO6iuro7bb789nnjiiWhs9IRNgKaksbEx5s+fH++//34MGDAgstn8/DlLaWlpp6997WuDn3rqqadXrlxZ75MBAACfnQIYAIDUOfTQQ1s8+OCDv2/ZsuUe+bqDOXPmxNVXX+2RzwBN3PLly+OFF16Ijh075u0joUtLSzudcMIJ+7/00ktPv/3227U+FQAA8NkogAEASJVhw4Y1v++++37TsmXLQfl4/vr6+hg/fnz88Y9/jNpaP0MHSILNmzfHiy++GJs3b47ddtstCgoK8m4HxcXFbY866qg9n3vuuaeXL1/ucdAAAPAZKIABAEiNI488snLcuHG/b9GixcB8PP97770XV111VcyZM8eHASCBFi1aFC+//HL069cvWrRokXfnLykp6XDcccftP2fOnGcWLVq0yScCAAC2jQIYAIBUOPLIIyvvvPPO35aXl++Wj+d/+umn48Ybb4wPP/zQhwEgwf7yl7/ECy+8ECUlJdGrV6+8O3+zZs3aHHXUUfspgQEAYNspgAEASLxjjz227W233faH5s2b98m3s1dVVcXNN98cTz31VDQ2NvowAKRAY2NjzJ8/P5YtWxYDBgyIZs2a5dX5mzVr1uaYY4458M0333xm4cKFNT4RAACwdRTAAAAk2qGHHtritttuuzofy9+33347rrnmmli8eLEPAkAKvf/++/HKK69Enz59orKyMq/Ons1mK4888sh9Zs6c+dTSpUs3+zQAAMCnpwAGACCxjjjiiJb33nvvteXl5f3y6dy5XC4mTZoUN998c1RVVfkgAKRYVVVVTJ06NbLZbPTp0ycymUzenL24uLjtV7/61c+/8sorTy1evLjWpwEAAD4dBTAAAIl06KGHtrj33nt/l2/lb3V1ddx0000xefLkyOVyPggAeSCXy8WCBQvi3Xffjd133z2y2fz5mUyzZs1aH3300fvNmDHjSXcCAwDAp6MABgAgcYYOHVo2fvz4qysqKgbk07mXLVsWV111lUc+A+SplStXxiuvvBKf+9znoqKiIm/O3axZszZHH3300GeeeebJFStW1PkkAADAlimAAQBIlCFDhpQ++uij17Rs2XL3fDr31KlT49prr42NGzf6EADksaqqqpg+fXq0bds2unTpkjfnLikpaT9q1KihTz755JMrV66s90kAAICPt6UCuMB6AABoSjp16pSdMGHCv1dWVu6RL2dubGyMcePGxR133BF1dW56AiCitrY2br755hg/fnw0NjbmzbkrKyv3mDBhwr9369bNXQkAALCNFMAAADQZrVq1Kpw+ffolbdq02T9fzlxdXR2/+93vYtKkSd73C8DfyeVy8fjjj8fvf//7qK6uzptzt2nTZv8pU6Zc0qpVq0KfAgAA2HoKYAAAmoSKioqC2bNnX9KuXbuD8uXMS5cujYsuuijmz5/vAwDAx3r11VfjoosuiqVLl+bNmdu1a3fQ7Nmz/72iosLPrgAAYCu5iAYAoEmYOXPmz9q1a3dIvpz35ZdfjiuuuCLWrVsnfAA+0bp16+KKK66Il19+OW/O3K5du4Nnzpz5M+kDAMDWUQADALDLvfjii2N69OgxKh/Omsvl4oEHHogbbrghamtrhQ/Ap1ZbWxs33HBDPPDAA3nz2oAePXqMevHFF8dIHwAAPj0FMAAAu9SkSZO+NnDgwFPy4ax1dXVx8803x8SJE73vF4BtksvlYuLEiXHLLbdEXV1dXpx54MCBJ0+aNOlr0gcAgE9HAQwAwC7z6KOPHnXggQeekw9nXbduXfz617+OWbNmCR6Az2zmzJnx61//Ol9eJZA58MADz3n00UePkjwAAHyywsqB0fWjvtBYFVGzImtDAADsEDfeeOO+Rx999EWZTKYw7Wddvnx5XHXVVbFy5UrBA7DdbNiwIWbPnh0DBw6MioqKtB8307179/179uz56sMPP7xc+gAA5LuyzvVRUP7RX1MAAwCw011xxRV7fPe7372qoKCgWdrPOmfOnPjtb38bGzduFDwA2111dXVMmzYtOnfuHB07dkz1WTOZTOHuu+9+eJs2bV6aNGnSKukDAJDPFMAAADQZZ5xxRvef/exnvy0sLCxP+1knTJgQd999d9TX1wsegB2moaEhXnrppchms9G3b99UnzWTyRTttddeB/3lL395dubMmRukDwBAvlIAAwDQJBx00EEVf/jDH64pLi7ulOZz5nK5eOCBB+Kxxx4TOgA77c+eBQsWRF1dXfTv3z8ymUxqz1pQUFBywAEHDJs+ffqkpUuXbpY+AAD5aEsFcIH1AACwMwwaNKj0vvvuu7qsrKxXms9ZV1cX1113XUyaNEnoAOx0EydOjOuvvz7q6upSfc6ysrJef/rTn67u379/idQBAODvKYABANjhKioqCh577LGLKyoqBqb5nNXV1XHNNdfE7NmzhQ7ALvPKK6/ElVdeGVVVVak+Z4sWLQZOnDhxbEVFhZ9vAQDA33CBDADADjdz5syftW3b9sA0n3HdunVx2WWXxRtvvCFwAHa5xYsXx2WXXRZr165N9TnbtWt34MyZM38mcQAA+P8UwAAA7FBPPvnkqB49eoxK8xlXrVoVV1xxRSxfvlzgADQZK1asiCuuuCJWrlyZ6nP26NFj1KRJk0ZJHAAA/lth5cDo+lFfaKyKqFmRtSEAALbZjTfeuO+XvvSlCzOZTGp/8fDdd9+NK6+8MtatWydwAJqc6urqmDVrVvTv3z8qKytTe85u3boN79mz57yHH37Yb2MBAJAXyjrXR0H5R39NAQwAwA5x3nnn9T311FOvLigoKE7rGV977bW45pprorq6WuAANFmbN2+OGTNmRI8ePaJ9+/apPGMmkykYNGjQIYWFhVOee+45v5UFAEDqKYABANipjjrqqFb/8R//8YdmzZq1SusZX3755bj++uujrq5O4AA0eQ0NDfHSSy9Fp06dolOnTqk8Y0FBQXbYsGGfnz9//qQ33nhjk9QBAEizLRXA3gEMAMB21a1bt+wNN9zwnyUlJR3TesYpU6bEjTfeGPX19QIHIDHq6+vjxhtvjKlTp6b2jCUlJZ1uuOGG/+jWrZu7GgAAyFsKYAAAtqunn376XyorK/dI6/kmTZoUd955ZzQ2NgobgMRpbGyMO+64I5588snUnrGysnLw008//UtpAwCQrxTAAABsN88///w3unTp8k9pPd/EiRNj3LhxkcvlhA1AYuVyubj//vtTXQJ36dLlS88+++yJ0gYAIB95BzAAANvFTTfdNPzII488L5PJZNJ4vsceeyzGjx8vaABS47XXXotmzZpF3759U3m+zp0779urV695Dz/88DJpAwCQNlt6B7ACGACAz+wXv/hF7x/+8IdXFxQUNEvj+R544IF45JFHBA1A6ixYsCDq6upiwIABqTtbJpPJDBo06ODGxsbnpk6dul7aAACkiQIYAIAd5oADDqj43e9+99tmzZq1TeP5xo0bF5MmTRI0AKm1aNGi2Lx5cwwcODB1ZysoKMjut99+w5577rnH33vvvc3SBgAgLbZUAHsHMAAA2yybzWbuvPPOfyktLe2exvNNmDBB+QtAXpg0aVI89NBDqTxbaWlpj3vuuedfstlsRtIAAOQDBTAAANvs+eef/06HDh0OTePZHn744Xj44YeFDEDeeOSRR+LPf/5zKs/WoUOHw5599tlvSxkAgHygAAYAYJvcd999hw8ePPjUNJ7t/vvvjwkTJggZgLzz2GOPxX333ZfKs+25554/+NOf/nSYlAEASDvvAAYAYKudccYZ3ceMGXN5QUFBcdrONnHixHjkkUeEDEDeWrx4cWSz2ejbt2/ajpbp06fPvn/5y18mz5w5c4OkAQBIsi29A1gBDADAVhk2bFjzG2+88Q/NmjVrl7azPfroo6l99CUAbI2FCxdGUVFR9OvXL1XnKigoKD7wwAP3e/LJJx9dsWJFnaQBAEiqLRXAHgENAMBWuffee39ZWlraPW3nevzxx+PBBx8UMAD8jz//+c8xceLE1J2rtLS0x3333fdLCQMAkFYKYAAAPrVJkyaN6tSp0xEpPFeMHz9ewADwD8aPHx+TJ09O3bk6der0hUmTJn1VwgAApJFHQAMA8Kmcd955fU888cR/z2QyRWk618yZM+Puu+8WMAB8jNdeey06duwYnTt3TtW5unbtuk9BQcHzzz333DopAwCQNN4BDADAZ3LEEUe0vOKKK67NZrOVaTrXyy+/HDfffHPkcjkhA8DHyOVyMXv27OjSpUt06tQpNefKZDJF++yzz/CpU6c+9u67726WNAAASeIdwAAAbLNsNpu55ZZb/q2kpKRjms61YMGCuPnmm6OxsVHIAPAJGhsb4+abb44333wzVecqLS3tcvfdd5+fzWYzUgYAIC0UwAAAbNGkSZO+3rZt2wPTdKZly5bFDTfcEPX19QIGgE+prq4urr322li+fHmqztWuXbsDH3/88VESBgAgLTwCGgCAj3XZZZcN+upXvzo2k8mk5hcH33///bjyyiujqqpKwACwlerq6uLll1+OIUOGRHl5eWrO1aVLl31LS0unPvPMM2ukDABAEngENAAAW61///4lJ5988q8ymUxRWs60YcOG+P3vfx8bN24UMABso40bN8bvfve7VP15WlBQkP3hD394ft++fYslDABA4q9vrQAAgI/y4IMPnl1WVtYrLeeprq6O3/zmN7Fq1SrhAsBntGrVqrjyyiujuro6NWcqKyvr8/DDD58lXQAAkk4BDADA/zF+/Pgju3XrdnRazlNfX5/KdxYCwK60fPnyuO6666K+vj41Z+rRo8dXx40bd4R0AQBIMgUwAAB/53vf+16nI4444py0nCeXy8Vtt90Wb7zxhnABYDt7/fXX47bbbotcLpeaMx155JHnfvvb3+4oXQAAkkoBDADA/6qoqCi4+OKLLywsLCxPy5nGjx8fs2bNEi4A7CCzZs2Khx56KDXnKSwsrPj1r399QUVFhZ+bAQCQSC5kAQD4XxMnThxdWVk5OC3nef7552PixImCBYAd7LHHHosXXnghNeeprKzc89FHHz1RsgAAJFFh5cDo+lFfaKyKqFmRtSEAgDxxwQUX7DZq1KgLM5lMYRrO8+qrr8Ytt9ySqkdSAkBT/7O3d+/e0a5du1Scp2PHjkNzudxzU6ZMWSddAACamrLO9VHwMc/wcwcwAADRt2/f4h//+McXZzKZVPwG4HvvvRc33HBDNDY2ChcAdpKGhoa47rrrYtmyZak4T0FBQfbss88e27dv32LpAgCQqGtZKwAAYPz48T8qKyvrkYazbNiwIX7/+99HbW2tYAFgJ9u0aVP8/ve/j40bN6biPGVlZb3GjRs3RrIAACSJAhgAIM/ddNNNw/v06XN8Gs5SX18f1157baxdu1awALCLrFmzJq699tqor69PxXn69ev3jd///vdDJQsAQFIogAEA8thBBx1Uceyxx/5rRGTScJ477rgjFi9eLFgA2MUWLVoUd955Z1qOU/CNb3zj34YNG9ZcsgAAJOIC1goAAPLXzTfffFZxcXG7NJxl4sSJMX36dKECQBMxbdq0mDRpUirOUlJS0unOO+88Q6oAACSBAhgAIE/913/914FdunT5UhrO8tprr8Wf//xnoQJAEzN+/PhYsGBBKs7SrVu3o2+66abhUgUAoKlTAAMA5KEvfelLlV/5yld+lYazrFixIq6//vpobGwULAA0MY2NjXHdddfFihUr0nCczHHHHfergw46qEKyAAA0ZQpgAIA8dPXVV5+ezWYrk36OmpqauPbaa2PTpk1CBYAmatOmTXHttddGTU1N4s+SzWbb3njjjT+RKgAATZkCGAAgz9x6663Du3Tp8uWknyOXy8Utt9wSK1euFCoANHErV66MW2+9NXK5XOLP4lHQAAA0dQpgAIA8MnTo0LKvfvWrv0jDWSZMmBBz584VKgAkxJw5c+Kxxx5LxVlGjRr1i6FDh5ZJFQCApkgBDACQR+64444fFRcXd0z6OV5++eV45JFHBAoACfPQQw+l4he4SkpKOt5xxx0/lCgAAE2RAhgAIE9cfvnlu/fs2XNU0s/xwQcfxB133JGKR0gCQL7J5XJx2223xZo1axJ/lp49ex57+eWX7y5VAACaGgUwAEAe6NatW/a73/3uv2YymURf/9XX18cNN9wQ1dXVQgWAhKqqqoobb7wx6uvrE32OTCZT8N3vfvdX3bp1y0oVAICmRAEMAJAHxo8ff0pZWVmvpJ/jnnvuiaVLlwoUABJuyZIlcd999yX+HGVlZT3Hjx9/ikQBAGhKFMAAACn385//vOeAAQNGJ/0c06dPjylTpggUAFJi8uTJMWPGjMSfY8CAAaN//vOf95QoAABNhQIYACDFstls5qyzzjo3k8kk+tGEK1asiLvvvlugAJAyd911V6xYsSLRZ8hkMtmzzjrr3Gw2m5EoAABNgQIYACDFxo0b98XKysq9knyG2trauOGGG6K2tlagAJAyf/1zfvPmzYk+R2Vl5V7jxo0bKVEAAJoCBTAAQEoNHz68/OCDDz4t6ee4//77Y/ny5QIFgJRavnx5jBs3LvHnGDFixI+HDRvWXKIAAOxqCmAAgJS69dZbT8tms22TfIYZM2bEc889J0wASLnJkyfHzJkzE32G4uLitrfffvtp0gQAYFdTAAMApNBVV121R48ePb6S5DOsXLky7rrrLmECQJ64++6744MPPkj0GXr27PnVK664Yg9pAgCwKymAAQBSprS0tOAb3/jGT5N8rdfY2Bi333679/4CQB6pqamJ2267LRobG5N8jIJvfvObZ5aWlvqZGwAAu+6i1AoAANJlwoQJX6uoqBiQ5DOMHz8+Fi1aJEwAyDNvvvlmPPjgg4k+Q4sWLQY9+OCDx0gTAIBdRQEMAJAiRx55ZOWwYcN+kOQzzJ07N5544glhAkCemjhxYixYsCDRZxg+fPiPjjjiiJbSBABgV1AAAwCkyBVXXHFyUVFRRVLnr6qqijvvvDNyuZwwASBP5XK5uP3226O6ujqxZygqKmrxm9/85mRpAgCwKyiAAQBS4vzzz+/Xu3fv45J8httvvz0+/PBDYQJAnlu3bl3cfvvtiT5D7969jz///PP7SRMAgJ1NAQwAkALZbDZz6qmn/jyTyST2+m769OkxZ84cYQIAERExe/bsmDFjRmLnz2QyBaeeeurPs9lsRpoAAOxMCmAAgBT44x//eERlZeXgpM6/du3auPfeewUJAPyde+65J9atW5fY+SsrKwf/6U9/+oIkAQDYmRTAAAAJ17dv3+JDDjnkR0k+w9133x01NTXCBAD+Tk1NTdx9992JPsPBBx/8o759+xZLEwCAnUUBDACQcHfdddc3S0pKOiV1/smTJ8e8efMECQB8pLlz58azzz6b2PlLSko63nPPPd+SJAAAO4sCGAAgwb70pS9VDhw48KSkzr9mzZoYP368IAGALXrggQdizZo1iZ2/f//+Jx111FGtJAkAwM6gAAYASLArrrji1MLCwvIkzp7L5eK2226LTZs2CRIA2KJNmzbFbbfdFrlcLpHzFxYWll1++eU/kCQAADuDAhgAIKF+8Ytf9O7evftXkjr/s88+G2+88YYgAYBP5Y033ojnn38+sfN369bt6F/96ld9JAkAwI6mAAYASKgf/vCHP8pkMom8nvvggw/igQceECIAsFXGjRsX69atS+TsmUym4NRTT/2xFAEA2NEUwAAACXTdddcNa9eu3YFJnD2Xy8Udd9wRtbW1ggQAtsqmTZvizjvvTOz8bdq02f+mm27aT5IAAOxICmAAgIQpLS0t+NrXvnZ6Uud/4YUXYuHChYIEALbJq6++GjNmzEjs/Mccc8zpFRUVfiYHAMAO42ITACBhbr/99oMrKip2S+LsGzZsiHHjxgkRAPhM7r///qiqqkrk7OXl5X3/67/+6wgpAgCwoyiAAQASpKKiouCwww47Nanz33vvvYn9YS0A0HRs2LAh7r///sTOf9BBB/1zq1atCiUJAMCOoAAGAEiQ+++//+iysrKeSZx9zpw58dJLLwkRANguXnjhhViwYEEiZy8tLe32xz/+8StSBABgR1AAAwAkRN++fYv33Xfff07i7LW1tXHvvfcKEQDYru6+++6oq6tL5Oz77bffKf379y+RIgAA25sCGAAgIW6++eZRxcXFbZM4+yOPPBJr164VIgCwXa1atSoee+yxRM6ezWbb3njjjV+TIgAA25sCGAAgAYYOHVq21157fSeJs7/33nvxxBNPCBEA2CEmTpwYK1asSOTsQ4YM+c7QoUPLpAgAwPakAAYASIBrr732xKKiosqkzZ3L5eKee+6JxsZGIQIAO0R9fX3cddddkcvlEjd7UVFR5bXXXnuCFAEA2J4UwAAATdwBBxxQMWDAgG8kcfYZM2bEW2+9JUQAYId6880348UXX0zk7AMGDPjG8OHDy6UIAMD2ogAGAGjirrrqqhOKiooqkjb3pk2b4oEHHhAgALBT3H///VFbW5u4uYuKilpcffXV7gIGAGC7UQADADRhBx10UEX//v0Teffvww8/HB9++KEQAYCdYv369TFhwoREzj5w4MBvHHDAARVSBABge1AAAwA0Yf/5n/95bGFhYfOkzb1q1aqYPHmyAAGAnerpp5+O1atXJ27uwsLC8ssuu2yUBAEA2B4UwAAATdQBBxxQMWjQoNFJnP3uu++O+vp6IQIAO1V9fX3cddddiZx99913/+bQoUPLpAgAwGelAAYAaKIuv/zyYwsLC8uTNvfcuXNjwYIFAgQAdokFCxbE3LlzEzd3UVFRi9/97ndflyAAAJ+VAhgAoAkaOnRo2aBBgxL37t+6urr405/+JEAAYJf605/+FHV1dYmbe/fdd//mkCFDSiUIAMBnoQAGAGiCfvOb33ylqKioZdLmfu655xL53j0AIF1Wr14dzz33XOLmLioqann11VcfLUEAAD4LBTAAQBPTq1evZoMHD/5m0uaurq6ORx55RIAAQJPwyCOPRHV1deLmHjJkyLe6deuWlSAAANtKAQwA0MTcdNNNxxQXF7dN2twTJkyIqqoqAQIATUJVVVUifzmtuLi43a233uouYAAAtpkCGACgCWnVqlXhXnvtdVLS5l61alU8++yzAgQAmpTJkyfHqlWrEjf30KFDR7dq1apQggAAbAsFMABAE3LLLbccXlJS0jlpcz/44INRX18vQACgSamvr48HH3wwcXOXlJR0vummmw6VIAAA20IBDADQRGSz2cwBBxzw7aTNvWjRonjppZcECAA0SS+99FIsXrw4cXOPGDHiO9lsNiNBAAC2lgIYAKCJuOaaa/YuLy/vm7S5H3roocjlcgIEAJqkXC6XyLuAy8vL+1111VV7SRAAgK2lAAYAaCK+8pWvfDdpM8+bNy8WLlwoPACgSVu4cGG8+uqrrg8BAMgLCmAAgCbgsssuG1RZWblPkmbO5XIxfvx44QEAifDAAw8k7qklrVu33veSSy7pLz0AALaGAhgAoAkYNWrUCUmbefbs2bFs2TLhAQCJsGzZsnjllVcSN/cJJ5xwovQAANgaCmAAgF3sn//5nzt37NjxiCTN3NjYGA888IDwAIBEGT9+fDQ0NCRq5k6dOn1h9OjRHaQHAMCnpQAGANjFfvSjH30tk8kk6rps2rRpsWrVKuEBAImyatWqeOGFFxI1cyaTKfzpT386SnoAAHxaCmAAgF1o0KBBpX369Plqkmaur6+PCRMmCA8ASKQJEyZEXV1dombu27fvV/r27VssPQAAPg0FMADALnTZZZcdXlRUVJGkmadOnRpr164VHgCQSOvXr48pU6YkauaioqLK3/zmN0dIDwCAT0MBDACwi2Sz2cy+++57UpJmrqurc/cvAJB4jz76aOLuAt5///1PymazGekBAPBJFMAAALvI1VdfPbSsrKx3kmaeMmVKbNiwQXgAQKJt2LAhnn/++UTNXFZW1ueqq67aS3oAAHwSBTAAwC7y5S9/+bgkzVtfXx8TJ04UHACQCo8//nji7gL+0pe+dLzkAAD4JApgAIBdYPTo0R3atm07IkkzT5s2LdatWyc8ACAVPvzww5g+fXqiZm7fvv2I0aNHd5AeAABbogAGANgFfvrTn47KZDKFSZm3vr4+HnnkEcEBAKnyyCOPRH19fWLmzWQyhT/96U+/JjkAALZEAQwAsJN16tQp26dPn6OTNLO7fwGANFq3bl1MmzYtUTP36dPnmE6dOmWlBwDAx1EAAwDsZFddddUB2Wy2dVLmbWxsjEmTJgmOVOvYsWN06OCJmgD5aNKkSdHY2JiYebPZbOurrrrqAMkBAPBxFMAAADvZiBEjvp6keV988cVYtWqV4Ei1Ll26xIUXXhinnXZadO3a1UIA8siqVavipZdecj0JAEBqKIABAHaiM844o3tlZeXeSZk3l8vFxIkTBUdeyGQyMXjw4PjVr34VY8aMcUcwQB55/PHHI5fLJWbeysrKvc8444zukgMA4KMogAEAdqJTTjnlqxGRScq8CxYsiPfee09w5JVMJhN77713XHjhhTFmzJho3769pQCk3HvvvRcLFy5M1B9X/3NdCQAA/4cCGABgJ+nVq1ezXr16fTlJM3v3L/nsr0XwBRdcECeffHK0bdvWUgBSLGnXPb169fpyr169mkkOAIB/pAAGANhJrrjiioOLiopaJmXeBN4JAztEYWFhDB8+PC688MIYPXp0VFZWWgpACi1YsCCWLVuWmHmLiopaXnnllYdIDgCAf6QABgDYSYYPH/6VJM2btHfhwY5WVFQUI0aMiEsuuSRGjx4dLVu2tBSAFMnlcvH4448naub99tvvK5IDAOAfKYABAHaC0aNHd6isrByalHnXrl0bL7/8suDgI/y1CL744ovjhBNOiBYtWlgKQEq89NJLsW7dusTMW1lZudfo0aM7SA4AgL+lAAYA2AlOP/30o5J07fXMM89EQ0OD4GALiouL47DDDouxY8fGqFGjoqyszFIAEq6hoSGeeeaZJI1c8D/XmQAA8P8vEq0AAGDHymazmX79+n05KfPW1tbGlClTBAefUnFxcYwcOTIuvfTSGDVqVJSWlloKQII9//zzUVtbm5h5+/Xr9+VsNpuRHAAAf6UABgDYwX7zm9/sWVJS0jkp886YMSOqq6sFB1uppKQkRo4cGZdcckkcffTRUVJSYikACVRdXR0zZ85M0p8/na+44orBkgMA4K8UwAAAO9gXvvCFLyVl1lwuF08//bTQ4DNo3rx5HHXUUXHJJZfEyJEjI5vNWgpAwjz11FORy+USM++RRx75ZakBAPBXCmAAgB1oyJAhpZ07dz4iKfO+/vrrsWLFCsHBdlBeXh6jRo2KSy+9VBEMkDArVqyI119/PTHzdunS5fD+/ft79AQAABGhAAYA2KHGjh17aGFhYWJeCOruX9j+KioqYtSoUXHxxRfH4YcfHkVFRZYC4LpouyosLGz+H//xHwdLDQCACAUwAMAOteeeex6ZlFnXrl0b8+bNExrsIK1atYrjjz8+LrroohgxYkQUFPh2DKApmzdvXqxZsyYx8+61115HSg0AgAgFMADADnPMMce0bt269b5Jmfe5556LxsZGwcEO1qZNmxg9enRcfPHFimCAJqyxsTGee+65JP35MvyYY45pLTkAAPykAQBgBznzzDMPz2Qyibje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FpafffbZvaQFAJA+CmAAgE9p//3375+EOV9//XVhAXmjvLw8Ro0aFf/+7/8eI0eOjGw2aymA67FP6fOf//xAaQEApI8CGADgU+rRo8fuTX3G2traePvtt4UF5J2KiooYNWpUXHzxxXH44Yc3+XdvAum2ePHiRLySo1evXoOkBQCQPgpgAIBPqXXr1k3+DoklS5ZEQ0ODsIC81apVqzj++OPj4osvjhEjRkRBgW97gZ2voaEhlixZ0uTnbNOmjQIYACCFfCcMAPApDBkypLR58+a9m/qcb775prAAIqJ169YxevToGDt2rCIYcF32MZo3b95n0KBBpdICAEgX3wEDAHwKp556av9MJtPkr53eeustYQH8jTZt2sTo0aPjvPPOi+HDhyuCAddlfyOTyRT84Ac/+Jy0AADSxXe+AACfwuDBg5v84/Hq6+tj0aJFwgL4CJ06dYqTTz45/u3f/i323nvvyGQylgLsUIsXL07Eqzn23HPPgdICAEgXBTAAwKfQpUuXAU19xnfeeSfq6uqEBbAFnTt3jjFjxiiCgR2utrY23n333SRc53oPMABAyiiAAQA+hZYtW/Zv6jN6/DPAp9elS5cYM2ZMnHvuuTF48GALAfL2+iwJ17kAAGwdBTAAwCcYPnx4eUlJSeemPqfHPwNsvV69esVpp50W55xzTvTvrwMB8u/6rLS0tPPw4cPLpQUAkB4KYACAT/Ctb31rt4ho8s8IXbx4sbAAtlGfPn3irLPOinPOOSd22203CwG2i4T8gl7m29/+dj9pAQCkhwIYAOAT7L777k2+CVi7dm1s2LBBWACfUZ8+feLss8+OM888M3r27GkhwGfy4Ycfxrp165r8nAMHDlQAAwCkSJEVAABsWadOnZr8D8TefvttQQFsRwMGDIgBAwbEggULYvz48bF06VJLAbb5Oq1Vq1audwEA2GkUwAAAn6CyslIBDJCnBgwYEP3794958+bFQw89FO+++66lAFtlyZIlsddeezX1613PvgcASBEFMADAFnTq1CnbvHnzXk19ziVLlggLYAfJZDIxePDg2GOPPeLll1+OBx98MFauXGkxQGqu05o3b967Xbt2RatXr66XGABA8nkHMADAFowZM6ZnJpPJNuUZGxsbPZoUYCfIZDKx9957x4UXXhhjxoyJ9u3bWwrwiZYuXRqNjY1NesaCgoLsqaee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k8nE7NmzY+LEibFmzRoNAXif/VNSzJo161kTAwBongTAAAC70O233/7KOeecszU/P78022sdMGBAtG/f3tWu0My9+uqrMWnSpFi1apVmALyPjh07xgEHHJCIWhsbG6u/8Y1v/NXUAACaJwEwAMAutHLlyob169fP6tat2+hsrzWVSsXhhx8ekyZNMjhohubMmROTJ0+OJUuWaAbAh3D44YdHKpVKRK3r16+fVVFR0WhqAADNU54WAADsWq+++mpirts77LDDDAyamTfffDP+/d//PX7yk58IfwE+pFQqFSNGjEhMva+88sozpgYA0Hw5AQwAsIvddNNNz5166qnV+fn5rbO91m7dukX//v1j4cKFBgc5btmyZfHYY4/F/PnzNQPgIzrggAOic+fOiai1sbFxy4033jjL1AAAmi8BMADALrZy5cqG8vLyGT179vx0Euo9+uijBcCQw5YvXx7jxo0T/AJ8wv1SUpSXlz9TXl7eYGoAAM2XABgAYDeYMWPGUxdccEEiAuAhQ4ZE69ato7q62uAgh6xcuTImTJgQc+fOjUwmoyEAH1ObNm3i0EMPTUy9zz777FOmBgDQvPkGMADAbvDVr371lYaGhk1JqLWgoCCOOOIIQ4McsW7duvj5z38ed955Z8yZM0f4C/AJjRw5MvLz8xNRa0NDw8abbrrpVVMDAGjenAAGANgNKisrm1atWjW9T58+5ySh3qOPPjqefPJJQREk2Pr16+Oxxx6L2bNn+3cZYBdJpVIxatSoxNS7cuXKadXV1WmTAwBo3pwABgDYTaZNm5aY6/c6duwYAwYMMDRIoA0bNsSvf/3r+Nd//dd49dVXhb8Au9CAAQOiY8eOian36aefftLUAAAQAAMA7CZf+9rX5tTX11ckpd6jjjrK0CBBqqqq4v77749vf/vb8eKLL0ZTU5OmAOxiRx55ZGJqra+vX/eNb3zjdVMDAMAV0AAAu0ltbW16xYoVT++///6fT0K9hx56aLRt2zaqqqoMD7LYli1bYsqUKfHcc8/F9u3bNQRgN2nbtm0MGTIkMfUuX778qdraWtc/AwDgBDAAwO70xz/+cUJSas3Pz4/jjjvO0CBL1dTUxKOPPhq33XZb/OUvfxH+Auxmxx57bOTn5yel3Myvf/3rCaYGAECEABgAYLe66667llZXV89PSr1HH310tGjRwuAgi7wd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qATAAABZ4umnn968fPnyxF3xN3r06GjXrp0BAgBZqUOHDnH88ccnru5ly5ZNmD59+hYTBADgoxIAAwBkkbvvvvtPmUymKUk1FxYWxumnn254AEBWOvPMMxP3yYpMJtN41113/dH0AAD4OATAAABZ5Be/+MWatWvXTkta3UcccUT06tXLAAGArNK7d+847LDDEld3eXn5X+6///51JggAwMchAAYAyDIPP/zwn5JWcyqVijPPPNPwAICsMmbMmEilUomr+8EHH/yT6QEA8HEJgAEAsszXv/71NzZs2DAraXUPHDgwDj74YAMEALLCoEGDYsCAAYmru6KiYuatt966wAQBAPi4BMAAAFlo3Lhxv01i3WPGjIm8PFtMAGDvysvLizFjxiSy9j//+c+/NUEAAD7RflgLAACyz/XXXz+nqqrqr0mru1evXnHUUUcZIACwVx1zzDHRvXv3xNW9adOmV2666aa5JggAwCchAAYAyFJ/+tOf7k1i3WPGjInS0lIDBAD2ijZt2sRZZ52VyNofeOCBe00QAIBPSgAMAJClbrrpprlJPAVcXFwcZ555pgECAHvFWWedFS1btkxc3Zs2bXrl5ptvnmeCAAB8UgJgAIAsNm7cuF8lse5Ro0ZF7969DRAA2KP69OkTI0eOTGTtjz322K9MEACAXUEADACQxcaOHTu7qqrqb0mrO5VKxfnnnx+pVMoQAYA9tv/4/Oc/n8j9R2Vl5d+uueaav5kiAAC7ggAYACDLTZ069bdJrLtv374xZMgQAwQA9ojDDjsssTeQTJ48+TcmCADAriIABgDIcpdeeumLVVVVryax9s9//vNRXFxsiADAblVaWhrnn39+Imuvqqr66+WXX/6SKQIAsKsIgAEAEuChhx76WRLrLisri9NPP90AAYDd6qyzzoqSkpIklp753e9+91MTBABgVxIAAwAkwA033DB3w4YNs5JY+3HHHRd9+vQxRABgt+jbt28cddRRiay9oqJi1te//vU3TBEAgF1JAAwAkBA///nPfxoR6aTVnUql4vOf/3zk5dl6AgC7Vn5+flx00UWRSqWSWH76F7/4xX+bIgAAu5q3cAAACXHHHXe8tW7duulJrL13795xzDHHGCIAsEudcMIJ0b1790TWXl5e/pc77rjjLVMEAGBXEwADACTI3XfffW8mk2lKYu1nnXVWtG3b1hAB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onv37vEv//IvccABBzSrdWcymaYnnnji9s997nPPeAoAAODDEQADAJBYDz/88NJjjjlmY+/evY+KiGZzFKq0tDSGDx8eq1evjvXr13sQAHLcwIED45prrol27do1t6VnZsyY8YOzzjprqqcAAAA+PAEwAACJdv/99795zDHHVO6zzz5HRDMKgVu0aBGHHXZYtGzZMhYuXBjpdNrDAJBjCgoK4pxzzonzzz8/WrRo0dyWn37uuefuOuWUUyZ4EgAA4KMRAAMAkHi///3v5w8bNmxF3759j2lO10GnUqno27dvDB06NBYvXhxbtmzxMADkiJ49e8YNN9wQgwcPblbf+434x7XPU6ZM+fbpp58+2ZMAAAAfnQAYAICc8OCDDy4ZNmzYin79+jWrEDgionXr1nHEEUdEfX19LF261MMAkGCpVCpOOOGEuOKKK6JNmzbNbv07wt9vnXPOOX/xNAAAwMcjAAYAIGc89NBDS4YNG7a8X79+xza3EDg/Pz8OPvjg6NWrV8yfPz8aGho8EAAJU1JSEpdffnmccMIJkZ+f3+zWn8lkGp944olvffazn53maQAAgI9PAAwAQE556KGHlo4cOXJdnz59RqWa252ZEdG1a9cYNmxYLFu2LCorKz0QAAnRt2/fuO6662K//fZrluvPZDLpp59++rvnnHPO054GAAD4ZATAAADknD/96U+LDj300KX7779/s7sOOiKiuLg4jjzyyCgpKYk333wz0um0hwIgSxUUFMRnP/vZuPDCC6OkpKRZ9iCdTjc88sgjt5x//vnTPREAAPDJCYABAMhJDz/88NId3wQelUqlmt09mqlUKvr06RMHH3xwLFy4MLZt2+ahAMgynTt3jrFjx8bQoUOjGV5aERH/CH+feOKJ2y+88MLnPBEAALBrCIABAMhZDz300JIePXq8NmjQoGPz8vJaNMcetG3bNkaNGhVNTU2xZMkSDwVAFkilUjF69Oi48soro0OHDs22D01NTdt++9vf/stll132oqcCAAB2HQEwAAA5bdKkSeXdu3efM3jw4GYbAufn58eAAQOiV69esWDBgti+fbsHA2Avad26dVx66aVx/PHHR35+frPtQ2NjY/WvfvWrf7nuuute81QAAMCuJQAGACDnTZ48eW1jY+OMI4444uiCgoKS5tqHrl27xqhRo2Lbtm2xcuVKDwbAHpRKpWLUqFExduzY6NWrV7PuRX19/fo77rjjK9/61rcWejIAAGDXEwADANAsPP/881UbNmx45rjjjjuqsLCwrLn2obCwMAYNGhT77bdfLF68OGpraz0cALtZ+/bt44orrogTTzwxCgub9/uU2tralTfffPPVP/nJT1Z7MgAAYPcQAAMA0Gz87W9/27p27doZJ5xwwsjCwsK2zbkXnTp1ipEjR0Z1dbXTwAC70ciRI+Pqq6+OHj16NPte1NTULL/hhhuu/e1vf7vOkwEAALuPABgAgGbltdde2zpv3rynTznllKFFRUWdmnMvCgsL49BDD4399tsvFi1a5DQwwC709qnfk08+udmf+o2I2Lx587yLL774unHjxm30dAAAwO71fgFwat9zYsTOftC4LmLjq610DwCAxOrVq1fhs88++69du3Y9QTciGhoaYurUqTF58uRobGzUEICPqaCgIE499dQYPXq04HeH8vLyp4499tjvrly5skE3AABg9+swrDYKuuz8ZwJgAAByWuvWrfNeeumlm/fdd9+zdeMfVq9eHffff38sWbJEMwA+ov322y8uuugi1z2/w8KFC38/fPjwnzY0NGR0AwAA9gwBMAAAzd7zzz9/8aGHHnp1RKR0IyKTycTMmTPjz3/+c9TV1WkIwAcoKSmJ8847L0aMGBGplL9Kdki//PLL9xx77LEPagUAAOxZ7xcA+wYwAADNwn333Tfn+OOP39yrV6/DQwgcqVQqevfuHcOHD49169ZFRUWFhwTgPRxyyCExduzY6N+/v/B3h0wm0/jMM8/828knnzxONwAAYM97v28AC4ABAGg2fve7370xePDgJf369Ts6lUrl60hEcXFxjBgxInr06BFLly6N2tpaTQHYoUOHDvGFL3whzjzzzCguLtaQHZqammoeeOCBWz73uc9N1w0AANg7BMAAALDDww8/vKygoOC54cOHH1FQUFCqI//QrVu3OO6446K0tDQWL14cTU1NmgI0Wy1btoxzzjknLr300ujevbuGvENtbe2K22677arbbrvtDd0AAIC9RwAMAADv8Oyzz25avHjx0yeddNKQoqKiTjryD3l5edGnT58YOXJkbN26NVatWqUpQLNz+OGHx1e+8pUYMGBA5OXlacg7VFVV/e3CCy+8/oEHHvDdAAAA2MsEwAAA8C7z58+vefbZZ58+44wz+hcXF/fSkf/RsmXLGDJkSOyzzz6xdOnSqKmp0RQg53Xs2DG++MUvximnnBItW7bUkHdZt27dMyeffPI3Xn755W26AQAAe9/7BcCpfc+JETv7QeO6iI2vttI9AAByWmFhYer555//0sEHH3y5bvxfTU1N8fzzz8f48eOjurpaQ4Cc07p16zjzzDPjyCOPdOJ35zJ///vff3rMMcfc39DQkNEOAADIDh2G1UZBl53/TAAMAAARMWnSpM8cc8wxt6RSKdfg7ERNTU1MmTIlpk2bFg0NDRoCJF5hYWGccsopcdJJJ0VRUZGG7EQ6na6fOnXqd88555y/6AYAAGSX9wuAXQENAAAR8Yc//GHhfvvt98aAAQOOysvLkwS8S2FhYQwYMCCGDh0amzZtinXr1mkKkFiDBw+Oq666KoYOHRoFBQUashONjY1Vv//972/5whe+MEs3AAAg+/gGMAAAfAgTJkxYXV1dPf3II4/8VGFhYTsd+b9KS0vjsMMOi/79+8eaNWti8+bNmgIkRu/evePyyy+PU045JUpLSzXkPWzdunXxLbfccs33vve9hboBAADZyTeAAQDgI+jTp0+LJ5988us9evQ4TTfe3/z58+ORRx6JlStXagaQtXr16hXnnHNODBgwQDM+wKpVq5444YQTfrBy5Ur3/QMAQBbzDWAAAPgYnnnmmfOHDx9+fSqVytON95bJZGL27Nkxbty4qKio0BAga3Tu3DnOOuusGDp0aKRSKQ15/z/Lm2bNmvXDk08++THdAACA7OcbwAAA8DH85je/eX3//fd//cADDzzSd4HfWyqViu7du8cxxxwT7dq1i2XLlkV9fb3GAHtN27Zt49xzz42LL744evToIfz9AI2NjdUPPvjgLZ/97Gf/ohsAAJAMvgEMAAAf0/jx41dFxPOHHXbYiMLCwjIdeW95eXnRu3fvOOqoo6KgoCBWrlwZjY2NGgPsMcXFxXHKKafEl770pejbt2/k5bnA4YPU1tau+MEPfnD9LbfcMk83AAAgQf/94xvAAADwyQwePLjVo48++s1u3bqdpBsfTn19fTzzzDMxderU2LZtm4YAu01ZWVmceuqpceSRR0ZRkQsbPqyVK1c+/ulPf/pHixcvdm0DAAAkjG8AAwDALvLkk0+edeSRR96USqVcl/MhCYKB3eXtE7/HHnus4PcjyGQyDbNmzfoP3/sFAIDk8g1gAADYRX7/+98v6NGjx2uHHHLIyPz8fL8x+SEUFBREv3794qijjoq8vLxYtWqVq6GBT6Rly5ZxwgknxBVXXBEHHXRQFBQUaMqH1NDQsOG3v/3t1z7/+c8/oxsAAJBcroAGAIBd7Lzzzut4991339m2bdvBuvHR1NTUxLPPPhvTpk2LLVu2aAjwoZWVlcXxxx8fxxxzTBQXF2vIR1RVVfW3a6+99vZHHnlkg24AAECyuQIaAAB2g06dOhVMmzZtbN++fT8XESkd+WgaGhri+eefjyeffDI2bJBFAO/7522cdNJJccQRR0RhodvKPobMokWL/nTsscf+pLKyskk7AAAg+QTAAACwG/3hD38Ydfrpp99WUFDQRjc+unQ6Ha+++mpMnTo1Vq5cqSHAP/Xq1StOOeWUGDp0aOTl5WnIx9DY2Fg1YcKEOy666KKZugEAALlDAAwAALvZaaed1vbee+/9docOHUbqxse3fPnymDZtWrz88suRTqc1BJqhvLy8OOyww+L444+P3r17a8gnsHHjxue//OUvf3fSpElVugEAALlFAAwAAHtAYWFh6qmnnjpv+PDh16RSKXeUfgIbNmyIGTNmxHPPPRc1NTUaAs1AcXFxjBo1Ko4++ujo2LGjhnwCmUym4ZVXXvl/J5100kMNDQ0ZHQEAgNzzfgFwftuDoufOfpDeFlFb7p0VAAB8WOl0On7zm9+8Xlpa+uLgwYM/VVhYWKYrH09xcXEMGDAgjj322GjTpk2sXbs2amtrNQZyUIcOHeKMM86ISy+9NAYOHBjFxcWa8gnU1tau+slPfnLjxRdf/IybFAAAIHcVd2+MvNKd/8wJYAAA2A1OPPHENvfdd9+tnTp1Olo3PrnGxsb429/+Fs8++2wsWrRIQyAH9OvXL44++ugYNmxYFBQUaMguUFFR8cwXv/jFf5s+ffoW3QAAgNzmCmgAANhLHn744RNGjx799YKCgta6sWusX78+Zs6cGc8//3xUV1drCCRIaWlpHHnkkXHUUUdF586dNWQXaWxs3DJ16tS7PvvZz/5FNwAAoHkQAAMAwF50ySWXdP3+97//rXbt2g3VjV2nsbExXnvttXjuuedi/vz5GgJZbMCAATFq1KgYPHiw0767WFVV1atf//rXv/e73/1urW4AAEDzIQAGAIC9rF27dvlTp0699OCDD740lUrl68iutXz58nj++efj5ZdfjpqaGg2BLFBSUhLDhw+PI444Inr37q0hu1gmk2mcN2/efSeeeOJvq6urfewXAACaGQEwAABkia9//ev73Xjjjf9aWlraXzd2vXQ6HW+++WY899xz8dprr0VjY6OmwB5UUFAQgwcPjlGjRsUBBxwQeXl5mrIbVFdXL/zP//zPf/3BD36wRDcAAKB5EgADAEAWOfjgg1v9+c9/vrZ3795jIiKlI7tHZWVlvPjii/HCCy/EunXrNAR2o65du8bIkSPj8MMPj7Zt22rI7pNZunTpn88888z/t3jx4nrtAACA5ksADAAAWejuu+8eePHFF9/WqlUrd6PuZuXl5fHqq6/GSy+9FOvXr9cQ2AU6d+4cI0aMiGHDhkW3bt00ZDerqalZ9tvf/vbOm266aa5uAAAAAmAAAMhS/fr1K3r44Ycv79+//4WpVMpdqXvA8uXL46WXXoqXX345qqurNQQ+grKyshg+fHiMGDHCd333kEwmk164cOEfzj777F8sXbp0u44AAAARAmAAAMh6P/3pT4d97nOf+2bLli176Mae0dDQEHPnzo2//vWvMXfu3Ni+Xa4CO9OyZcsYNGhQDBs2LA455JAoKCjQlD2ktrZ21R//+Mc7rr322r/rBgAA8E4CYAAASIA+ffq0ePTRR69wGnjPS6fTsXTp0nj11VedDIaIaNu2bQwbNiyGDRsWffr0ibw8fyTtSZlMpuG11177+ZlnnvmnioqKRh0BAADeTQAMAAAJ8uMf//jQCy644JutWrXaRzf2vLdPBs+ePTvmzp0bdXV1mkKzUFZWFoMHD45hw4ZF//79Iz8/X1P2gpqammX333//nTfccINv/QIAAO9JAAwAAAnTrl27/HHjxp37qU996qq8vDwb870kk8nEihUrYu7cuTFnzpxYsWJFZDIZjSEnpFKp6Nu3bwwbNiwGDRoUHTt21JS9qKmpqfbVV1/92ZgxY/5cWVnZpCMAAMD7EQADAEBCffnLX+5x++23f7V9+/aH68bet2XLlnjjjTdizpw5MW/evKivr9cUEqVly5Zx8MEHx6BBg+KQQw6J0tJSTckCGzdufPG73/3uv//iF79YoxsAAMCHIQAGAIAEKywsTE2cOPGMkSNHXlNQUNBaR7JDXV1dvPnmm/HGG2/EG2+8EevXr9cUslKXLl3ioIMOioMOOigOOOCAKCoq0pQs0djYuGXmzJk/PvPMMyc2NDS4XgAAAPjQBMAAAJADjjzyyNY/+9nPrujbt++5EZGnI9mluro6Fi5cGPPnz4958+ZFZWWlprBXtGvXLg455JAYMGBA9O/fP1q39nsjWSj91ltv/fmqq676xaxZs6q1AwAA+KgEwAAAkEN++ctfjhgzZsyNrVq16q0b2SmdTsfKlStj0aJFsXDhwli8eHFs27ZNY9gtSkpKol+/ftG/f//Yf//9o1evXpGX53dEslVNTc3yRx999EdXXnnlK7oBAAB8XAJgAADIMd26dSt8+OGHPzd48ODL8vPzbdyzXCaTiTVr1sTChQtj0aJFsWjRotiyZYvG8LGUlZVF//79/xn6du/ePVKplMZkuaampprXXnvtV2PGjHmgoqKiUUcAAIBPQgAMAAA56rjjjiv7r//6r8tdC508mzdvjuXLl8eKFSti+fLlsXjx4qipqdEY/pfi4uLo169f9O7dO/bZZ5/Yd999o6ysTGMSJJPJpJcsWfLn66677pfTp0/3mx8AAMAuIQAGAIAc99Of/nTIueeee3NpaWlf3UimxsbGWLlyZSxdujSWLVsWy5cvj3Xr1kUmk9GcZiKVSkWXLl1in332iT59+kSfPn2iV69eUVBQoDkJtXXr1sUPPvjgj6699tq/6wYAALArCYABAKAZaNeuXf64cePOGTp06BUFBQWtdST56uvrY+XKlf88KbxixYpYu3ZtpNNpzUm4vLy86Nq1a+yzzz7//KdXr17RsmVLzckBjY2NW/7617/+4pxzznm0srKySUcAAIBdTQAMAADNyIknntjmnnvuuXzfffcdk0qlHB3MMdu3b481a9bEmjVrYu3atbF27dooLy+PDRs2CIazUF5eXnTs2DG6desWXbt2jW7dukW3bt2iR48eUVhYqEE5JpPJNC5ZsuRR1z0DAAC7mwAYAACaoa9+9av7Xnfdddd16NDhCN3IfY2Njf8MhNetWxfr1q2LioqKWLduXWzbtk2DdrPS0tLo3LnzP//p0qVLdO3aNbp27eoK52Ziw4YNM//rv/7rxz/60Y+W6wYAALC7CYABAKAZ++UvfznirLPOuq64uNj3gZupmpqaWL9+/T//qaioiMrKyqisrIxNmzZFY2OjJn2AgoKCaN++fbRr1y7at28fHTt2jC5dukSnTp2ic+fOUVxcrEnN1NatW98aP378PVdcccXLugEAAOwpAmAAAGjm2rVrl//ggw+eOWLEiCsLCwvb6gjvtHnz5n+GwZs2bYrKysqorq6OLVu2xJYtW6K6ujqqq6sjk8nk3NpTqVS0bt06WrduHWVlZdGmTZsoLS39X2Fvu3btok2bNh4U/peGhobKl1566efnnHPO+OrqavevAwAAe5QAGAAAiIiIoUOHFt97770XHHjggRfk5+c7ssiHlk6n/xkEV1dXR01Nzfv+k8lkora2NtLpdNTX10dTU1PU1dXt0u8U5+XlRcuWLSM/Pz+KiooiLy8vWrVqFalUKoqLi3f6T0lJSbRq1eqfgW9paWnk5eUZMB9aU1NTzYIFC/745S9/+Y+zZ8+u0REAAGBvEAADAAD/y2mnndb2rrvuurRPnz5n5+XlFeoIe9LbgfDbtm/f/r7XUBcUFESLFi3++b/fDnxhT8pkMg1LliwZd8stt/xq0qRJVToCAADsTQJgAABgp0477bS2d95554X777//5wTBAP9XJpNpWLhw4QO33nrrHwS/AABAtni/ADi/7UHRc2c/SG+LqC33/gcAAHLZokWL6u69995X0un0swcddFCnkpKS3roC8A8VFRUz/7//7/+77aKLLpq6aNGiOh0BAACyRXH3xsgr3fnPBMAAAEDMnDmz8u67736qqalpWr9+/Ypbt27dN5VKpXQGaG4ymUx6zZo1U+65555/Peeccx6cOXNmpa4AAADZRgAMAAB8KDNnzqz88Y9//Gw6nZ4uCAaak7eD37vvvvtfzz///McEvwAAQDYTAAMAAB+JIBhoLgS/AABAEgmAAQCAj+XtILisrOyFvn37diwuLu4VEYJgIBdkKioqnrv33nu/PWbMmEcEvwAAQJK8XwCc2vecGLGzHzSui9j4aivdAwAA/unqq6/u8ZWvfOX8Pn36nJWXl9dCR4CkSafT9UuXLh3/X//1Xw/84he/WKMjAABAEnUYVhsFXXb+MwEwAADwkZ1xxhntb7/99rMPPPDA8/Pz81vrCJDtmpqaqhcsWPDgd77znUcmTpzotC8AAJBoAmAAAGC3GD58eMkPf/jDzwwePPjioqKijjoCZJv6+voNr7322u9vvPHGx2fPnl2jIwAAQC4QAAMAALvV0KFDi++5556zDjnkkPOKioq66giwt9XV1a19/fXXH7z++uvHC34BAIBcIwAGAAD2iFatWuXdc889w0455ZTzO3bseJSOAHtYZsOGDbOmTJny4PXXX/9qbW1tWksAAIBcJAAGAAD2uH/913/tf/7555/dq1ev0/Ly8lroCLC7pNPp+pUrV05+4IEHHvnOd76zSEcAAIBcJwAGAAD2mjPOOKP97bfffvYBBxzw2YKCgjY6AuwqjY2NVW+++eafv/e97z06YcKETToCAAA0FwJgAABgrxs+fHjJ97///dGDBg0aU1paur+OAB9XdXX1wtdee+3Rr371q1Nfe+21Wh0BAACaGwEwAACQVb761a/ue8EFF3y6b9++ZxUUFLTWEeCDNDY2bnnrrbfG/+EPf5j4ox/9aLmOAAAAzZkAGAAAyEpDhw4t/sEPfnDy4MGDz27dunV/HQHerbq6+s2XX375weuuu+7ppUuXbtcRAAAAATAAAJDlCgsLU3ffffeQ0aNHn9G1a9fj8vLyinQFmq90Ol1XXl4+bcqUKROuvfbav+sIAADA/yYABgAAEqNPnz4t/v3f/33UyJEjz2rfvv2nIiKlK9AsZDZt2vTXF1544bGvfe1rzzntCwAA8N4EwAAAQCJddNFFXa6++uqTDzzwwLNbtmzZTUcg99TV1a1ZsGDBuJ/+9KdP3n///et0BAAA4IMJgAEAgETr1q1b4d13333k4YcffmqHDh2OyMvLK9QVSK50Ot2wcePGWbNmzZp8/fXXz6qoqGjUFQAAgA9PAAwAAOSMo48+uvWtt956/CGHHHJKu3btBkdEnq5AIqQrKytfmzdv3uQ777xz+owZM6q1BAAA4OMRAAMAADnpuOOOK/vGN75x/CGHHHJa27ZtB4bvBUO2yVRVVc2dN2/epO9///vTpk+fvkVLAAAAPjkBMAAAkPNuu+22vmedddZJffr0Oa5Vq1a9dQT2ntra2uXLly+f/uijjz51xx13vKUjAAAAu5YAGAAAaFa+9KUvdbv44ouP7t+//wlOBsMekamqqpq7cOHCv/z+97+fcd9995VrCQAAwO4jAAYAAJqtSy65pOtll112jDAYdrl0VVXVvIULF/7lV7/61bO/+93v1moJAADAniEABgAAiIirr766x/nnnz9q//33P7JNmzZDUqlUga7Ah5fJZBoqKyv/vnjx4uf+9Kc/zbr33ntX6woAAMCeJwAGAAB4l379+hV97WtfGzRy5MhRPXv2PLaoqKizrsD/VV9fv37VqlXPvPDCC8/9+7//+5zFixfX6woAAMDeJQAGAAB4H61bt8678847Bx599NFHde/efURpaen+4apomq/M1q1bF69Zs+bF5557btY3v/nNOdXV1WltAQAAyB4CYAAAgI9g8ODBrcaOHXvI8OHDD+vevfvw1q1bHxACYXJXprq6+s01a9a88sorr7z8k5/8ZN5rr71Wqy0AAADZSwAMAADwCVx//fX7nHHGGYf169dvePv27Yfm5+e31hWSrLGxsXrjxo2vvvXWWy+PHz/+lR//+McrdQUAACA5BMAAAAC70Je//OUe55xzzvA+ffoM7tix45CioqKuukI2q6+vX7t27doXFy9ePGfixImv3Xvvvat1BQAAILkEwAAAALvRl7/85R6f+cxnBvfr129Qly5dDm/ZsqVAmL2qrq5u7bp16wS+AAAAOUoADAAAsIe0atUq75prrtnn2GOPPXi//fY7uH379oeUlpb2TaVS+brDbpKuqalZtnHjxnlvvfXW3GeffXbef/3Xfy2vra1Naw0AAEBuEgADAADsRQceeGDLq6+++oAhQ4Yc3LNnz4Pbtm17sGuj+biampqqq6qqXi8vL583Z86ceb/85S/nvfjii1t1BgAAoPkQAAMAAGSZoUOHFn/xi1/cf9CgQQf26NHjwHbt2h3YqlWr3qlUKk932CFdU1OzvLKycsHq1asXzJkzZ8Gf//znJTNmzKjWGgAAgOZNAAwAAJAAxx13XNkFF1xw4MEHH3xA165dDywtLd23pKRkn1QqVag7uS2TyTRs27ZtRXV19dJ169YtfOONNxZOmDBh4YQJEzbpDgAAAO8mAAYAAEiw8847r+OJJ57Yp3///vt16dKlT5s2bfZr3bp1v/z8/GLdSZampqaa6urqxZs3b16ybt26pQsXLlzy9NNPL33ooYc26A4AAAAflgAYAAAgx7Rr1y7/kksu6TFkyJCe++67b89OnTr1Kisr61VcXNyzZcuW3VKpVL4u7R2ZTKaprq6uvKamZtWWLVtWVlRUrFy6dOnK2bNnr7r//vvXVFZWNukSAAAAn4QAGAAAoBnp1KlTwec+97luQ4cO7bnPPvv0aNeuXafWrVt3Li4u7tqyZcvORUVFnfLy8lro1MeTTqe319fXr6+rq6uoqalZW11dvb6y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AACAEgIwAAAAAAAAQAkBGAAAAAAAAKCEAAwAAAAAAABQQgAGAAAAAAAAKCEAAwAAAAAAAJQQgAEAAAAAAABKCMAAAAAAAAAAJQRgAAAAAAAAgBICMAAAAAAAAEAJARgAAAAAAACghAAMAAAAAAAAUEIABgAAAAAAACghAAMAAAAAAACUEIABAAAAAAAASgjAAAAAAAAAACUEYAAAAAAAAIASAjAAAAAAAABACQEYAAAAAAAAoIQADAAAAAAAAFBCAAYAAAAAAAAoIQADAAAAAAAAlBCAAQAAAAAAAEoIwAAAAAAAAAAlBGAAAAAAAACAEgIwAAAAAAAAQAkBGAAAAAAAAKCEAAwAAAAAAABQQgAGAAAAAAAAKCEAAwAAAAAAAJQQgAEAAAAAAABKCMAAAAAAAAAAJQRgAAAAAAAAgBICMAAAAAAAAEAJARgAAAAAAACghAAMAAAAAAAAUEIABgAAAAAAACghAAMAAAAAAACUEIABAAAAAAAASgjAAAAAAAAAACUEYAAAAAAAAIASAjAAAAAAAABACQEYAAAAAAAAoIQADAAAAAAAAFBCAAYAAAAAAAAoIQADAAAAAAAAlBCAAQAAAAAAAEoIwAAAAAAAAAAlBGAAAAAAAACAEgIwAAAAAAAAQAkBGAAAAAAAAKCEAAwAAAAAAABQQgAGAAAAAAAAKCEAAwAAAAAAAJQQgAEAAAAAAABKCMAAAAAAAAAAJQRgAAAAAAAAgBICMAAAAAAAAEAJARgAAAAAAACghAAMAAAAAAAAUEIABgAAAAAAACghAAMAAAAAAACUEIABAAAAAAAASgjAAAAAAAAAACUEYAAAAAAAAIASAjAAAAAAAABACQEYAAAAAAAAoIQADAAAAAAAAFBCAAYAAAAAAAAoIQADAAAAAAAAlBCAAQAAAAAAAEoIwAAAAAAAAAAlBGAAAAAAAACAEgIwAAAAAAAAQAkBGAAAAAAAAKCEAAwAAAAAAABQQgAGAAAAAAAAKCEAAwAAAAAAAJQQgAEAAAAAAABKCMAAAAAAAAAAJQRgAAAAAAAAgBICMAAAAAAAAEAJARgAAAAAAACghAAMAAAAAAAAUEIABgAAAAAAACghAAMAAAAAAACUEIABAAAAAAAASgjAAAAAAAAAACUEYAAAAAAAAIASAjAAAAAAAABACQEYAAAAAAAAoIQADAAAAAAAAFBCAAYAAAAAAAAoIQADAAAAAAAAlBCAAQAAAAAAAEoIwAAAAAAAAAAlBGAAAAAAAACAEgIwAAAAAAAAQAkBGAAAAAAAAKCEAAwAAAAAAABQQgAGAAAAAAAAKCEAAwAAAAAAAJQQgAEAAAAAAABKCMAAAAAAAAAAJQRgAAAAAAAAgBICMAAAAAAAAEAJARgAAAAAAACghAAMAAAAAAAAUEIABgAAAAAAACghAAMAAAAAAACUEIABAAAAAAAASgjAAAAAAAAAACUEYAAAAAAAAIASAjAAAAAAAABACQEYAAAAAAAAoIQADAAAAAAAAFBCAAYAAAAAAAAoIQADAAAAAAAAlBCAAQAAAAAAAEoIwAAAAAAAAAAlBGAAAAAAAACAEgIwAAAAAAAAQAkBGAAAAAAAAKCEAAwAAAAAAABQQgAGAAAAAAAAKCEAAwAAAAAAAJQQgAEAAAAAAABKCMAAAAAAAAAAJQRgAAAAAAAAgBICMAAAAAAAAEAJARgAAAAAAACghAAMAAAAAAAAUEIABgAAAAAAACghAAMAAAAAAACUEIABAAAAAAAASgjAAAAAAAAAACUEYAAAAAAAAIASAjAAAAAAAABACQEYAAAAAAAAoIQADAAAAAAAAFBCAAYAAAAAAAAoIQADAAAAAAAAlBCAAQAAAAAAAEoIwAAAAAAAAAAlBGAAAAAAAACAEgIwAAAAAAAAQAkBGAAAAAAAAKCEAAwAAAAAAABQQgAGAAAAAAAAKCEAAwAAAAAAAJQQgAEAAAAAAABKCMAAAAAAAAAAJQRgAAAAAAAAgBICMAAAAAAAAEAJARgAAAAAAACghAAMAAAAAAAAUEIABgAAAAAAACghAAMAAAAAAACUEIABAAAAAAAASgjAAAAAAAAAACUEYAAAAAAAAIASAjAAAAAAAABACQEYAAAAAAAAoIQADAAAAAAAAFBCAAYAAAAAAAAoIQADAAAAAAAAlBCAAQAAAAAAAEoIwAAAAAAAAAAlBGAAAAAAAACAEgIwAAAAAAAAQAkBGAAAAAAAAKCEAAwAAAAAAABQQgAGAAAAAAAAKCEAAwAAAAAAAJQQgAEAAAAAAABKCMAAAAAAAAAAJQRgAAAAAAAAgBICMAAAAAAAAEAJARgAAAAAAACghAAMAAAAAAAAUEIABgAAAAAAACghAAMAAAAAAACUEIABAAAAAAAASgjAAAAAAAAAACUEYAAAAAAAAIASAjAAAAAAAABACQEYAAAAAAAAoIQADAAAAAAAAFBCAAYAAAAAAAAoIQADAAAAAAAAlBCAAQAAAAAAAEoIwAAAAAAAAAAlBGAAAAAAAACAEgIwAAAAAAAAQAkBGAAAAAAAAKCEAAwAAAAAAABQQgAGAAAAAAAAKCEAAwAAAAAAAJQQgAEAAAAAAABKCMAAAAAAAAAAJQRgAAAAAAAAgBICMAAAAAAAAEAJARgAAAAAAACghAAMAAAAAAAAUEIABgAAAAAAACghAAMAAAAAAACUEIABAAAAAAAASgjAAAAAAAAAACUEYAAAAAAAAIASAjAAAAAAAABACQEYAAAAAAAAoIQADAAAAAAAAFBCAAYAAAAAAAAoMY3JP//9K8My551lzpAk293a7QAAAAAAAAD8iIw3r+SL7TpPxuSt4/ibJJuz20QDBgAAAAAAAHhzrJPp6NvHYcyyjLl7dJTPbl/Jp6sPLufSsM+5ec7q5YOrF0OeP/SVaAAAAAAAAIA3weH7u6zfm79dWDIMSw6225w785vsx3XyzasOby5ssz69c4sAAAAAAAAAr9n69C6bC9sT93a7rKdnORin5Otxynzi1JQcfiwCAwAAAAAAALxO69O7HH68TaaT98cp85R8vbp3Nfszv8q0LHn7xMF1sjk/ZzUPmZ/MmWefhAYAAAAAAAD4oayPdjn7223Gn7x6ZrXPnetX8mBKkpv3cufDd/Pufn5FL56SzcVtNheT3dNt8tQlAwAAAAAAAHyv1sm0ySv/9XtsNWZ3I/lHkgzHi7/4XY7WYz5yiwAAAAAAAAA/Ivtcv/3nPEyS1fHa42t5+vNLyX7JoRsCAAAAAAAAePPt1/nbV3/KvePn1Xc371/NYxEYAAAAAAAA4M0yTHk2rvNo2WdzvHZqzN9v/SF3vju3evng/at5fPDLPDu1yuGyZHSVAAAAAAAAAK/XOGe4ueSvZ4e8M8xZbVe5ceuPufvy3Oqkw4+v5emDX+fuuTlLhhwsEYIBAAAAAAAAXpclGR8OuXP0TR4cPM/9z/+SRyfNDf/1TZezOp/87KdjzizJZkhO7edMy/w/nAUAAAAAAADg/zaMWcZkP8/ZLsmLacr2/MV8+cnvs/tP5/4FmLjAq1ifcioAAAAASUVORK5CYII=';
/**
 * 动画模板的 presetClass 取值。
 *
 * PowerPoint 的 `presetClass` 只有 `entr` / `emph` / `exit` / `path` 四类，
 * 与效果类别 `in` / `attention` / `out` / `path` 一一对应。注册表在核对
 * 「映射条目的 type」与「模板的 presetClass」是否一致时必须经由这个枚举，
 * 不许直接写字符串比较（D-12 / 计划 02-04）。
 */
var PRESET_CLASS;
(function (PRESET_CLASS) {
    PRESET_CLASS["ENTR"] = "entr";
    PRESET_CLASS["EXIT"] = "exit";
    PRESET_CLASS["EMPH"] = "emph";
    PRESET_CLASS["PATH"] = "path";
})(PRESET_CLASS || (PRESET_CLASS = {}));

/**
 * PptxGenJS: Utility Methods
 */
/**
 * Translates any type of `x`/`y`/`w`/`h` prop to EMU
 * - guaranteed to return a result regardless of undefined, null, etc. (0)
 * - {number} - 12800 (EMU)
 * - {number} - 0.5 (inches)
 * - {string} - "75%"
 * @param {number|string} size - numeric ("5.5") or percentage ("90%")
 * @param {'X' | 'Y'} xyDir - direction
 * @param {PresLayout} layout - presentation layout
 * @returns {number} calculated size
 */
function getSmartParseNumber(size, xyDir, layout) {
    // FIRST: Convert string numeric value if reqd
    if (typeof size === 'string' && !isNaN(Number(size)))
        size = Number(size);
    // CASE 1: Number in inches
    // Assume any number less than 100 is inches
    if (typeof size === 'number' && size < 100)
        return inch2Emu(size);
    // CASE 2: Number is already converted to something other than inches
    // Assume any number greater than 100 sure isnt inches! Just return it (assume value is EMU already).
    if (typeof size === 'number' && size >= 100)
        return size;
    // CASE 3: Percentage (ex: '50%')
    if (typeof size === 'string' && size.includes('%')) {
        if (xyDir && xyDir === 'X')
            return Math.round((parseFloat(size) / 100) * layout.width);
        if (xyDir && xyDir === 'Y')
            return Math.round((parseFloat(size) / 100) * layout.height);
        // Default: Assume width (x/cx)
        return Math.round((parseFloat(size) / 100) * layout.width);
    }
    // LAST: Default value
    return 0;
}
/**
 * Basic UUID Generator Adapted
 * @link https://stackoverflow.com/questions/105034/create-guid-uuid-in-javascript#answer-2117523
 * @param {string} uuidFormat - UUID format
 * @returns {string} UUID
 */
function getUuid(uuidFormat) {
    return uuidFormat.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}
/**
 * OMML 数学元素的**良构切片**模式（不带标志位，便于复用）。
 *
 * OMML 有两个顶层元素名，而且**前缀相同**：
 *   - `<m:oMathPara>` —— 整行（display）公式，内部才包住 `<m:oMath>`；
 *   - `<m:oMath>`     —— 行内（inline）公式。
 *
 * 所以**绝不能**写成 `<m:oMath[^>]*>`：那样 `<m:oMathPara …>` 会被当成
 * `<m:oMath>`（`[^>]*` 把 "Para …" 一并吃掉），切片在内层的 `</m:oMath>`
 * 就停下，得到一段「开头有 `<m:oMathPara>`、结尾没有 `</m:oMathPara>`」的
 * **不闭合**片段 —— 再塞进 `<a14:m>`，整页幻灯片 XML 就不是良构的了。
 *
 * 这里靠两点保证切片平衡：
 *   1. 分支按名字从长到短排列，先试 `oMathPara`；
 *   2. 元素名后必须紧跟空白 / `/` / `>`（名字边界），`oMath` 分支再也不会
 *      把 `oMathPara` 吞掉。
 */
const MATH_ELEMENT_PATTERN = '<m:oMathPara(?=[\\s/>])[^>]*>[\\s\\S]*?<\\/m:oMathPara>|<m:oMath(?=[\\s/>])[^>]*>[\\s\\S]*?<\\/m:oMath>';
/**
 * 判断一段文本是不是**开闭配平**的数学元素。
 *
 * @param {string} fragment 待判定的片段
 * @returns {boolean} 是完整的 `<m:oMathPara>` 或 `<m:oMath>` 时为 true
 */
function isBalancedMathElement(fragment) {
    if (fragment.startsWith('<m:oMathPara') && fragment.endsWith('</m:oMathPara>'))
        return true;
    return fragment.startsWith('<m:oMath') && fragment.endsWith('</m:oMath>');
}
/**
 * Replace special XML characters with HTML-encoded strings
 * @param {string} xml - XML string to encode
 * @returns {string} escaped XML
 */
function encodeXmlEntities(xml) {
    // NOTE: Dont use short-circuit eval here as value c/b "0" (zero) etc.!
    if (typeof xml === 'undefined' || xml === null)
        return '';
    // Split the string by math elements (<m:oMath> / <m:oMathPara>) to preserve math content
    const parts = xml.toString().split(new RegExp('(' + MATH_ELEMENT_PATTERN + ')', 'g'));
    // Process only the parts that are not inside math tags
    const str = parts
        .map((part, index) => {
        // Odd indices are the math content that should not be encoded
        if (index % 2 === 1 && isBalancedMathElement(part)) {
            return part;
        }
        // Even indices are outside math tags and should be encoded
        return part
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    })
        .join('');
    return str;
}
/**
 * Convert inches into EMU
 * @param {number|string} inches - as string or number
 * @returns {number} EMU value
 */
function inch2Emu(inches) {
    // NOTE: Provide Caller Safety: Numbers may get conv<->conv during flight, so be kind and do some simple checks to ensure inches were passed
    // Any value over 100 damn sure isnt inches, so lets assume its in EMU already, therefore, just return the same value
    if (typeof inches === 'number' && inches > 100)
        return inches;
    if (typeof inches === 'string')
        inches = Number(inches.replace(/in*/gi, ''));
    return Math.round(EMU * inches);
}
/**
 * Convert `pt` into points (using `ONEPT`)
 * @param {number|string} pt
 * @returns {number} value in points (`ONEPT`)
 */
function valToPts(pt) {
    const points = Number(pt) || 0;
    return isNaN(points) ? 0 : Math.round(points * ONEPT);
}
/**
 * Convert degrees (0..360) to PowerPoint `rot` value
 * @param {number} d degrees
 * @returns {number} calculated `rot` value
 */
function convertRotationDegrees(d) {
    d || (d = 0);
    return Math.round((d > 360 ? d - 360 : d) * 60000);
}
/**
 * Converts component value to hex value
 * @param {number} c - component color
 * @returns {string} hex string
 */
function componentToHex(c) {
    const hex = c.toString(16);
    return hex.length === 1 ? `0${hex}` : hex;
}
/**
 * Converts RGB colors from css selectors to Hex for Presentation colors
 * @param {number} r - red value
 * @param {number} g - green value
 * @param {number} b - blue value
 * @returns {string} XML string
 */
function rgbToHex(r, g, b) {
    return (componentToHex(r) + componentToHex(g) + componentToHex(b)).toUpperCase();
}
/**  TODO: FUTURE: TODO-4.0:
 * @date 2022-04-10
 * @tldr this s/b a private method with all current calls switched to `genXmlColorSelection()`
 * @desc lots of code calls this method
 * @example [gen-charts.tx] `strXml += '<a:solidFill>' + createColorElement(seriesColor, `<a:alpha val="${Math.round(opts.chartColorsOpacity * 1000)}"/>`) + '</a:solidFill>'`
 * Thi sis wrong. We s/b calling `genXmlColorSelection()` instead as it returns `<a:solidfill>BLAH</a:solidFill>`!!
 */
/**
 * Create either a `a:schemeClr` - (scheme color) or `a:srgbClr` (hexa representation).
 * @param {string|SCHEME_COLORS} colorStr - hexa representation (eg. "FFFF00") or a scheme color constant (eg. pptx.SchemeColor.ACCENT1)
 * @param {string} innerElements - additional elements that adjust the color and are enclosed by the color element
 * @returns {string} XML string
 */
function createColorElement(colorStr, innerElements) {
    let colorVal = (colorStr || '').replace('#', '');
    if (!REGEX_HEX_COLOR.test(colorVal) &&
        colorVal !== SchemeColor.background1 &&
        colorVal !== SchemeColor.background2 &&
        colorVal !== SchemeColor.text1 &&
        colorVal !== SchemeColor.text2 &&
        colorVal !== SchemeColor.accent1 &&
        colorVal !== SchemeColor.accent2 &&
        colorVal !== SchemeColor.accent3 &&
        colorVal !== SchemeColor.accent4 &&
        colorVal !== SchemeColor.accent5 &&
        colorVal !== SchemeColor.accent6) {
        console.warn(`"${colorVal}" is not a valid scheme color or hex RGB! "${DEF_FONT_COLOR}" used instead. Only provide 6-digit RGB or 'pptx.SchemeColor' values!`);
        colorVal = DEF_FONT_COLOR;
    }
    const tagName = REGEX_HEX_COLOR.test(colorVal) ? 'srgbClr' : 'schemeClr';
    const colorAttr = `val="${REGEX_HEX_COLOR.test(colorVal) ? colorVal.toUpperCase() : colorVal}"`;
    return innerElements
        ? `<a:${tagName} ${colorAttr}>${innerElements}</a:${tagName}>`
        : `<a:${tagName} ${colorAttr}/>`;
}
/**
 * Creates `a:glow` element
 * @param {TextGlowProps} options glow properties
 * @param {TextGlowProps} defaults defaults for unspecified properties in `opts`
 * @see http://officeopenxml.com/drwSp-effects.php
 * { size: 8, color: 'FFFFFF', opacity: 0.75 };
 */
function createGlowElement(options, defaults) {
    let strXml = '';
    const opts = { ...defaults, ...options };
    const size = Math.round(opts.size * ONEPT);
    const { color } = opts;
    const opacity = Math.round(opts.opacity * 100000);
    strXml += `<a:glow rad="${size}">`;
    strXml += createColorElement(color, `<a:alpha val="${opacity}"/>`);
    strXml += '</a:glow>';
    return strXml;
}
/**
 * Create color selection
 * @param {Color | ShapeFillProps | ShapeLineProps} props fill props
 * @returns XML string
 */
function genXmlColorSelection(props) {
    let fillType = 'solid';
    let colorVal = '';
    let internalElements = '';
    let outText = '';
    if (props) {
        if (typeof props === 'string')
            colorVal = props;
        else {
            if (props.type)
                fillType = props.type;
            if (props.color)
                colorVal = props.color;
            if (props.alpha) {
                internalElements += `<a:alpha val="${Math.round((100 - props.alpha) * 1000)}"/>`;
            } // DEPRECATED: @deprecated v3.3.0
            if (props.transparency) {
                internalElements += `<a:alpha val="${Math.round((100 - props.transparency) * 1000)}"/>`;
            }
        }
        switch (fillType) {
            case 'solid':
                outText += `<a:solidFill>${createColorElement(colorVal, internalElements)}</a:solidFill>`;
                break;
            default: // @note need a statement as having only "break" is removed by rollup, then tiggers "no-default" js-linter
                outText += '';
                break;
        }
    }
    return outText;
}
/**
 * Get a new rel ID (rId) for charts, media, etc.
 * @param {PresSlide} target - the slide to use
 * @returns {number} count of all current rels plus 1 for the caller to use as its "rId"
 */
function getNewRelId(target) {
    return target._rels.length + target._relsChart.length + target._relsMedia.length + 1;
}
/**
 * Checks shadow options passed by user and performs corrections if needed.
 * @param {ShadowProps} ShadowProps - shadow options
 */
function correctShadowOptions(ShadowProps) {
    if (!ShadowProps || typeof ShadowProps !== 'object') {
        // console.warn("`shadow` options must be an object. Ex: `{shadow: {type:'none'}}`")
        return;
    }
    // OPT: `type`
    if (ShadowProps.type !== 'outer' && ShadowProps.type !== 'inner' && ShadowProps.type !== 'none') {
        console.warn('Warning: shadow.type options are `outer`, `inner` or `none`.');
        ShadowProps.type = 'outer';
    }
    // OPT: `angle`
    if (ShadowProps.angle) {
        // A: REALITY-CHECK
        if (isNaN(Number(ShadowProps.angle)) || ShadowProps.angle < 0 || ShadowProps.angle > 359) {
            console.warn('Warning: shadow.angle can only be 0-359');
            ShadowProps.angle = 270;
        }
        // B: ROBUST: Cast any type of valid arg to int: '12', 12.3, etc. -> 12
        ShadowProps.angle = Math.round(Number(ShadowProps.angle));
    }
    // OPT: `opacity`
    if (ShadowProps.opacity) {
        // A: REALITY-CHECK
        if (isNaN(Number(ShadowProps.opacity)) || ShadowProps.opacity < 0 || ShadowProps.opacity > 1) {
            console.warn('Warning: shadow.opacity can only be 0-1');
            ShadowProps.opacity = 0.75;
        }
        // B: ROBUST: Cast any type of valid arg to int: '12', 12.3, etc. -> 12
        ShadowProps.opacity = Number(ShadowProps.opacity);
    }
    // OPT: `color`
    if (ShadowProps.color) {
        // INCORRECT FORMAT
        if (ShadowProps.color.startsWith('#')) {
            console.warn('Warning: shadow.color should not include hash (#) character, , e.g. "FF0000"');
            ShadowProps.color = ShadowProps.color.replace('#', '');
        }
    }
    return ShadowProps;
}
// STEP 6: 新增函数 - 解析包含数学公式的文本
function parseMixedText(text) {
    const result = [];
    const mathRegex = new RegExp('(' + MATH_ELEMENT_PATTERN + ')', 'g');
    let lastIndex = 0;
    let match;
    while ((match = mathRegex.exec(text)) !== null) {
        // 添加前面的普通文本
        if (match.index > lastIndex) {
            result.push({
                type: 'text',
                content: text.slice(lastIndex, match.index),
            });
        }
        // 添加数学公式标签
        result.push({
            type: 'math',
            content: match[1],
        });
        lastIndex = match.index + match[0].length;
    }
    // 添加最后剩余的文本
    if (lastIndex < text.length) {
        result.push({
            type: 'text',
            content: text.slice(lastIndex),
        });
    }
    return result;
}

/**
 * PptxGenJS: Table Generation
 */
/**
 * Break cell text into lines based upon table column width (e.g.: Magic Happens Here(tm))
 * @param {TableCell} cell - table cell
 * @param {number} colWidth - table column width (inches)
 * @return {TableRow[]} - cell's text objects grouped into lines
 */
function parseTextToLines(cell, colWidth, verbose) {
    // FYI: CPL = Width / (font-size / font-constant)
    // FYI: CHAR:2.3, colWidth:10, fontSize:12 => CPL=138, (actual chars per line in PPT)=145 [14.5 CPI]
    // FYI: CHAR:2.3, colWidth:7 , fontSize:12 => CPL= 97, (actual chars per line in PPT)=100 [14.3 CPI]
    // FYI: CHAR:2.3, colWidth:9 , fontSize:16 => CPL= 96, (actual chars per line in PPT)=84  [ 9.3 CPI]
    const FOCO = 2.3 + (cell.options?.autoPageCharWeight ? cell.options.autoPageCharWeight : 0); // Character Constant
    const CPL = Math.floor((colWidth / ONEPT) * EMU) /
        ((cell.options?.fontSize ? cell.options.fontSize : DEF_FONT_SIZE) / FOCO); // Chars-Per-Line
    const parsedLines = [];
    let inputCells = [];
    const inputLines1 = [];
    const inputLines2 = [];
    /*
          if (cell.options && cell.options.autoPageCharWeight) {
              let CHR1 = 2.3 + (cell.options && cell.options.autoPageCharWeight ? cell.options.autoPageCharWeight : 0) // Character Constant
              let CPL1 = ((colWidth / ONEPT) * EMU) / ((cell.options && cell.options.fontSize ? cell.options.fontSize : DEF_FONT_SIZE) / CHR1) // Chars-Per-Line
              void(`cell.options.autoPageCharWeight: '${cell.options.autoPageCharWeight}' => CPL: ${CPL1}`)
              let CHR2 = 2.3 + 0
              let CPL2 = ((colWidth / ONEPT) * EMU) / ((cell.options && cell.options.fontSize ? cell.options.fontSize : DEF_FONT_SIZE) / CHR2) // Chars-Per-Line
              void(`cell.options.autoPageCharWeight: '0' => CPL: ${CPL2}`)
          }
      */
    /**
     * EX INPUTS: `cell.text`
     * - string....: "Account Name Column"
     * - object....: { text:"Account Name Column" }
     * - object[]..: [{ text:"Account Name", options:{ bold:true } }, { text:" Column" }]
     * - object[]..: [{ text:"Account Name", options:{ breakLine:true } }, { text:"Input" }]
     */
    /**
     * EX OUTPUTS:
     * - string....: [{ text:"Account Name Column" }]
     * - object....: [{ text:"Account Name Column" }]
     * - object[]..: [{ text:"Account Name", options:{ breakLine:true } }, { text:"Input" }]
     * - object[]..: [{ text:"Account Name", options:{ breakLine:true } }, { text:"Input" }]
     */
    // STEP 1: Ensure inputCells is an array of TableCells
    if (Array.isArray(cell.text)) {
        inputCells = cell.text;
    }
    else if (typeof cell.text === 'number' || typeof cell.text === 'string') {
        const txt = cell.text.toString().trim();
        inputCells.push({ _type: SLIDE_OBJECT_TYPES.tablecell, text: txt.length === 0 ? ' ' : txt });
    }
    else if (cell.text && String(cell.text).trim().length === 0) {
        // 兜底：cell.text 可能是其他可字符串化的值
        inputCells.push({ _type: SLIDE_OBJECT_TYPES.tablecell, text: ' ' });
    }
    if (verbose) {
        void('[1/4] inputCells');
        inputCells.forEach((cell, idx) => {
            void(`[1/4] [${idx + 1}] cell: ${JSON.stringify(cell)}`);
        });
        // void('...............................................\n\n')
    }
    // STEP 2: Group table cells into lines based on "\n" or `breakLine` prop
    /**
     * - EX: `[{ text:"Input Output" }, { text:"Extra" }]`                       == 1 line
     * - EX: `[{ text:"Input" }, { text:"Output", options:{ breakLine:true } }]` == 1 line
     * - EX: `[{ text:"Input\nOutput" }]`                                        == 2 lines
     * - EX: `[{ text:"Input", options:{ breakLine:true } }, { text:"Output" }]` == 2 lines
     */
    let newLine = [];
    inputCells.forEach((cell) => {
        // (this is always true, we just constructed them above, but we need to tell typescript b/c type is still string||Cell[])
        if (typeof cell.text === 'string') {
            if (cell.text.split('\n').length > 1) {
                cell.text.split('\n').forEach((textLine) => {
                    newLine.push({
                        _type: SLIDE_OBJECT_TYPES.tablecell,
                        text: textLine,
                        options: { ...cell.options, ...{ breakLine: true } },
                    });
                });
            }
            else {
                newLine.push({
                    _type: SLIDE_OBJECT_TYPES.tablecell,
                    text: cell.text.trim(),
                    options: cell.options,
                });
            }
            if (cell.options?.breakLine) {
                if (verbose)
                    void(`inputCells: new line > ${JSON.stringify(newLine)}`);
                inputLines1.push(newLine);
                newLine = [];
            }
        }
        // Flush buffer
        if (newLine.length > 0) {
            inputLines1.push(newLine);
            newLine = [];
        }
    });
    if (verbose) {
        void(`[2/4] inputLines1 (${inputLines1.length})`);
        inputLines1.forEach((line, idx) => {
            void(`[2/4] [${idx + 1}] line: ${JSON.stringify(line)}`);
        });
        // void('...............................................\n\n')
    }
    // STEP 3: Tokenize every text object into words (then it's really easy to assemble lines below without having to break text, add its `options`, etc.)
    inputLines1.forEach((line) => {
        line.forEach((cell) => {
            const lineCells = [];
            const cellTextStr = typeof cell.text === 'string' ? cell.text : ''; // force convert to string (compiled JS is better with this than a cast)
            const lineWords = cellTextStr.split(' ');
            lineWords.forEach((word, idx) => {
                const cellProps = { ...cell.options };
                // IMPORTANT: Handle `breakLine` prop - we cannot apply to each word - only apply to very last word!
                if (cellProps?.breakLine)
                    cellProps.breakLine = idx + 1 === lineWords.length;
                lineCells.push({
                    _type: SLIDE_OBJECT_TYPES.tablecell,
                    text: word + (idx + 1 < lineWords.length ? ' ' : ''),
                    options: cellProps,
                });
            });
            inputLines2.push(lineCells);
        });
    });
    if (verbose) {
        void(`[3/4] inputLines2 (${inputLines2.length})`);
        inputLines2.forEach((line) => {
            void(`[3/4] line: ${JSON.stringify(line)}`);
        });
        // void('...............................................\n\n')
    }
    // STEP 4: Group cells/words into lines based upon space consumed by word letters
    inputLines2.forEach((line) => {
        let lineCells = [];
        let strCurrLine = '';
        line.forEach((word) => {
            // A: create new line when horizontal space is exhausted
            // NOTE: `word.text` may be a number (per `TableCell.text` type) - it has no `.length`
            const wordLen = typeof word.text === 'number' ? 0 : word.text.length;
            if (strCurrLine.length + wordLen > CPL) {
                // if (verbose) void(`STEP 4: New line added: (${strCurrLine.length} + ${word.text.length} > ${CPL})`);
                parsedLines.push(lineCells);
                lineCells = [];
                strCurrLine = '';
            }
            // B: add current word to line cells
            lineCells.push(word);
            // C: add current word to `strCurrLine` which we use to keep track of line's char length
            strCurrLine += typeof word.text === 'string' ? word.text : '';
        });
        // Flush buffer: Only create a line when there's text to avoid empty row
        if (lineCells.length > 0)
            parsedLines.push(lineCells);
    });
    if (verbose) {
        void(`[4/4] parsedLines (${parsedLines.length})`);
        parsedLines.forEach((line, idx) => {
            void(`[4/4] [Line ${idx + 1}]:\n${JSON.stringify(line)}`);
        });
        void('...............................................\n\n');
    }
    // Done:
    return parsedLines;
}
/**
 * Takes an array of table rows and breaks into an array of slides, which contain the calculated amount of table rows that fit on that slide
 * @param {TableCell[][]} tableRows - table rows
 * @param {TableToSlidesProps} tableProps - table2slides properties
 * @param {PresLayout} presLayout - presentation layout
 * @param {SlideLayout} masterSlide - master slide
 * @return {TableRowSlide[]} array of table rows
 */
function getSlidesForTableRows(tableRows = [], tableProps = {}, presLayout, masterSlide) {
    let arrInchMargins = DEF_SLIDE_MARGIN_IN;
    let emuSlideTabW = EMU * 1;
    let emuSlideTabH = EMU * 1;
    let emuTabCurrH = 0;
    let numCols = 0;
    const tableRowSlides = [];
    const tablePropX = getSmartParseNumber(tableProps.x, 'X', presLayout);
    const tablePropY = getSmartParseNumber(tableProps.y, 'Y', presLayout);
    const tablePropW = getSmartParseNumber(tableProps.w, 'X', presLayout);
    const tablePropH = getSmartParseNumber(tableProps.h, 'Y', presLayout);
    let tableCalcW = tablePropW;
    function calcCellMargins(cell, tableProps) {
        let topEmu = 0;
        let btmEmu = 0;
        const margin = cell.options.margin;
        const tableMargin = tableProps.margin;
        if (margin && margin[0] >= 1) {
            // 旧版以 pt 为单位
            if (margin[0] && valToPts(margin[0]) > topEmu)
                topEmu = valToPts(margin[0]);
            else if (tableMargin?.[0] && valToPts(tableMargin[0]) > topEmu) {
                topEmu = valToPts(tableMargin[0]);
            }
            if (margin[2] && valToPts(margin[2]) > btmEmu)
                btmEmu = valToPts(margin[2]);
            else if (tableMargin?.[2] && valToPts(tableMargin[2]) > btmEmu) {
                btmEmu = valToPts(tableMargin[2]);
            }
        }
        else {
            if (margin?.[0] && inch2Emu(margin[0]) > topEmu)
                topEmu = inch2Emu(margin[0]);
            else if (tableMargin?.[0] && inch2Emu(tableMargin[0]) > topEmu) {
                topEmu = inch2Emu(tableMargin[0]);
            }
            if (margin?.[2] && inch2Emu(margin[2]) > btmEmu)
                btmEmu = inch2Emu(margin[2]);
            else if (tableMargin?.[2] && inch2Emu(tableMargin[2]) > btmEmu) {
                btmEmu = inch2Emu(tableMargin[2]);
            }
        }
        return { topEmu, btmEmu };
    }
    function calcSlideTabH() {
        let emuStartY = 0;
        if (tableRowSlides.length === 0)
            emuStartY = tablePropY || inch2Emu(arrInchMargins[0]);
        if (tableRowSlides.length > 0) {
            emuStartY = inch2Emu(tableProps.autoPageSlideStartY || tableProps.newSlideStartY || arrInchMargins[0]);
        }
        emuSlideTabH = (tablePropH || presLayout.height) - emuStartY - inch2Emu(arrInchMargins[2]);
        // void(`| startY .......................................... = ${(emuStartY / EMU).toFixed(1)}`)
        // void(`| emuSlideTabH .................................... = ${(emuSlideTabH / EMU).toFixed(1)}`)
        if (tableRowSlides.length > 1) {
            // D: RULE: Use margins for starting point after the initial Slide, not `opt.y` (ISSUE #43, ISSUE #47, ISSUE #48)
            if (typeof tableProps.autoPageSlideStartY === 'number') {
                emuSlideTabH =
                    (tablePropH || presLayout.height) -
                        inch2Emu(tableProps.autoPageSlideStartY + arrInchMargins[2]);
            }
            else if (typeof tableProps.newSlideStartY === 'number') {
                // @deprecated v3.3.0
                emuSlideTabH =
                    (tablePropH || presLayout.height) -
                        inch2Emu(tableProps.newSlideStartY + arrInchMargins[2]);
            }
            else if (tablePropY) {
                emuSlideTabH =
                    (tablePropH || presLayout.height) -
                        inch2Emu((tablePropY / EMU < arrInchMargins[0] ? tablePropY / EMU : arrInchMargins[0]) +
                            arrInchMargins[2]);
                // Use whichever is greater: area between margins or the table H provided (dont shrink usable area - the whole point of over-riding Y on paging is to *increase* usable space)
                if (emuSlideTabH < tablePropH)
                    emuSlideTabH = tablePropH;
            }
        }
    }
    if (tableProps.verbose) {
        void('[[VERBOSE MODE]]');
        void('|-- TABLE PROPS --------------------------------------------------------|');
        void(`| presLayout.width ................................ = ${(presLayout.width / EMU).toFixed(1)}`);
        void(`| presLayout.height ............................... = ${(presLayout.height / EMU).toFixed(1)}`);
        void(`| tableProps.x .................................... = ${typeof tableProps.x === 'number' ? (tableProps.x / EMU).toFixed(1) : tableProps.x}`);
        void(`| tableProps.y .................................... = ${typeof tableProps.y === 'number' ? (tableProps.y / EMU).toFixed(1) : tableProps.y}`);
        void(`| tableProps.w .................................... = ${typeof tableProps.w === 'number' ? (tableProps.w / EMU).toFixed(1) : tableProps.w}`);
        void(`| tableProps.h .................................... = ${typeof tableProps.h === 'number' ? (tableProps.h / EMU).toFixed(1) : tableProps.h}`);
        void(`| tableProps.slideMargin .......................... = ${tableProps.slideMargin ? String(tableProps.slideMargin) : ''}`);
        void(`| tableProps.margin ............................... = ${String(tableProps.margin)}`);
        void(`| tableProps.colW ................................. = ${String(tableProps.colW)}`);
        void(`| tableProps.autoPageSlideStartY .................. = ${tableProps.autoPageSlideStartY}`);
        void(`| tableProps.autoPageCharWeight ................... = ${tableProps.autoPageCharWeight}`);
        void('|-- CALCULATIONS -------------------------------------------------------|');
        void(`| tablePropX ...................................... = ${tablePropX / EMU}`);
        void(`| tablePropY ...................................... = ${tablePropY / EMU}`);
        void(`| tablePropW ...................................... = ${tablePropW / EMU}`);
        void(`| tablePropH ...................................... = ${tablePropH / EMU}`);
        void(`| tableCalcW ...................................... = ${tableCalcW / EMU}`);
    }
    // STEP 1: Calculate margins
    {
        // Important: Use default size as zero cell margin is causing our tables to be too large and touch bottom of slide!
        if (!tableProps.slideMargin && tableProps.slideMargin !== 0) {
            tableProps.slideMargin = DEF_SLIDE_MARGIN_IN[0];
        }
        if (typeof masterSlide?._margin !== 'undefined') {
            if (Array.isArray(masterSlide._margin))
                arrInchMargins = masterSlide._margin;
            else if (!isNaN(Number(masterSlide._margin))) {
                arrInchMargins = [
                    Number(masterSlide._margin),
                    Number(masterSlide._margin),
                    Number(masterSlide._margin),
                    Number(masterSlide._margin),
                ];
            }
        }
        else if (tableProps.slideMargin || tableProps.slideMargin === 0) {
            if (Array.isArray(tableProps.slideMargin))
                arrInchMargins = tableProps.slideMargin;
            else if (!isNaN(tableProps.slideMargin)) {
                arrInchMargins = [
                    tableProps.slideMargin,
                    tableProps.slideMargin,
                    tableProps.slideMargin,
                    tableProps.slideMargin,
                ];
            }
        }
        if (tableProps.verbose) {
            void(`| arrInchMargins .................................. = [${arrInchMargins.join(', ')}]`);
        }
    }
    // STEP 2: Calculate number of columns
    {
        // NOTE: Cells may have a colspan, so merely taking the length of the [0] (or any other) row is not
        // ....: sufficient to determine column count. Therefore, check each cell for a colspan and total cols as reqd
        const firstRow = tableRows[0] || [];
        firstRow.forEach((cell) => {
            cell || (cell = { _type: SLIDE_OBJECT_TYPES.tablecell });
            const cellOpts = cell.options || null;
            numCols += Number(cellOpts?.colspan ? cellOpts.colspan : 1);
        });
        if (tableProps.verbose) {
            void(`| numCols ......................................... = ${numCols}`);
        }
    }
    // STEP 3: Calculate width using tableProps.colW if possible
    if (!tablePropW && tableProps.colW) {
        tableCalcW = Array.isArray(tableProps.colW)
            ? tableProps.colW.reduce((p, n) => p + n) * EMU
            : tableProps.colW * numCols || 0;
        if (tableProps.verbose) {
            void(`| tableCalcW ...................................... = ${tableCalcW / EMU}`);
        }
    }
    // STEP 4: Calculate usable width now that total usable space is known (`emuSlideTabW`)
    {
        emuSlideTabW =
            tableCalcW ||
                inch2Emu((tablePropX ? tablePropX / EMU : arrInchMargins[1]) + arrInchMargins[3]);
        if (tableProps.verbose) {
            void(`| emuSlideTabW .................................... = ${(emuSlideTabW / EMU).toFixed(1)}`);
        }
    }
    // STEP 5: Calculate column widths if not provided (emuSlideTabW will be used below to determine lines-per-col)
    if (!tableProps.colW || !Array.isArray(tableProps.colW)) {
        if (tableProps.colW && !isNaN(Number(tableProps.colW))) {
            const arrColW = [];
            const firstRow = tableRows[0] || [];
            firstRow.forEach(() => arrColW.push(tableProps.colW));
            tableProps.colW = [];
            arrColW.forEach((val) => {
                if (Array.isArray(tableProps.colW))
                    tableProps.colW.push(val);
            });
        }
        else {
            // No column widths provided? Then distribute cols.
            tableProps.colW = [];
            for (let iCol = 0; iCol < numCols; iCol++) {
                tableProps.colW.push(emuSlideTabW / EMU / numCols);
            }
        }
    }
    // STEP 6: **MAIN** Iterate over rows, add table content, create new slides as rows overflow
    let newTableRowSlide = { rows: [] };
    tableRows.forEach((row, iRow) => {
        // A: Row variables
        const rowCellLines = [];
        let maxCellMarTopEmu = 0;
        let maxCellMarBtmEmu = 0;
        // B: Create new row in data model, calc `maxCellMar*`
        let currTableRow = [];
        row.forEach((cell) => {
            currTableRow.push({
                _type: SLIDE_OBJECT_TYPES.tablecell,
                text: [],
                options: cell.options,
            });
            /** FUTURE: DEPRECATED:
             * - Backwards-Compat: Oops! Discovered we were still using points for cell margin before v3.8.0 (UGH!)
             * - We cant introduce a breaking change before v4.0, so...
             */
            const { topEmu, btmEmu } = calcCellMargins(cell, tableProps);
            if (topEmu > maxCellMarTopEmu)
                maxCellMarTopEmu = topEmu;
            if (btmEmu > maxCellMarBtmEmu)
                maxCellMarBtmEmu = btmEmu;
        });
        // C: Calc usable vertical space/table height. Set default value first, adjust below when necessary.
        calcSlideTabH();
        emuTabCurrH += maxCellMarTopEmu + maxCellMarBtmEmu; // Start row height with margins
        if (tableProps.verbose && iRow === 0) {
            void(`| SLIDE [${tableRowSlides.length}]: emuSlideTabH ...... = ${(emuSlideTabH / EMU).toFixed(1)} `);
        }
        // D: --==[[ BUILD DATA SET ]]==-- (iterate over cells: split text into lines[], set `lineHeight`)
        row.forEach((cell, iCell) => {
            const newCell = {
                _type: SLIDE_OBJECT_TYPES.tablecell,
                _lines: null,
                _lineHeight: inch2Emu(((cell.options?.fontSize
                    ? cell.options.fontSize
                    : tableProps.fontSize
                        ? tableProps.fontSize
                        : DEF_FONT_SIZE) *
                    (LINEH_MODIFIER +
                        (tableProps.autoPageLineWeight ? tableProps.autoPageLineWeight : 0))) /
                    100),
                text: [],
                options: cell.options,
            };
            // E-1: Exempt cells with `rowspan` from increasing lineHeight (or we could create a new slide when unecessary!)
            if (newCell.options.rowspan)
                newCell._lineHeight = 0;
            // E-2: The parseTextToLines method uses `autoPageCharWeight`, so inherit from table options
            newCell.options.autoPageCharWeight = tableProps.autoPageCharWeight
                ? tableProps.autoPageCharWeight
                : null;
            // E-3: **MAIN** Parse cell contents into lines based upon col width, font, etc
            let totalColW = tableProps.colW[iCell];
            if (cell.options.colspan && Array.isArray(tableProps.colW)) {
                totalColW = tableProps.colW
                    .filter((_cell, idx) => idx >= iCell && idx < idx + cell.options.colspan)
                    .reduce((prev, curr) => prev + curr);
            }
            // E-4: Create lines based upon available column width
            newCell._lines = parseTextToLines(cell, totalColW, false);
            // E-5: Add cell to array
            rowCellLines.push(newCell);
        });
        /** E: --==[[ PAGE DATA SET ]]==--
         * Add text one-line-a-time to this row's cells until: lines are exhausted OR table height limit is hit
         *
         * Design:
         * - Building cells L-to-R/loop style wont work as one could be 100 lines and another 1 line
         * - Therefore, build the whole row, one-line-at-a-time, across each table columns
         * - Then, when the vertical size limit is hit is by any of the cells, make a new slide and continue adding any remaining lines
         *
         * Implementation:
         * - `rowCellLines` is an array of cells, one for each column in the table, with each cell containing an array of lines
         *
         * Sample Data:
         * - `rowCellLines` ..: [ TableCell, TableCell, TableCell ]
         * - `TableCell` .....: { _type: 'tablecell', _lines: TableCell[], _lineHeight: 10 }
         * - `_lines` ........: [ {_type: 'tablecell', text: 'cell-1,line-1', options: {…}}, {_type: 'tablecell', text: 'cell-1,line-2', options: {…}} }
         * - `_lines` is TableCell[] (the 1-N words in the line)
         * {
         *    _lines: [{ text:'cell-1,line-1' }, { text:'cell-1,line-2' }],                                                     // TOTAL-CELL-HEIGHT = 2
         *    _lines: [{ text:'cell-2,line-1' }, { text:'cell-2,line-2' }],                                                     // TOTAL-CELL-HEIGHT = 2
         *    _lines: [{ text:'cell-3,line-1' }, { text:'cell-3,line-2' }, { text:'cell-3,line-3' }, { text:'cell-3,line-4' }], // TOTAL-CELL-HEIGHT = 4
         * }
         *
         * Example: 2 rows, with the firstrow overflowing onto a new slide
         * SLIDE 1:
         *  |--------|--------|--------|--------|
         *  | line-1 | line-1 | line-1 | line-1 |
         *  |        |        | line-2 |        |
         *  |        |        | line-3 |        |
         *  |--------|--------|--------|--------|
         *
         * SLIDE 2:
         *  |--------|--------|--------|--------|
         *  |        |        | line-4 |        |
         *  |--------|--------|--------|--------|
         *  | line-1 | line-1 | line-1 | line-1 |
         *  |--------|--------|--------|--------|
         */
        if (tableProps.verbose) {
            void(`\n| SLIDE [${tableRowSlides.length}]: ROW [${iRow}]: START...`);
        }
        let currCellIdx = 0;
        let emuLineMaxH = 0;
        let isDone = false;
        while (!isDone) {
            const srcCell = rowCellLines[currCellIdx];
            let tgtCell = currTableRow[currCellIdx]; // NOTE: may be redefined below (a new row may be created, thus changing this value)
            // 1: calc emuLineMaxH
            for (const cell of rowCellLines) {
                if (cell._lineHeight >= emuLineMaxH)
                    emuLineMaxH = cell._lineHeight;
            }
            // 2: create a new slide if there is insufficient room for the current row
            if (emuTabCurrH + emuLineMaxH > emuSlideTabH) {
                if (tableProps.verbose) {
                    void('\n|-----------------------------------------------------------------------|');
                    // prettier-ignore
                    void(`|-- NEW SLIDE CREATED (currTabH+currLineH > maxH) => ${(emuTabCurrH / EMU).toFixed(2)} + ${(srcCell._lineHeight / EMU).toFixed(2)} > ${emuSlideTabH / EMU}`);
                    void('|-----------------------------------------------------------------------|\n\n');
                }
                // A: add current row slide or it will be lost (only if it has rows and text)
                if (currTableRow.length > 0 &&
                    currTableRow
                        .map((cell) => (typeof cell.text === 'number' ? 0 : cell.text.length))
                        .reduce((p, n) => p + n) > 0) {
                    newTableRowSlide.rows.push(currTableRow);
                }
                // B: add current slide to Slides array
                tableRowSlides.push(newTableRowSlide);
                // C: reset working/curr slide to hold rows as they're created
                const newRows = [];
                newTableRowSlide = { rows: newRows };
                // D: reset working/curr row
                currTableRow = [];
                for (const cell of row) {
                    currTableRow.push({
                        _type: SLIDE_OBJECT_TYPES.tablecell,
                        text: [],
                        options: cell.options,
                    });
                }
                // E: Calc usable vertical space/table height now as we may still be in the same row and code above ("C: Calc usable vertical space/table height.") calc may now be invalid
                calcSlideTabH();
                emuTabCurrH += maxCellMarTopEmu + maxCellMarBtmEmu; // Start row height with margins
                if (tableProps.verbose) {
                    void(`| SLIDE [${tableRowSlides.length}]: emuSlideTabH ...... = ${(emuSlideTabH / EMU).toFixed(1)} `);
                }
                // F: reset current table height for this new Slide
                emuTabCurrH = 0;
                // G: handle repeat headers option /or/ Add new empty row to continue current lines into
                if ((tableProps.addHeaderToEach || tableProps.autoPageRepeatHeader) &&
                    tableProps._arrObjTabHeadRows) {
                    for (const row of tableProps._arrObjTabHeadRows) {
                        const newHeadRow = [...row];
                        const maxLineHeight = row.reduce((max, cell) => (cell._lineHeight > max ? cell._lineHeight : max), 0);
                        newTableRowSlide.rows.push(newHeadRow);
                        emuTabCurrH += maxLineHeight;
                    }
                }
                // WIP: NEW: TEST THIS!!
                tgtCell = currTableRow[currCellIdx];
            }
            // 3: set array of words that comprise this line
            const currLine = srcCell._lines.shift();
            // 4: create new line by adding all words from curr line (or add empty if there are no words to avoid "needs repair" issue triggered when cells have null content)
            if (Array.isArray(tgtCell.text)) {
                if (currLine)
                    tgtCell.text = tgtCell.text.concat(currLine);
                else if (tgtCell.text.length === 0) {
                    tgtCell.text = tgtCell.text.concat({ _type: SLIDE_OBJECT_TYPES.tablecell, text: '' });
                }
                // IMPORTANT: ^^^ add empty if there are no words to avoid "needs repair" issue triggered when cells have null content
            }
            // 5: increase table height by the curr line height (if we're on the last column)
            if (currCellIdx === rowCellLines.length - 1)
                emuTabCurrH += emuLineMaxH;
            // 6: advance column/cell index (or circle back to first one to continue adding lines)
            currCellIdx = currCellIdx < rowCellLines.length - 1 ? currCellIdx + 1 : 0;
            // 7: done?
            const brent = rowCellLines
                .map((cell) => cell._lines.length)
                .reduce((prev, next) => prev + next);
            if (brent === 0)
                isDone = true;
        }
        // F: Flush/capture row buffer before it resets at the top of this loop
        if (currTableRow.length > 0)
            newTableRowSlide.rows.push(currTableRow);
        if (tableProps.verbose) {
            void(`- SLIDE [${tableRowSlides.length}]: ROW [${iRow}]: ...COMPLETE ...... emuTabCurrH = ${(emuTabCurrH / EMU).toFixed(2)} ( emuSlideTabH = ${(emuSlideTabH / EMU).toFixed(2)} )`);
        }
    });
    // STEP 7: Flush buffer / add final slide
    tableRowSlides.push(newTableRowSlide);
    if (tableProps.verbose) {
        void('\n|================================================|');
        void(`| FINAL: tableRowSlides.length = ${tableRowSlides.length}`);
        tableRowSlides.forEach((slide) => {
            void(slide);
        });
        void('|================================================|\n\n');
    }
    // LAST:
    return tableRowSlides;
}
/**
 * Reproduces an HTML table as a PowerPoint table - including column widths, style, etc. - creates 1 or more slides as needed
 * @param {PptxGenJS} pptx - pptxgenjs instance
 * @param {string} tabEleId - HTMLElementID of the table
 * @param {ITableToSlidesOpts} options - array of options (e.g.: tabsize)
 * @param {SlideLayout} masterSlide - masterSlide
 */
function genTableToSlides(pptx, tabEleId, options = {}, masterSlide) {
    const opts = options || {};
    opts.slideMargin = opts.slideMargin || opts.slideMargin === 0 ? opts.slideMargin : 0.5;
    let emuSlideTabW = opts.w || pptx.presLayout.width;
    const arrObjTabHeadRows = [];
    const arrObjTabBodyRows = [];
    const arrObjTabFootRows = [];
    const arrColW = [];
    const arrTabColW = [];
    let arrInchMargins = [0.5, 0.5, 0.5, 0.5]; // TRBL-style
    let intTabW = 0;
    // REALITY-CHECK:
    if (!document.getElementById(tabEleId)) {
        throw new Error(`tableToSlides: Table ID "${tabEleId}" does not exist!`);
    }
    // STEP 1: Set margins
    if (masterSlide?._margin) {
        if (Array.isArray(masterSlide._margin))
            arrInchMargins = masterSlide._margin;
        else if (!isNaN(masterSlide._margin)) {
            arrInchMargins = [
                masterSlide._margin,
                masterSlide._margin,
                masterSlide._margin,
                masterSlide._margin,
            ];
        }
        opts.slideMargin = arrInchMargins;
    }
    else if (opts?.slideMargin) {
        if (Array.isArray(opts.slideMargin))
            arrInchMargins = opts.slideMargin;
        else if (!isNaN(opts.slideMargin)) {
            arrInchMargins = [opts.slideMargin, opts.slideMargin, opts.slideMargin, opts.slideMargin];
        }
    }
    emuSlideTabW =
        (opts.w ? inch2Emu(opts.w) : pptx.presLayout.width) -
            inch2Emu(arrInchMargins[1] + arrInchMargins[3]);
    if (opts.verbose) {
        void('[[VERBOSE MODE]]');
        void('|-- `tableToSlides` ----------------------------------------------------|');
        void(`| tableProps.h .................................... = ${opts.h}`);
        void(`| tableProps.w .................................... = ${opts.w}`);
        void(`| pptx.presLayout.width ........................... = ${(pptx.presLayout.width / EMU).toFixed(1)}`);
        void(`| pptx.presLayout.height .......................... = ${(pptx.presLayout.height / EMU).toFixed(1)}`);
        void(`| emuSlideTabW .................................... = ${(emuSlideTabW / EMU).toFixed(1)}`);
    }
    // STEP 2: Grab table col widths - just find the first availble row, either thead/tbody/tfoot, others may have colspans, who cares, we only need col widths from 1
    let firstRowCells = document.querySelectorAll(`#${tabEleId} tr:first-child th`);
    if (firstRowCells.length === 0) {
        firstRowCells = document.querySelectorAll(`#${tabEleId} tr:first-child td`);
    }
    firstRowCells.forEach((cell) => {
        if (cell.getAttribute('colspan')) {
            // Guesstimate (divide evenly) col widths
            // NOTE: both j$query and vanilla selectors return {0} when table is not visible)
            for (let idxc = 0; idxc < Number(cell.getAttribute('colspan')); idxc++) {
                arrTabColW.push(Math.round(cell.offsetWidth / Number(cell.getAttribute('colspan'))));
            }
        }
        else {
            arrTabColW.push(cell.offsetWidth);
        }
    });
    arrTabColW.forEach((colW) => {
        intTabW += colW;
    });
    // STEP 3: Calc/Set column widths by using same column width percent from HTML table
    arrTabColW.forEach((colW, idxW) => {
        const intCalcWidth = Number(((Number(emuSlideTabW) * ((colW / intTabW) * 100)) / 100 / EMU).toFixed(2));
        let intMinWidth = 0;
        const colSelectorMin = document.querySelector(`#${tabEleId} thead tr:first-child th:nth-child(${idxW + 1})`);
        if (colSelectorMin)
            intMinWidth = Number(colSelectorMin.getAttribute('data-pptx-min-width'));
        const colSelectorSet = document.querySelector(`#${tabEleId} thead tr:first-child th:nth-child(${idxW + 1})`);
        if (colSelectorSet)
            intMinWidth = Number(colSelectorSet.getAttribute('data-pptx-width'));
        arrColW.push((intMinWidth > intCalcWidth ? intMinWidth : intCalcWidth));
    });
    if (opts.verbose) {
        void(`| arrColW ......................................... = [${arrColW.join(', ')}]`);
    }
    // STEP 4: Iterate over each table element and create data arrays (text and opts)
    // NOTE: We create 3 arrays instead of one so we can loop over body then show header/footer rows on first and last page
    const tableParts = ['thead', 'tbody', 'tfoot'];
    tableParts.forEach((part) => {
        document.querySelectorAll(`#${tabEleId} ${part} tr`).forEach((row) => {
            const arrObjTabCells = [];
            Array.from(row.cells).forEach((cell) => {
                // A: Get RGB text/bkgd colors
                const arrRGB1 = window
                    .getComputedStyle(cell)
                    .getPropertyValue('color')
                    .replace(/\s+/gi, '')
                    .replace('rgba(', '')
                    .replace('rgb(', '')
                    .replace(')', '')
                    .split(',');
                let arrRGB2 = window
                    .getComputedStyle(cell)
                    .getPropertyValue('background-color')
                    .replace(/\s+/gi, '')
                    .replace('rgba(', '')
                    .replace('rgb(', '')
                    .replace(')', '')
                    .split(',');
                if (
                // NOTE: (ISSUE#57): Default for unstyled tables is black bkgd, so use white instead
                window.getComputedStyle(cell).getPropertyValue('background-color') ===
                    'rgba(0, 0, 0, 0)' ||
                    window.getComputedStyle(cell).getPropertyValue('transparent')) {
                    arrRGB2 = ['255', '255', '255'];
                }
                // B: Create option object
                const cellOpts = {
                    align: null,
                    bold: !!(window.getComputedStyle(cell).getPropertyValue('font-weight') === 'bold' ||
                        Number(window.getComputedStyle(cell).getPropertyValue('font-weight')) >= 500),
                    border: null,
                    color: rgbToHex(Number(arrRGB1[0]), Number(arrRGB1[1]), Number(arrRGB1[2])),
                    fill: { color: rgbToHex(Number(arrRGB2[0]), Number(arrRGB2[1]), Number(arrRGB2[2])) },
                    fontFace: (window.getComputedStyle(cell).getPropertyValue('font-family') || '')
                        .split(',')[0]
                        .replace(/"/g, '')
                        .replace('inherit', '')
                        .replace('initial', '') || null,
                    fontSize: Number(window.getComputedStyle(cell).getPropertyValue('font-size').replace(/[a-z]/gi, '')),
                    margin: null,
                    colspan: Number(cell.getAttribute('colspan')) || null,
                    rowspan: Number(cell.getAttribute('rowspan')) || null,
                    valign: null,
                };
                if (['left', 'center', 'right', 'start', 'end'].includes(window.getComputedStyle(cell).getPropertyValue('text-align'))) {
                    const align = window
                        .getComputedStyle(cell)
                        .getPropertyValue('text-align')
                        .replace('start', 'left')
                        .replace('end', 'right');
                    cellOpts.align =
                        align === 'center'
                            ? 'center'
                            : align === 'left'
                                ? 'left'
                                : align === 'right'
                                    ? 'right'
                                    : null;
                }
                if (['top', 'middle', 'bottom'].includes(window.getComputedStyle(cell).getPropertyValue('vertical-align'))) {
                    const valign = window.getComputedStyle(cell).getPropertyValue('vertical-align');
                    cellOpts.valign =
                        valign === 'top'
                            ? 'top'
                            : valign === 'middle'
                                ? 'middle'
                                : valign === 'bottom'
                                    ? 'bottom'
                                    : null;
                }
                // C: Add padding [margin] (if any)
                // NOTE: Margins translate: px->pt 1:1 (e.g.: a 20px padded cell looks the same in PPTX as 20pt Text Inset/Padding)
                if (window.getComputedStyle(cell).getPropertyValue('padding-left')) {
                    cellOpts.margin = [0, 0, 0, 0];
                    const sidesPad = ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'];
                    sidesPad.forEach((val, idxs) => {
                        cellOpts.margin[idxs] = Math.round(Number(window.getComputedStyle(cell).getPropertyValue(val).replace(/\D/gi, '')));
                    });
                }
                // D: Add border (if any)
                if (window.getComputedStyle(cell).getPropertyValue('border-top-width') ||
                    window.getComputedStyle(cell).getPropertyValue('border-right-width') ||
                    window.getComputedStyle(cell).getPropertyValue('border-bottom-width') ||
                    window.getComputedStyle(cell).getPropertyValue('border-left-width')) {
                    cellOpts.border = [null, null, null, null];
                    const sidesBor = ['top', 'right', 'bottom', 'left'];
                    sidesBor.forEach((val, idxb) => {
                        const intBorderW = Math.round(Number(window
                            .getComputedStyle(cell)
                            .getPropertyValue(`border-${val}-width`)
                            .replace('px', '')));
                        let arrRGB = [];
                        arrRGB = window
                            .getComputedStyle(cell)
                            .getPropertyValue(`border-${val}-color`)
                            .replace(/\s+/gi, '')
                            .replace('rgba(', '')
                            .replace('rgb(', '')
                            .replace(')', '')
                            .split(',');
                        const strBorderC = rgbToHex(Number(arrRGB[0]), Number(arrRGB[1]), Number(arrRGB[2]));
                        cellOpts.border[idxb] = { pt: intBorderW, color: strBorderC };
                    });
                }
                // LAST: Add cell
                arrObjTabCells.push({
                    _type: SLIDE_OBJECT_TYPES.tablecell,
                    text: cell.innerText, // `innerText` returns <br> as "\n", so linebreak etc. work later!
                    options: cellOpts,
                });
            });
            switch (part) {
                case 'thead':
                    arrObjTabHeadRows.push(arrObjTabCells);
                    break;
                case 'tbody':
                    arrObjTabBodyRows.push(arrObjTabCells);
                    break;
                case 'tfoot':
                    arrObjTabFootRows.push(arrObjTabCells);
                    break;
                default:
                    void(`table parsing: unexpected table part: ${part}`);
                    break;
            }
        });
    });
    // STEP 5: Break table into Slides as needed
    // Pass head-rows as there is an option to add to each table and the parse func needs this data to fulfill that option
    opts._arrObjTabHeadRows = arrObjTabHeadRows || null;
    opts.colW = arrColW;
    getSlidesForTableRows([...arrObjTabHeadRows, ...arrObjTabBodyRows, ...arrObjTabFootRows], opts, pptx.presLayout, masterSlide).forEach((slide, idxTr) => {
        // A: Create new Slide
        const newSlide = pptx.addSlide({ masterName: opts.masterSlideName || null });
        // B: DESIGN: Reset `y` to startY or margin after first Slide (ISSUE#43, ISSUE#47, ISSUE#48)
        if (idxTr === 0)
            opts.y = opts.y || arrInchMargins[0];
        if (idxTr > 0)
            opts.y = opts.autoPageSlideStartY || opts.newSlideStartY || arrInchMargins[0];
        if (opts.verbose) {
            void(`| opts.autoPageSlideStartY: ${opts.autoPageSlideStartY} / arrInchMargins[0]: ${arrInchMargins[0]} => opts.y = ${opts.y}`);
        }
        // C: Add table to Slide
        newSlide.addTable(slide.rows, {
            x: opts.x || arrInchMargins[3],
            y: opts.y,
            w: Number(emuSlideTabW) / EMU,
            colW: arrColW,
            autoPage: false,
        });
        // D: Add any additional objects
        if (opts.addImage) {
            opts.addImage.options = opts.addImage.options || {};
            if (!opts.addImage.image || (!opts.addImage.image.path && !opts.addImage.image.data)) {
                console.warn('Warning: tableToSlides.addImage requires either `path` or `data`');
            }
            else {
                newSlide.addImage({
                    path: opts.addImage.image.path,
                    data: opts.addImage.image.data,
                    x: opts.addImage.options.x,
                    y: opts.addImage.options.y,
                    w: opts.addImage.options.w,
                    h: opts.addImage.options.h,
                });
            }
        }
        if (opts.addShape)
            newSlide.addShape(opts.addShape.shapeName, opts.addShape.options || {});
        if (opts.addTable)
            newSlide.addTable(opts.addTable.rows, opts.addTable.options || {});
        if (opts.addText)
            newSlide.addText(opts.addText.text, opts.addText.options || {});
    });
}

/**
 * PptxGenJS: Slide Object Generators
 */
/** counter for included charts (used for index in their filenames) */
let _chartCounter = 0;
/**
 * Transforms a slide definition to a slide object that is then passed to the XML transformation process.
 * @param {SlideMasterProps} props - slide definition
 * @param {PresSlide|SlideLayout} target - empty slide object that should be updated by the passed definition
 */
function createSlideMaster(props, target) {
    // STEP 1: Add background if either the slide or layout has background props
    // if (props.background || target.background) addBackgroundDefinition(props.background, target)
    if (props.bkgd)
        target.bkgd = props.bkgd; // DEPRECATED: (remove in v4.0.0)
    // STEP 2: Add all Slide Master objects in the order they were given
    if (props.objects && Array.isArray(props.objects) && props.objects.length > 0) {
        props.objects.forEach((object, idx) => {
            const key = Object.keys(object)[0];
            const tgt = target;
            if (MASTER_OBJECTS[key] && key === 'chart') {
                addChartDefinition(tgt, object[key].type, object[key].data, object[key].opts);
            }
            else if (MASTER_OBJECTS[key] && key === 'image')
                addImageDefinition(tgt, object[key]);
            else if (MASTER_OBJECTS[key] && key === 'line') {
                addShapeDefinition(tgt, SHAPE_TYPE.LINE, object[key]);
            }
            else if (MASTER_OBJECTS[key] && key === 'rect') {
                addShapeDefinition(tgt, SHAPE_TYPE.RECTANGLE, object[key]);
            }
            else if (MASTER_OBJECTS[key] && key === 'text') {
                addTextDefinition(tgt, [{ text: object[key].text }], object[key].options, false);
            }
            else if (MASTER_OBJECTS[key] && key === 'placeholder') {
                // TODO: 20180820: Check for existing `name`?
                object[key].options.placeholder = object[key].options.name;
                delete object[key].options.name; // remap name for earier handling internally
                object[key].options._placeholderType = object[key].options.type;
                delete object[key].options.type; // remap name for earier handling internally
                object[key].options._placeholderIdx = 100 + idx;
                addTextDefinition(tgt, [{ text: object[key].text }], object[key].options, true);
                // TODO: ISSUE#599 - only text is suported now (add more below)
                // else if (object[key].image) addImageDefinition(tgt, object[key].image)
                /* 20200120: So... image placeholders go into the "slideLayoutN.xml" file and addImage doesnt do this yet...
                            <p:sp>
                          <p:nvSpPr>
                            <p:cNvPr id="7" name="Picture Placeholder 6">
                              <a:extLst>
                                <a:ext uri="{FF2B5EF4-FFF2-40B4-BE49-F238E27FC236}">
                                  <a16:creationId xmlns:a16="http://schemas.microsoft.com/office/drawing/2014/main" id="{CE1AE45D-8641-0F4F-BDB5-080E69CCB034}"/>
                                </a:ext>
                              </a:extLst>
                            </p:cNvPr>
                            <p:cNvSpPr>
                        */
            }
        });
    }
    // STEP 3: Add Slide Numbers (NOTE: Do this last so numbers are not covered by objects!)
    if (props.slideNumber && typeof props.slideNumber === 'object') {
        target._slideNumberProps = props.slideNumber;
    }
}
/**
 * Generate the chart based on input data.
 * OOXML Chart Spec: ISO/IEC 29500-1:2016(E)
 *
 * @param {CHART_NAME | IChartMulti[]} `type` should belong to: 'column', 'pie'
 * @param {[]} `data` a JSON object with follow the following format
 * @param {IChartOptsLib} `opt` chart options
 * @param {PresSlide} `target` slide object that the chart will be added to
 * @return {object} chart object
 * {
 *    title: 'eSurvey chart',
 *    data: [
 *        {
 *            name: 'Income',
 *            labels: ['2005', '2006', '2007', '2008', '2009'],
 *            values: [23.5, 26.2, 30.1, 29.5, 24.6]
 *        },
 *        {
 *            name: 'Expense',
 *            labels: ['2005', '2006', '2007', '2008', '2009'],
 *            values: [18.1, 22.8, 23.9, 25.1, 25]
 *        }
 *    ]
 * }
 */
function addChartDefinition(target, type, data, opt) {
    function correctGridLineOptions(glOpts) {
        if (!glOpts || glOpts.style === 'none')
            return;
        if (glOpts.size !== undefined && (isNaN(Number(glOpts.size)) || glOpts.size <= 0)) {
            console.warn('Warning: chart.gridLine.size must be greater than 0.');
            delete glOpts.size; // delete prop to used defaults
        }
        if (glOpts.style && !['solid', 'dash', 'dot'].includes(glOpts.style)) {
            console.warn('Warning: chart.gridLine.style options: `solid`, `dash`, `dot`.');
            delete glOpts.style;
        }
        if (glOpts.cap && !['flat', 'square', 'round'].includes(glOpts.cap)) {
            console.warn('Warning: chart.gridLine.cap options: `flat`, `square`, `round`.');
            delete glOpts.cap;
        }
    }
    const chartId = ++_chartCounter;
    const resultObject = {
        _type: null,
        text: null,
        options: null,
        chartRid: null,
    };
    // DESIGN: `type` can an object (ex: `pptx.charts.DOUGHNUT`) or an array of chart objects
    // EX: addChartDefinition([ { type:pptx.charts.BAR, data:{name:'', labels:[], values[]} }, {<etc>} ])
    // Multi-Type Charts
    let tmpOpt = null;
    let tmpData = [];
    if (Array.isArray(type)) {
        // For multi-type charts there needs to be data for each type,
        // as well as a single data source for non-series operations.
        // The data is indexed below to keep the data in order when segmented
        // into types.
        type.forEach((obj) => {
            tmpData = tmpData.concat(obj.data);
        });
        tmpOpt = data || opt;
    }
    else {
        tmpData = data;
        tmpOpt = opt;
    }
    tmpData.forEach((item, i) => {
        item._dataIndex = i;
        // Converts the 'labels' array from string[] to string[][] (or the respective primitive type), if needed
        if (item.labels !== undefined && !Array.isArray(item.labels[0])) {
            item.labels = [item.labels];
        }
    });
    const options = tmpOpt && typeof tmpOpt === 'object' ? tmpOpt : {};
    // STEP 1: TODO: check for reqd fields, correct type, etc
    // `type` exists in CHART_TYPE
    // Array.isArray(data)
    /*
          if ( Array.isArray(rel.data) && rel.data.length > 0 && typeof rel.data[0] === 'object'
              && rel.data[0].labels && Array.isArray(rel.data[0].labels)
              && rel.data[0].values && Array.isArray(rel.data[0].values) ) {
              obj = rel.data[0];
          }
          else {
              console.warn("USAGE: addChart( 'pie', [ {name:'Sales', labels:['Jan','Feb'], values:[10,20]} ], {x:1, y:1} )");
              return;
          }
          */
    // STEP 2: Set default options/decode user options
    // A: Core
    options._type = type;
    options.x =
        typeof options.x !== 'undefined' && options.x !== null && !isNaN(Number(options.x))
            ? options.x
            : 1;
    options.y =
        typeof options.y !== 'undefined' && options.y !== null && !isNaN(Number(options.y))
            ? options.y
            : 1;
    options.w = options.w || '50%';
    options.h = options.h || '50%';
    options.objectName = options.objectName
        ? encodeXmlEntities(options.objectName)
        : `Chart ${target._slideObjects.filter((obj) => obj._type === SLIDE_OBJECT_TYPES.chart).length}`;
    // B: Options: misc
    if (!['bar', 'col'].includes(options.barDir || ''))
        options.barDir = 'col';
    // barGrouping: "21.2.3.17 ST_Grouping (Grouping)"
    // barGrouping must be handled before data label validation as it can affect valid label positioning
    if (options._type === CHART_TYPE.AREA) {
        if (!['stacked', 'standard', 'percentStacked'].includes(options.barGrouping || '')) {
            options.barGrouping = 'standard';
        }
    }
    if (options._type === CHART_TYPE.BAR) {
        if (!['clustered', 'stacked', 'percentStacked'].includes(options.barGrouping || '')) {
            options.barGrouping = 'clustered';
        }
    }
    if (options._type === CHART_TYPE.BAR3D) {
        if (!['clustered', 'stacked', 'standard', 'percentStacked'].includes(options.barGrouping || '')) {
            options.barGrouping = 'standard';
        }
    }
    if (options.barGrouping?.includes('tacked')) {
        options.barGapWidthPct || (options.barGapWidthPct = 50);
    }
    // Clean up and validate data label positions
    // REFERENCE: https://docs.microsoft.com/en-us/openspecs/office_standards/ms-oi29500/e2b1697c-7adc-463d-9081-3daef72f656f?redirectedfrom=MSDN
    if (options.dataLabelPosition) {
        if (options._type === CHART_TYPE.AREA ||
            options._type === CHART_TYPE.BAR3D ||
            options._type === CHART_TYPE.DOUGHNUT ||
            options._type === CHART_TYPE.RADAR) {
            delete options.dataLabelPosition;
        }
        if (options._type === CHART_TYPE.PIE) {
            if (!['bestFit', 'ctr', 'inEnd', 'outEnd'].includes(options.dataLabelPosition)) {
                delete options.dataLabelPosition;
            }
        }
        if (options._type === CHART_TYPE.BUBBLE ||
            options._type === CHART_TYPE.BUBBLE3D ||
            options._type === CHART_TYPE.LINE ||
            options._type === CHART_TYPE.SCATTER) {
            if (!['b', 'ctr', 'l', 'r', 't'].includes(options.dataLabelPosition)) {
                delete options.dataLabelPosition;
            }
        }
        if (options._type === CHART_TYPE.BAR) {
            if (!['stacked', 'percentStacked'].includes(options.barGrouping || '')) {
                if (!['ctr', 'inBase', 'inEnd'].includes(options.dataLabelPosition)) {
                    delete options.dataLabelPosition;
                }
            }
            if (!['clustered'].includes(options.barGrouping || '')) {
                if (!['ctr', 'inBase', 'inEnd', 'outEnd'].includes(options.dataLabelPosition)) {
                    delete options.dataLabelPosition;
                }
            }
        }
    }
    options.dataLabelBkgrdColors =
        options.dataLabelBkgrdColors || !options.dataLabelBkgrdColors
            ? options.dataLabelBkgrdColors
            : false;
    if (!['b', 'l', 'r', 't', 'tr'].includes(options.legendPos || ''))
        options.legendPos = 'r';
    // 3D bar: ST_Shape
    if (!['cone', 'coneToMax', 'box', 'cylinder', 'pyramid', 'pyramidToMax'].includes(options.bar3DShape || '')) {
        options.bar3DShape = 'box';
    }
    // lineDataSymbol: http://www.datypic.com/sc/ooxml/a-val-32.html
    // Spec has [plus,star,x] however neither PPT2013 nor PPT-Online support them
    if (!['circle', 'dash', 'diamond', 'dot', 'none', 'square', 'triangle'].includes(options.lineDataSymbol || '')) {
        options.lineDataSymbol = 'circle';
    }
    if (!['gap', 'span'].includes(options.displayBlanksAs || ''))
        options.displayBlanksAs = 'span';
    if (!['standard', 'marker', 'filled'].includes(options.radarStyle || '')) {
        options.radarStyle = 'standard';
    }
    options.lineDataSymbolSize =
        options.lineDataSymbolSize && !isNaN(options.lineDataSymbolSize)
            ? options.lineDataSymbolSize
            : 6;
    options.lineDataSymbolLineSize =
        options.lineDataSymbolLineSize && !isNaN(options.lineDataSymbolLineSize)
            ? valToPts(options.lineDataSymbolLineSize)
            : valToPts(0.75);
    // `layout` allows the override of PPT defaults to maximize space
    if (options.layout) {
        ['x', 'y', 'w', 'h'].forEach((key) => {
            const val = options.layout[key];
            if (isNaN(Number(val)) || val < 0 || val > 1) {
                console.warn(`Warning: chart.layout.${key} can only be 0-1`);
                // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
                delete options.layout[key]; // remove invalid value so that default will be used
            }
        });
    }
    // Set gridline defaults
    options.catGridLine =
        options.catGridLine ||
            (options._type === CHART_TYPE.SCATTER ? { color: 'D9D9D9', size: 1 } : { style: 'none' });
    options.valGridLine =
        options.valGridLine ||
            (options._type === CHART_TYPE.SCATTER ? { color: 'D9D9D9', size: 1 } : {});
    options.serGridLine =
        options.serGridLine ||
            (options._type === CHART_TYPE.SCATTER ? { color: 'D9D9D9', size: 1 } : { style: 'none' });
    correctGridLineOptions(options.catGridLine);
    correctGridLineOptions(options.valGridLine);
    correctGridLineOptions(options.serGridLine);
    correctShadowOptions(options.shadow);
    // C: Options: plotArea
    options.showDataTable =
        options.showDataTable || !options.showDataTable ? options.showDataTable : false;
    options.showDataTableHorzBorder =
        options.showDataTableHorzBorder || !options.showDataTableHorzBorder
            ? options.showDataTableHorzBorder
            : true;
    options.showDataTableVertBorder =
        options.showDataTableVertBorder || !options.showDataTableVertBorder
            ? options.showDataTableVertBorder
            : true;
    options.showDataTableOutline =
        options.showDataTableOutline || !options.showDataTableOutline
            ? options.showDataTableOutline
            : true;
    options.showDataTableKeys =
        options.showDataTableKeys || !options.showDataTableKeys ? options.showDataTableKeys : true;
    options.showLabel = options.showLabel || !options.showLabel ? options.showLabel : false;
    options.showLegend = options.showLegend || !options.showLegend ? options.showLegend : false;
    options.showPercent = options.showPercent || !options.showPercent ? options.showPercent : true;
    options.showTitle = options.showTitle || !options.showTitle ? options.showTitle : false;
    options.showValue = options.showValue || !options.showValue ? options.showValue : false;
    options.showLeaderLines =
        options.showLeaderLines || !options.showLeaderLines ? options.showLeaderLines : false;
    options.catAxisLineShow =
        typeof options.catAxisLineShow !== 'undefined' ? options.catAxisLineShow : true;
    options.valAxisLineShow =
        typeof options.valAxisLineShow !== 'undefined' ? options.valAxisLineShow : true;
    options.serAxisLineShow =
        typeof options.serAxisLineShow !== 'undefined' ? options.serAxisLineShow : true;
    options.v3DRotX =
        !isNaN(options.v3DRotX) && options.v3DRotX >= -90 && options.v3DRotX <= 90
            ? options.v3DRotX
            : 30;
    options.v3DRotY =
        !isNaN(options.v3DRotY) && options.v3DRotY >= 0 && options.v3DRotY <= 360
            ? options.v3DRotY
            : 30;
    options.v3DRAngAx = options.v3DRAngAx || !options.v3DRAngAx ? options.v3DRAngAx : true;
    options.v3DPerspective =
        !isNaN(options.v3DPerspective) && options.v3DPerspective >= 0 && options.v3DPerspective <= 240
            ? options.v3DPerspective
            : 30;
    // D: Options: chart
    options.barGapWidthPct =
        !isNaN(options.barGapWidthPct) && options.barGapWidthPct >= 0 && options.barGapWidthPct <= 1000
            ? options.barGapWidthPct
            : 150;
    options.barGapDepthPct =
        !isNaN(options.barGapDepthPct) && options.barGapDepthPct >= 0 && options.barGapDepthPct <= 1000
            ? options.barGapDepthPct
            : 150;
    options.chartColors = Array.isArray(options.chartColors)
        ? options.chartColors
        : options._type === CHART_TYPE.PIE || options._type === CHART_TYPE.DOUGHNUT
            ? PIECHART_COLORS
            : BARCHART_COLORS;
    options.chartColorsOpacity =
        options.chartColorsOpacity && !isNaN(options.chartColorsOpacity)
            ? options.chartColorsOpacity
            : null;
    // DEPRECATED: v3.11.0 - use `plotArea.border` vvv
    options.border = options.border && typeof options.border === 'object' ? options.border : null;
    if (options.border && (!options.border.pt || isNaN(options.border.pt))) {
        options.border.pt = DEF_CHART_BORDER.pt;
    }
    if (options.border && (!options.border.color || typeof options.border.color !== 'string')) {
        options.border.color = DEF_CHART_BORDER.color;
    }
    // DEPRECATED: (remove above in v4.0) ^^^
    options.plotArea = options.plotArea || {};
    options.plotArea.border =
        options.plotArea.border && typeof options.plotArea.border === 'object'
            ? options.plotArea.border
            : null;
    if (options.plotArea.border &&
        (!options.plotArea.border.pt || isNaN(options.plotArea.border.pt))) {
        options.plotArea.border.pt = DEF_CHART_BORDER.pt;
    }
    if (options.plotArea.border &&
        (!options.plotArea.border.color || typeof options.plotArea.border.color !== 'string')) {
        options.plotArea.border.color = DEF_CHART_BORDER.color;
    }
    if (options.border)
        options.plotArea.border = options.border; // @deprecated [[remove in v4.0]]
    options.plotArea.fill = options.plotArea.fill || { color: null, transparency: null };
    if (options.fill)
        options.plotArea.fill.color = options.fill; // @deprecated [[remove in v4.0]]
    //
    options.chartArea = options.chartArea || {};
    options.chartArea.border =
        options.chartArea.border && typeof options.chartArea.border === 'object'
            ? options.chartArea.border
            : null;
    if (options.chartArea.border) {
        options.chartArea.border = {
            color: options.chartArea.border.color || DEF_CHART_BORDER.color,
            pt: options.chartArea.border.pt || DEF_CHART_BORDER.pt,
        };
    }
    options.chartArea.roundedCorners =
        typeof options.chartArea.roundedCorners === 'boolean' ? options.chartArea.roundedCorners : true;
    //
    options.dataBorder =
        options.dataBorder && typeof options.dataBorder === 'object' ? options.dataBorder : null;
    if (options.dataBorder && (!options.dataBorder.pt || isNaN(options.dataBorder.pt))) {
        options.dataBorder.pt = 0.75;
    }
    if (options.dataBorder &&
        (!options.dataBorder.color ||
            typeof options.dataBorder.color !== 'string' ||
            options.dataBorder.color.length !== 6)) {
        options.dataBorder.color = 'F9F9F9';
    }
    //
    if (!options.dataLabelFormatCode && options._type === CHART_TYPE.SCATTER) {
        options.dataLabelFormatCode = 'General';
    }
    if (!options.dataLabelFormatCode &&
        (options._type === CHART_TYPE.PIE || options._type === CHART_TYPE.DOUGHNUT)) {
        options.dataLabelFormatCode = options.showPercent ? '0%' : 'General';
    }
    options.dataLabelFormatCode =
        options.dataLabelFormatCode && typeof options.dataLabelFormatCode === 'string'
            ? options.dataLabelFormatCode
            : '#,##0';
    //
    // Set default format for Scatter chart labels to custom string if not defined
    if (!options.dataLabelFormatScatter && options._type === CHART_TYPE.SCATTER) {
        options.dataLabelFormatScatter = 'custom';
    }
    //
    options.lineSize = typeof options.lineSize === 'number' ? options.lineSize : 2;
    options.valAxisMajorUnit =
        typeof options.valAxisMajorUnit === 'number' ? options.valAxisMajorUnit : null;
    if (options._type === CHART_TYPE.AREA ||
        options._type === CHART_TYPE.BAR ||
        options._type === CHART_TYPE.BAR3D ||
        options._type === CHART_TYPE.LINE) {
        options.catAxisMultiLevelLabels = !!options.catAxisMultiLevelLabels;
    }
    else {
        delete options.catAxisMultiLevelLabels;
    }
    // STEP 4: Set props
    resultObject._type = 'chart';
    resultObject.options = options;
    resultObject.chartRid = getNewRelId(target);
    // STEP 5: Add this chart to this Slide Rels (rId/rels count spans all slides! Count all images to get next rId)
    target._relsChart.push({
        rId: getNewRelId(target),
        data: tmpData,
        opts: options,
        type: options._type,
        globalId: chartId,
        fileName: `chart${chartId}.xml`,
        Target: `/ppt/charts/chart${chartId}.xml`,
    });
    target._slideObjects.push(resultObject);
    return resultObject;
}
/**
 * Adds an image object to a slide definition.
 * This method can be called with only two args (opt, target) - this is supposed to be the only way in future.
 * @param {ImageProps} `opt` - object containing `path`/`data`, `x`, `y`, etc.
 * @param {PresSlide} `target` - slide that the image should be added to (if not specified as the 2nd arg)
 * @note: Remote images (eg: "http://whatev.com/blah"/from web and/or remote server arent supported yet - we'd need to create an <img>, load it, then send to canvas
 * @see: https://stackoverflow.com/questions/164181/how-to-fetch-a-remote-image-to-display-in-a-canvas)
 */
function addImageDefinition(target, opt) {
    const newObject = {
        _type: null,
        text: null,
        options: null,
        image: null,
        imageRid: null,
        hyperlink: null,
    };
    // FIRST: Set vars for this image (object param replaces positional args in 1.1.0)
    const intPosX = opt.x || 0;
    const intPosY = opt.y || 0;
    const intWidth = opt.w || 0;
    const intHeight = opt.h || 0;
    const sizing = opt.sizing || null;
    const objHyperlink = opt.hyperlink || '';
    const strImageData = opt.data || '';
    const strImagePath = opt.path || '';
    let imageRelId = getNewRelId(target);
    const objectName = opt.objectName
        ? encodeXmlEntities(opt.objectName)
        : `Image ${target._slideObjects.filter((obj) => obj._type === SLIDE_OBJECT_TYPES.image).length}`;
    // REALITY-CHECK:
    if (!strImagePath && !strImageData) {
        console.error("ERROR: addImage() requires either 'data' or 'path' parameter!");
        return null;
    }
    else if (strImagePath && typeof strImagePath !== 'string') {
        console.error(`ERROR: addImage() 'path' should be a string, ex: {path:'/img/sample.png'} - you sent ${String(strImagePath)}`);
        return null;
    }
    else if (strImageData && typeof strImageData !== 'string') {
        console.error(`ERROR: addImage() 'data' should be a string, ex: {data:'image/png;base64,NMP[...]'} - you sent ${String(strImageData)}`);
        return null;
    }
    else if (strImageData &&
        typeof strImageData === 'string' &&
        !strImageData.toLowerCase().includes('base64,')) {
        console.error("ERROR: Image `data` value lacks a base64 header! Ex: 'image/png;base64,NMP[...]')");
        return null;
    }
    // STEP 1: Set extension
    // NOTE: Split to address URLs with params (eg: `path/brent.jpg?someParam=true`)
    let strImgExtn = (strImagePath
        .substring(strImagePath.lastIndexOf('/') + 1)
        .split('?')[0]
        .split('.')
        .pop()
        .split('#')[0] || 'png').toLowerCase();
    // However, pre-encoded images can be whatever mime-type they want (and good for them!)
    if (strImageData &&
        /image\/(\w+);/.exec(strImageData) &&
        /image\/(\w+);/.exec(strImageData).length > 0) {
        strImgExtn = /image\/(\w+);/.exec(strImageData)[1];
    }
    else if (strImageData?.toLowerCase().includes('image/svg+xml')) {
        strImgExtn = 'svg';
    }
    // STEP 2: Set type/path
    newObject._type = SLIDE_OBJECT_TYPES.image;
    newObject.image = strImagePath || 'preencoded.png';
    // STEP 3: Set image properties & options
    // FIXME: Measure actual image when no intWidth/intHeight params passed
    // ....: This is an async process: we need to make getSizeFromImage use callback, then set H/W...
    // if ( !intWidth || !intHeight ) { var imgObj = getSizeFromImage(strImagePath);
    newObject.options = {
        x: intPosX || 0,
        y: intPosY || 0,
        w: intWidth || 1,
        h: intHeight || 1,
        altText: opt.altText || '',
        // NOTE: the options object is rebuilt field-by-field here, so a custom `id` must be copied
        //       explicitly - otherwise it is silently dropped and never reaches the XML.
        id: opt.id || '',
        rounding: typeof opt.rounding === 'boolean' ? opt.rounding : false,
        sizing,
        placeholder: opt.placeholder,
        rotate: opt.rotate || 0,
        flipV: opt.flipV || false,
        flipH: opt.flipH || false,
        transparency: opt.transparency || 0,
        objectName,
        shadow: correctShadowOptions(opt.shadow),
        outline: opt.outline || null,
        radius: opt.radius || null,
    };
    // STEP 4: Add this image to this Slide Rels (rId/rels count spans all slides! Count all images to get next rId)
    if (strImgExtn === 'svg') {
        // SVG files consume *TWO* rId's: (a png version and the svg image)
        // <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.png"/>
        // <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image2.svg"/>
        target._relsMedia.push({
            path: strImagePath || `${strImageData}png`,
            type: 'image/png',
            extn: 'png',
            data: strImageData || '',
            rId: imageRelId,
            Target: `../media/image-${target._slideNum}-${target._relsMedia.length + 1}.png`,
            isSvgPng: true,
            svgSize: {
                w: getSmartParseNumber(newObject.options.w, 'X', target._presLayout),
                h: getSmartParseNumber(newObject.options.h, 'Y', target._presLayout),
            },
        });
        newObject.imageRid = imageRelId;
        target._relsMedia.push({
            path: strImagePath || strImageData,
            type: 'image/svg+xml',
            extn: strImgExtn,
            data: strImageData || '',
            rId: imageRelId + 1,
            Target: `../media/image-${target._slideNum}-${target._relsMedia.length + 1}.${strImgExtn}`,
        });
        newObject.imageRid = imageRelId + 1;
    }
    else {
        // PERF: Duplicate media should reuse existing `Target` value and not create an additional copy
        const dupeItem = target._relsMedia.filter((item) => item.path &&
            item.path === strImagePath &&
            item.type === `image/${strImgExtn}` &&
            !item.isDuplicate)[0];
        target._relsMedia.push({
            path: strImagePath || `preencoded.${strImgExtn}`,
            type: `image/${strImgExtn}`,
            extn: strImgExtn,
            data: strImageData || '',
            rId: imageRelId,
            isDuplicate: !!dupeItem?.Target,
            Target: dupeItem?.Target
                ? dupeItem.Target
                : `../media/image-${target._slideNum}-${target._relsMedia.length + 1}.${strImgExtn}`,
        });
        newObject.imageRid = imageRelId;
    }
    // STEP 5: Hyperlink support
    if (typeof objHyperlink === 'object') {
        if (!objHyperlink.url && !objHyperlink.slide) {
            throw new Error('ERROR: `hyperlink` option requires either: `url` or `slide`');
        }
        else {
            imageRelId++;
            target._rels.push({
                type: SLIDE_OBJECT_TYPES.hyperlink,
                data: objHyperlink.slide ? 'slide' : 'dummy',
                rId: imageRelId,
                Target: objHyperlink.url || objHyperlink.slide.toString(),
            });
            objHyperlink._rId = imageRelId;
            newObject.hyperlink = objHyperlink;
        }
    }
    // STEP 6: Add object to slide
    target._slideObjects.push(newObject);
}
/**
 * Adds a media object to a slide definition.
 * @param {PresSlide} `target` - slide object that the media will be added to
 * @param {MediaProps} `opt` - media options
 */
function addMediaDefinition(target, opt) {
    const intPosX = opt.x || 0;
    const intPosY = opt.y || 0;
    const intSizeX = opt.w || 2;
    const intSizeY = opt.h || 2;
    const strData = opt.data || '';
    const strLink = opt.link || '';
    const strPath = opt.path || '';
    const strType = opt.type || 'audio';
    let strExtn = '';
    const strCover = opt.cover || IMG_PLAYBTN;
    const objectName = opt.objectName
        ? encodeXmlEntities(opt.objectName)
        : `Media ${target._slideObjects.filter((obj) => obj._type === SLIDE_OBJECT_TYPES.media).length}`;
    const slideData = { _type: SLIDE_OBJECT_TYPES.media };
    // STEP 1: REALITY-CHECK
    if (!strPath && !strData && strType !== 'online') {
        throw new Error('addMedia() error: either `data` or `path` are required!');
    }
    else if (strData && !strData.toLowerCase().includes('base64,')) {
        throw new Error("addMedia() error: `data` value lacks a base64 header! Ex: 'video/mpeg;base64,NMP[...]')");
    }
    else if (strCover && !strCover.toLowerCase().includes('base64,')) {
        throw new Error("addMedia() error: `cover` value lacks a base64 header! Ex: 'data:image/png;base64,iV[...]')");
    }
    // Online Video: requires `link`
    if (strType === 'online' && !strLink) {
        throw new Error('addMedia() error: online videos require `link` value');
    }
    // FIXME: 20190707
    // strType = strData ? strData.split(';')[0].split('/')[0] : strType
    strExtn =
        opt.extn || (strData ? strData.split(';')[0].split('/')[1] : strPath.split('.').pop()) || 'mp3';
    // STEP 2: Set type, media
    slideData.mtype = strType;
    slideData.media = strPath || 'preencoded.mov';
    slideData.options = {};
    // STEP 3: Set media properties & options
    slideData.options.x = intPosX;
    slideData.options.y = intPosY;
    slideData.options.w = intSizeX;
    slideData.options.h = intSizeY;
    slideData.options.objectName = objectName;
    // STEP 4: Add this media to this Slide Rels (rId/rels count spans all slides! Count all media to get next rId)
    /**
     * NOTE:
     * - rId starts at 2 (hence the intRels+1 below) as slideLayout.xml is rId=1!
     *
     * NOTE:
     * - Audio/Video files consume *TWO* rId's:
     * <Relationship Id="rId2" Target="../media/media1.mov" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/video"/>
     * <Relationship Id="rId3" Target="../media/media1.mov" Type="http://schemas.microsoft.com/office/2007/relationships/media"/>
     */
    if (strType === 'online') {
        const relId1 = getNewRelId(target);
        // A: Add video
        target._relsMedia.push({
            path: strPath || `preencoded${strExtn}`,
            data: 'dummy',
            type: 'online',
            extn: strExtn,
            rId: relId1,
            Target: strLink,
        });
        slideData.mediaRid = relId1;
        // B: Add cover (preview/overlay) image
        target._relsMedia.push({
            path: 'preencoded.png',
            data: strCover,
            type: 'image/png',
            extn: 'png',
            rId: getNewRelId(target),
            Target: `../media/image-${target._slideNum}-${target._relsMedia.length + 1}.png`,
        });
    }
    else {
        // PERF: Duplicate media should reuse existing `Target` value and not create an additional copy
        const dupeItem = target._relsMedia.filter((item) => item.path &&
            item.path === strPath &&
            item.type === `${strType}/${strExtn}` &&
            !item.isDuplicate)[0];
        // A: "relationships/video"
        const relId1 = getNewRelId(target);
        target._relsMedia.push({
            path: strPath || `preencoded${strExtn}`,
            type: `${strType}/${strExtn}`,
            extn: strExtn,
            data: strData || '',
            rId: relId1,
            isDuplicate: !!dupeItem?.Target,
            Target: dupeItem?.Target
                ? dupeItem.Target
                : `../media/media-${target._slideNum}-${target._relsMedia.length + 1}.${strExtn}`,
        });
        slideData.mediaRid = relId1;
        // B: "relationships/media"
        target._relsMedia.push({
            path: strPath || `preencoded${strExtn}`,
            type: `${strType}/${strExtn}`,
            extn: strExtn,
            data: strData || '',
            rId: getNewRelId(target),
            isDuplicate: !!dupeItem?.Target,
            Target: dupeItem?.Target
                ? dupeItem.Target
                : `../media/media-${target._slideNum}-${target._relsMedia.length + 0}.${strExtn}`,
        });
        // C: Add cover (preview/overlay) image
        target._relsMedia.push({
            path: 'preencoded.png',
            type: 'image/png',
            extn: 'png',
            data: strCover,
            rId: getNewRelId(target),
            Target: `../media/image-${target._slideNum}-${target._relsMedia.length + 1}.png`,
        });
    }
    // LAST
    target._slideObjects.push(slideData);
}
/**
 * Adds Notes to a slide.
 * @param {PresSlide} `target` slide object
 * @param {string} `notes`
 * @since 2.3.0
 */
function addNotesDefinition(target, notes) {
    target._slideObjects.push({
        _type: SLIDE_OBJECT_TYPES.notes,
        text: [{ text: notes }],
    });
}
/**
 * Adds a shape object to a slide definition.
 * @param {PresSlide} target slide object that the shape should be added to
 * @param {SHAPE_NAME} shapeName shape name
 * @param {ShapeProps} opts shape options
 */
function addShapeDefinition(target, shapeName, opts) {
    const options = typeof opts === 'object' ? opts : {};
    options.line = options.line || { type: 'none' };
    const newObject = {
        _type: SLIDE_OBJECT_TYPES.text,
        shape: shapeName || SHAPE_TYPE.RECTANGLE,
        options,
        text: null,
    };
    // Reality check
    if (!shapeName) {
        throw new Error('Missing/Invalid shape parameter! Example: `addShape(pptxgen.shapes.LINE, {x:1, y:1, w:1, h:1});`');
    }
    // 1: ShapeLineProps defaults
    const newLineOpts = {
        type: options.line.type || 'solid',
        color: options.line.color || DEF_SHAPE_LINE_COLOR,
        transparency: options.line.transparency || 0,
        width: options.line.width || 1,
        dashType: options.line.dashType || 'solid',
        beginArrowType: options.line.beginArrowType || null,
        endArrowType: options.line.endArrowType || null,
    };
    if (typeof options.line === 'object' && options.line.type !== 'none')
        options.line = newLineOpts;
    // 2: Set options defaults
    options.x = options.x || (options.x === 0 ? 0 : 1);
    options.y = options.y || (options.y === 0 ? 0 : 1);
    options.w = options.w || (options.w === 0 ? 0 : 1);
    options.h = options.h || (options.h === 0 ? 0 : 1);
    options.objectName = options.objectName
        ? encodeXmlEntities(options.objectName)
        : `Shape ${target._slideObjects.filter((obj) => obj._type === SLIDE_OBJECT_TYPES.text).length}`;
    // 3: Handle line (lots of deprecated opts)
    if (typeof options.line === 'string') {
        const tmpOpts = newLineOpts;
        tmpOpts.color = String(options.line); // @deprecated `options.line` string (was line color)
        options.line = tmpOpts;
    }
    if (typeof options.lineSize === 'number')
        options.line.width = options.lineSize; // @deprecated (part of `ShapeLineProps` now)
    if (typeof options.lineDash === 'string')
        options.line.dashType = options.lineDash; // @deprecated (part of `ShapeLineProps` now)
    if (typeof options.lineHead === 'string')
        options.line.beginArrowType = options.lineHead; // @deprecated (part of `ShapeLineProps` now)
    if (typeof options.lineTail === 'string')
        options.line.endArrowType = options.lineTail; // @deprecated (part of `ShapeLineProps` now)
    // 4: Create hyperlink rels
    createHyperlinkRels(target, newObject);
    // LAST: Add object to slide
    target._slideObjects.push(newObject);
}
/**
 * Adds a table object to a slide definition.
 * @param {PresSlide} target - slide object that the table should be added to
 * @param {TableRow[]} tableRows - table data
 * @param {TableProps} options - table options
 * @param {SlideLayout} slideLayout - Slide layout
 * @param {PresLayout} presLayout - Presentation layout
 * @param {Function} addSlide - method
 * @param {Function} getSlide - method
 */
function addTableDefinition(target, tableRows, options, slideLayout, presLayout, addSlide, getSlide) {
    const slides = [target]; // Create array of Slides as more may be added by auto-paging
    const opt = options && typeof options === 'object' ? options : {};
    opt.objectName = opt.objectName
        ? encodeXmlEntities(opt.objectName)
        : `Table ${target._slideObjects.filter((obj) => obj._type === SLIDE_OBJECT_TYPES.table).length}`;
    // STEP 1: REALITY-CHECK
    {
        // A: check for empty
        if (tableRows === null || tableRows.length === 0 || !Array.isArray(tableRows)) {
            throw new Error("addTable: Array expected! EX: 'slide.addTable( [rows], {options} );' (https://gitbrent.github.io/PptxGenJS/docs/api-tables.html)");
        }
        // B: check for non-well-formatted array (ex: rows=['a','b'] instead of [['a','b']])
        if (!tableRows[0] || !Array.isArray(tableRows[0])) {
            throw new Error("addTable: 'rows' should be an array of cells! EX: 'slide.addTable( [ ['A'], ['B'], {text:'C',options:{align:'center'}} ] );' (https://gitbrent.github.io/PptxGenJS/docs/api-tables.html)");
        }
        // TODO: FUTURE: This is wacky and wont function right (shows .w value when there is none from demo.js?!) 20191219
        /*
            if (opt.w && opt.colW) {
                console.warn('addTable: please use either `colW` or `w` - not both (table will use `colW` and ignore `w`)')
                void(`${opt.w} ${opt.colW}`)
            }
            */
    }
    // STEP 2: Transform `tableRows` into well-formatted TableCell's
    // tableRows can be object or plain text array: `[{text:'cell 1'}, {text:'cell 2', options:{color:'ff0000'}}]` | `["cell 1", "cell 2"]`
    const arrRows = [];
    tableRows.forEach((row) => {
        const newRow = [];
        if (Array.isArray(row)) {
            row.forEach((cell) => {
                // A:
                const newCell = {
                    _type: SLIDE_OBJECT_TYPES.tablecell,
                    text: '',
                    options: typeof cell === 'object' && cell.options ? cell.options : {},
                };
                // B:
                if (typeof cell === 'string' || typeof cell === 'number')
                    newCell.text = cell.toString();
                else if (cell.text) {
                    // Cell can contain complex text type, or string, or number
                    if (typeof cell.text === 'string' || typeof cell.text === 'number') {
                        newCell.text = cell.text.toString();
                    }
                    else if (cell.text)
                        newCell.text = cell.text;
                    // Capture options
                    if (cell.options && typeof cell.options === 'object')
                        newCell.options = cell.options;
                }
                // C: Set cell borders
                newCell.options.border = newCell.options.border ||
                    opt.border || [{ type: 'none' }, { type: 'none' }, { type: 'none' }, { type: 'none' }];
                const cellBorder = newCell.options.border;
                // CASE 1: border interface is: BorderOptions | [BorderOptions, BorderOptions, BorderOptions, BorderOptions]
                if (!Array.isArray(cellBorder) && typeof cellBorder === 'object') {
                    newCell.options.border = [cellBorder, cellBorder, cellBorder, cellBorder];
                }
                // Handle: [null, null, {type:'solid'}, null]
                if (!newCell.options.border[0])
                    newCell.options.border[0] = { type: 'none' };
                if (!newCell.options.border[1])
                    newCell.options.border[1] = { type: 'none' };
                if (!newCell.options.border[2])
                    newCell.options.border[2] = { type: 'none' };
                if (!newCell.options.border[3])
                    newCell.options.border[3] = { type: 'none' };
                // set complete BorderOptions for all sides
                const arrSides = [0, 1, 2, 3];
                arrSides.forEach((idx) => {
                    newCell.options.border[idx] = {
                        type: newCell.options.border[idx].type || DEF_CELL_BORDER.type,
                        color: newCell.options.border[idx].color || DEF_CELL_BORDER.color,
                        pt: typeof newCell.options.border[idx].pt === 'number'
                            ? newCell.options.border[idx].pt
                            : DEF_CELL_BORDER.pt,
                    };
                });
                // LAST:
                newRow.push(newCell);
            });
        }
        else {
            void('addTable: tableRows has a bad row. A row should be an array of cells. You provided:');
            void(row);
        }
        arrRows.push(newRow);
    });
    // STEP 3: Set options
    opt.x = getSmartParseNumber(opt.x || (opt.x === 0 ? 0 : EMU / 2), 'X', presLayout);
    opt.y = getSmartParseNumber(opt.y || (opt.y === 0 ? 0 : EMU / 2), 'Y', presLayout);
    opt.h && (opt.h = getSmartParseNumber(opt.h, 'Y', presLayout)); // NOTE: Dont set default `h` - leaving it null triggers auto-rowH in `makeXMLSlide()`
    opt.fontSize = opt.fontSize || DEF_FONT_SIZE;
    opt.margin = opt.margin === 0 || opt.margin ? opt.margin : DEF_CELL_MARGIN_IN;
    if (typeof opt.margin === 'number') {
        opt.margin = [Number(opt.margin), Number(opt.margin), Number(opt.margin), Number(opt.margin)];
    }
    opt.color || (opt.color = opt.color || DEF_FONT_COLOR); // Set default color if needed (table option > inherit from Slide > default to black)
    if (typeof opt.border === 'string') {
        console.warn("addTable `border` option must be an object. Ex: `{border: {type:'none'}}`");
        opt.border = null;
    }
    else if (Array.isArray(opt.border)) {
        [0, 1, 2, 3].forEach((idx) => {
            opt.border[idx] = opt.border[idx]
                ? {
                    type: opt.border[idx].type || DEF_CELL_BORDER.type,
                    color: opt.border[idx].color || DEF_CELL_BORDER.color,
                    pt: opt.border[idx].pt || DEF_CELL_BORDER.pt,
                }
                : { type: 'none' };
        });
    }
    opt.autoPage = typeof opt.autoPage === 'boolean' ? opt.autoPage : false;
    opt.autoPageRepeatHeader =
        typeof opt.autoPageRepeatHeader === 'boolean' ? opt.autoPageRepeatHeader : false;
    opt.autoPageHeaderRows =
        typeof opt.autoPageHeaderRows !== 'undefined' && !isNaN(Number(opt.autoPageHeaderRows))
            ? Number(opt.autoPageHeaderRows)
            : 1;
    opt.autoPageLineWeight =
        typeof opt.autoPageLineWeight !== 'undefined' && !isNaN(Number(opt.autoPageLineWeight))
            ? Number(opt.autoPageLineWeight)
            : 0;
    if (opt.autoPageLineWeight) {
        if (opt.autoPageLineWeight > 1)
            opt.autoPageLineWeight = 1;
        else if (opt.autoPageLineWeight < -1)
            opt.autoPageLineWeight = -1;
    }
    // autoPage ^^^
    // Set/Calc table width
    // Get slide margins - start with default values, then adjust if master or slide margins exist
    let arrTableMargin = DEF_SLIDE_MARGIN_IN;
    // Case 1: Master margins
    if (typeof slideLayout?._margin !== 'undefined') {
        if (Array.isArray(slideLayout._margin))
            arrTableMargin = slideLayout._margin;
        else if (!isNaN(Number(slideLayout._margin))) {
            arrTableMargin = [
                Number(slideLayout._margin),
                Number(slideLayout._margin),
                Number(slideLayout._margin),
                Number(slideLayout._margin),
            ];
        }
    }
    // Case 2: Table margins
    /* FIXME: add `_margin` option to slide options
          else if ( addNewSlide._margin ) {
              if ( Array.isArray(addNewSlide._margin) ) arrTableMargin = addNewSlide._margin;
              else if ( !isNaN(Number(addNewSlide._margin)) ) arrTableMargin = [Number(addNewSlide._margin), Number(addNewSlide._margin), Number(addNewSlide._margin), Number(addNewSlide._margin)];
          }
      */
    /**
     * Calc table width depending upon what data we have - several scenarios exist (including bad data, eg: colW doesnt match col count)
     * The API does not require a `w` value, but XML generation does, hence, code to calc a width below using colW value(s)
     */
    if (opt.colW) {
        const firstRowColCnt = arrRows[0].reduce((totalLen, c) => {
            if (c?.options?.colspan && typeof c.options.colspan === 'number') {
                totalLen += c.options.colspan;
            }
            else {
                totalLen += 1;
            }
            return totalLen;
        }, 0);
        if (typeof opt.colW === 'string' || typeof opt.colW === 'number') {
            // Ex: `colW = 3` or `colW = '3'`
            opt.w = Math.floor(Number(opt.colW) * firstRowColCnt);
            opt.colW = null; // IMPORTANT: Unset `colW` so table is created using `opt.w`, which will evenly divide cols
        }
        else if (opt.colW && Array.isArray(opt.colW) && opt.colW.length === 1 && firstRowColCnt > 1) {
            // Ex: `colW=[3]` but with >1 cols (same as above, user is saying "use this width for all")
            opt.w = Math.floor(Number(opt.colW) * firstRowColCnt);
            opt.colW = null; // IMPORTANT: Unset `colW` so table is created using `opt.w`, which will evenly divide cols
        }
        else if (opt.colW && Array.isArray(opt.colW) && opt.colW.length !== firstRowColCnt) {
            // Err: Mismatched colW and cols count
            console.warn('addTable: mismatch: (colW.length != data.length) Therefore, defaulting to evenly distributed col widths.');
            opt.colW = null;
        }
    }
    else if (opt.w) {
        opt.w = getSmartParseNumber(opt.w, 'X', presLayout);
    }
    else {
        opt.w = Math.floor(presLayout._sizeW / EMU - arrTableMargin[1] - arrTableMargin[3]);
    }
    // STEP 4: Convert units to EMU now (we use different logic in makeSlide->table - smartCalc is not used)
    if (opt.x && opt.x < 20)
        opt.x = inch2Emu(opt.x);
    if (opt.y && opt.y < 20)
        opt.y = inch2Emu(opt.y);
    if (typeof opt.w === 'number' && opt.w < 20)
        opt.w = inch2Emu(opt.w);
    if (typeof opt.h === 'number' && opt.h < 20)
        opt.h = inch2Emu(opt.h);
    // STEP 5: Loop over cells: transform each to ITableCell; check to see whether to unset `autoPage` while here
    arrRows.forEach((row) => {
        row.forEach((cell, idy) => {
            // A: Transform cell data if needed
            /* Table rows can be an object or plain text - transform into object when needed
                      // EX:
                      var arrTabRows1 = [
                          [ { text:'A1\nA2', options:{rowspan:2, fill:'99FFCC'} } ]
                          ,[ 'B2', 'C2', 'D2', 'E2' ]
                      ]
                  */
            if (typeof cell === 'number' || typeof cell === 'string') {
                // Grab table formatting `opts` to use here so text style/format inherits as it should
                row[idy] = { _type: SLIDE_OBJECT_TYPES.tablecell, text: String(cell), options: opt };
            }
            else if (typeof cell === 'object') {
                // ARG0: `text`
                if (typeof cell.text === 'number')
                    cell.text = cell.text.toString();
                else if (typeof cell.text === 'undefined' || cell.text === null)
                    cell.text = '';
                // ARG1: `options`: ensure options exists
                row[idy].options = cell.options || {};
                // Set type to tabelcell
                row[idy]._type = SLIDE_OBJECT_TYPES.tablecell;
            }
            // B: Check for fine-grained formatting, disable auto-page when found
            // Since genXmlTextBody already checks for text array ( text:[{},..{}] ) we're done!
            // Text in individual cells will be formatted as they are added by calls to genXmlTextBody within table builder
            // if (cell.text && Array.isArray(cell.text)) opt.autoPage = false
            // TODO: FIXME: WIP: 20210807: We cant do this anymore
        });
    });
    // If autoPage = true, we need to return references to newly created slides if any
    const newAutoPagedSlides = [];
    // STEP 6: Auto-Paging: (via {options} and used internally)
    // (used internally by `tableToSlides()` to not engage recursion - we've already paged the table data, just add this one)
    if (opt && !opt.autoPage) {
        // Create hyperlink rels (IMPORTANT: Wait until table has been shredded across Slides or all rels will end-up on Slide 1!)
        createHyperlinkRels(target, arrRows);
        // Add slideObjects (NOTE: Use `extend` to avoid mutation)
        target._slideObjects.push({
            _type: SLIDE_OBJECT_TYPES.table,
            arrTabRows: arrRows,
            options: { ...opt },
        });
    }
    else {
        if (opt.autoPageRepeatHeader) {
            opt._arrObjTabHeadRows = arrRows.filter((_row, idx) => idx < opt.autoPageHeaderRows);
        }
        // Loop over rows and create 1-N tables as needed (ISSUE#21)
        getSlidesForTableRows(arrRows, opt, presLayout, slideLayout).forEach((slide, idx) => {
            // A: Create new Slide when needed, otherwise, use existing (NOTE: More than 1 table can be on a Slide, so we will go up AND down the Slide chain)
            if (!getSlide(target._slideNum + idx)) {
                slides.push(addSlide({ masterName: slideLayout?._name || null }));
            }
            // B: Reset opt.y to `option`/`margin` after first Slide (ISSUE#43, ISSUE#47, ISSUE#48)
            if (idx > 0) {
                opt.y = inch2Emu(opt.autoPageSlideStartY || opt.newSlideStartY || arrTableMargin[0]);
            }
            // C: Add this table to new Slide
            {
                const newSlide = getSlide(target._slideNum + idx);
                opt.autoPage = false;
                // Create hyperlink rels (IMPORTANT: Wait until table has been shredded across Slides or all rels will end-up on Slide 1!)
                createHyperlinkRels(newSlide, slide.rows);
                // Add rows to new slide
                newSlide.addTable(slide.rows, { ...opt });
                // Add reference to the new slide so it can be returned, but don't add the first one because the user already has a reference to that one.
                if (idx > 0)
                    newAutoPagedSlides.push(newSlide);
            }
        });
    }
    return newAutoPagedSlides;
}
/**
 * Adds a text object to a slide definition.
 * @param {PresSlide} target - slide object that the text should be added to
 * @param {string|TextProps[]} text text string or object
 * @param {TextPropsOptions} opts text options
 * @param {boolean} isPlaceholder whether this a placeholder object
 * @since: 1.0.0
 */
function addTextDefinition(target, text, opts, isPlaceholder) {
    const newObject = {
        _type: isPlaceholder ? SLIDE_OBJECT_TYPES.placeholder : SLIDE_OBJECT_TYPES.text,
        shape: opts?.shape || SHAPE_TYPE.RECTANGLE,
        text: !text || text.length === 0 ? [{ text: '', options: null }] : text,
        options: opts || {},
    };
    // NOTE: All text items belong to a single shape (a single `<p:cNvPr>`), so a custom `id` set on a
    //       text item (ex: `addText([{ id:'myText', text:'Hi' }])`) is carried into the shape options,
    //       which is where the XML writer reads it from. Shape-level `options.id` takes precedence.
    if (!newObject.options.id) {
        const itemWithId = (newObject.text || []).find((item) => item && (item.id || item.options?.id));
        if (itemWithId) {
            // NOTE: copy (don't mutate) the options - the caller may reuse the same object across slides
            newObject.options = { ...newObject.options, id: itemWithId.id || itemWithId.options?.id };
        }
    }
    function cleanOpts(itemOpts) {
        // STEP 1: Set some options
        {
            // A.1: Color (placeholders should inherit their colors or override them, so don't default them)
            if (!itemOpts.placeholder) {
                itemOpts.color =
                    itemOpts.color || newObject.options.color || target.color || DEF_FONT_COLOR;
            }
            // A.2: Placeholder should inherit their bullets or override them, so don't default them
            if (itemOpts.placeholder || isPlaceholder) {
                itemOpts.bullet = itemOpts.bullet || false;
            }
            // A.3: Text targeting a placeholder need to inherit the placeholders options (eg: margin, valign, etc.) (Issue #640)
            if (itemOpts.placeholder && target._slideLayout && target._slideLayout._slideObjects) {
                const placeHold = target._slideLayout._slideObjects.filter((item) => item._type === 'placeholder' &&
                    item.options &&
                    item.options.placeholder &&
                    item.options.placeholder === itemOpts.placeholder)[0];
                if (placeHold?.options)
                    itemOpts = { ...itemOpts, ...placeHold.options };
            }
            // A.4: Other options
            itemOpts.objectName = itemOpts.objectName
                ? encodeXmlEntities(itemOpts.objectName)
                : `Text ${target._slideObjects.filter((obj) => obj._type === SLIDE_OBJECT_TYPES.text).length}`;
            // B:
            if (itemOpts.shape === SHAPE_TYPE.LINE) {
                // ShapeLineProps defaults
                const newLineOpts = {
                    type: itemOpts.line.type || 'solid',
                    color: itemOpts.line.color || DEF_SHAPE_LINE_COLOR,
                    transparency: itemOpts.line.transparency || 0,
                    width: itemOpts.line.width || 1,
                    dashType: itemOpts.line.dashType || 'solid',
                    beginArrowType: itemOpts.line.beginArrowType || null,
                    endArrowType: itemOpts.line.endArrowType || null,
                };
                if (typeof itemOpts.line === 'object')
                    itemOpts.line = newLineOpts;
                // 3: Handle line (lots of deprecated opts)
                if (typeof itemOpts.line === 'string') {
                    const tmpOpts = newLineOpts;
                    if (typeof itemOpts.line === 'string')
                        tmpOpts.color = itemOpts.line; // @deprecated [remove in v4.0]
                    // tmpOpts.color = itemOpts.line!.toString() // @deprecated `itemOpts.line`:[string] (was line color)
                    itemOpts.line = tmpOpts;
                }
                if (typeof itemOpts.lineSize === 'number')
                    itemOpts.line.width = itemOpts.lineSize; // @deprecated (part of `ShapeLineProps` now)
                if (typeof itemOpts.lineDash === 'string')
                    itemOpts.line.dashType = itemOpts.lineDash; // @deprecated (part of `ShapeLineProps` now)
                if (typeof itemOpts.lineHead === 'string')
                    itemOpts.line.beginArrowType = itemOpts.lineHead; // @deprecated (part of `ShapeLineProps` now)
                if (typeof itemOpts.lineTail === 'string')
                    itemOpts.line.endArrowType = itemOpts.lineTail; // @deprecated (part of `ShapeLineProps` now)
            }
            // C: Line opts
            itemOpts.line = itemOpts.line || {};
            itemOpts.lineSpacing =
                itemOpts.lineSpacing && !isNaN(itemOpts.lineSpacing) ? itemOpts.lineSpacing : null;
            itemOpts.lineSpacingMultiple =
                itemOpts.lineSpacingMultiple && !isNaN(itemOpts.lineSpacingMultiple)
                    ? itemOpts.lineSpacingMultiple
                    : null;
            // D: Transform text options to bodyProperties as thats how we build XML
            itemOpts._bodyProp = itemOpts._bodyProp || {};
            itemOpts._bodyProp.autoFit = itemOpts.autoFit || false; // DEPRECATED: (3.3.0) If true, shape will collapse to text size (Fit To shape)
            itemOpts._bodyProp.anchor = !itemOpts.placeholder ? TEXT_VALIGN.ctr : null; // VALS: [t,ctr,b]
            itemOpts._bodyProp.vert = itemOpts.vert || null; // VALS: [eaVert,horz,mongolianVert,vert,vert270,wordArtVert,wordArtVertRtl]
            itemOpts._bodyProp.wrap = typeof itemOpts.wrap === 'boolean' ? itemOpts.wrap : true;
            // E: Inset
            // @deprecated 3.10.0 (`inset` - use `margin`)
            if ((itemOpts.inset && !isNaN(Number(itemOpts.inset))) || itemOpts.inset === 0) {
                itemOpts._bodyProp.lIns = inch2Emu(itemOpts.inset);
                itemOpts._bodyProp.rIns = inch2Emu(itemOpts.inset);
                itemOpts._bodyProp.tIns = inch2Emu(itemOpts.inset);
                itemOpts._bodyProp.bIns = inch2Emu(itemOpts.inset);
            }
            // F: Transform @deprecated props
            if (typeof itemOpts.underline === 'boolean' && itemOpts.underline === true) {
                itemOpts.underline = { style: 'sng' };
            }
        }
        // STEP 2: Transform `align`/`valign` to XML values, store in _bodyProp for XML gen
        {
            if ((itemOpts.align || '').toLowerCase().startsWith('c')) {
                itemOpts._bodyProp.align = TEXT_HALIGN.center;
            }
            else if ((itemOpts.align || '').toLowerCase().startsWith('l')) {
                itemOpts._bodyProp.align = TEXT_HALIGN.left;
            }
            else if ((itemOpts.align || '').toLowerCase().startsWith('r')) {
                itemOpts._bodyProp.align = TEXT_HALIGN.right;
            }
            else if ((itemOpts.align || '').toLowerCase().startsWith('j')) {
                itemOpts._bodyProp.align = TEXT_HALIGN.justify;
            }
            if ((itemOpts.valign || '').toLowerCase().startsWith('b')) {
                itemOpts._bodyProp.anchor = TEXT_VALIGN.b;
            }
            else if ((itemOpts.valign || '').toLowerCase().startsWith('m')) {
                itemOpts._bodyProp.anchor = TEXT_VALIGN.ctr;
            }
            else if ((itemOpts.valign || '').toLowerCase().startsWith('t')) {
                itemOpts._bodyProp.anchor = TEXT_VALIGN.t;
            }
        }
        // STEP 3: ROBUST: Set rational values for some shadow props if needed
        correctShadowOptions(itemOpts.shadow);
        return itemOpts;
    }
    // STEP 1: Create/Clean object options
    newObject.options = cleanOpts(newObject.options);
    // STEP 2: Create/Clean text options
    newObject.text.forEach((item) => (item.options = cleanOpts(item.options || {})));
    // STEP 3: Create hyperlinks
    createHyperlinkRels(target, newObject.text || '');
    // LAST: Add object to Slide
    target._slideObjects.push(newObject);
}
/**
 * Adds placeholder objects to slide
 * @param {PresSlide} slide - slide object containing layouts
 */
function addPlaceholdersToSlideLayouts(slide) {
    // Add all placeholders on this Slide that dont already exist
    (slide._slideLayout._slideObjects || []).forEach((slideLayoutObj) => {
        if (slideLayoutObj._type === SLIDE_OBJECT_TYPES.placeholder) {
            // A: Search for this placeholder on Slide before we add
            // NOTE: Check to ensure a placeholder does not already exist on the Slide
            // They are created when they have been populated with text (ex: `slide.addText('Hi', { placeholder:'title' });`)
            if (slide._slideObjects.filter((slideObj) => slideObj.options && slideObj.options.placeholder === slideLayoutObj.options.placeholder).length === 0) {
                addTextDefinition(slide, [{ text: '' }], slideLayoutObj.options, false);
            }
        }
    });
}
/* -------------------------------------------------------------------------------- */
/**
 * Adds a background image or color to a slide definition.
 * @param {BackgroundProps} props - color string or an object with image definition
 * @param {PresSlide} target - slide object that the background is set to
 */
function addBackgroundDefinition(props, target) {
    // A: @deprecated
    if (target.bkgd) {
        target.background || (target.background = {});
        if (typeof target.bkgd === 'string')
            target.background.color = target.bkgd;
        else {
            if (target.bkgd.data)
                target.background.data = target.bkgd.data;
            if (target.bkgd.path)
                target.background.path = target.bkgd.path;
            if (target.bkgd.src)
                target.background.path = target.bkgd.src; // @deprecated (drop in 4.x)
        }
    }
    if (target.background?.fill)
        target.background.color = target.background.fill;
    // B: Handle media
    if (props && (props.path || props.data)) {
        // Allow the use of only the data key (`path` isnt reqd)
        props.path = props.path || 'preencoded.png';
        let strImgExtn = (props.path.split('.').pop() || 'png').split('?')[0]; // Handle "blah.jpg?width=540" etc.
        if (strImgExtn === 'jpg')
            strImgExtn = 'jpeg'; // base64-encoded jpg's come out as "data:image/jpeg;base64,/9j/[...]", so correct exttnesion to avoid content warnings at PPT startup
        target._relsMedia = target._relsMedia || [];
        const intRels = target._relsMedia.length + 1;
        // NOTE: `Target` cannot have spaces (eg:"Slide 1-image-1.jpg") or a "presentation is corrupt" warning comes up
        target._relsMedia.push({
            path: props.path,
            type: SLIDE_OBJECT_TYPES.image,
            extn: strImgExtn,
            data: props.data || null,
            rId: intRels,
            Target: `../media/${(target._name || '').replace(/\s+/gi, '-')}-image-${target._relsMedia.length + 1}.${strImgExtn}`,
        });
        target._bkgdImgRid = intRels;
    }
}
/**
 * Parses text/text-objects from `addText()` and `addTable()` methods; creates 'hyperlink'-type Slide Rels for each hyperlink found
 * @param {PresSlide} target - slide object that any hyperlinks will be be added to
 * @param {number | string | TextProps | TextProps[] | ITableCell[][]} text - text to parse
 */
function createHyperlinkRels(target, text) {
    let textObjs = [];
    // Only text objects can have hyperlinks, bail when text param is plain text
    if (typeof text === 'string' || typeof text === 'number')
        return;
    // IMPORTANT: "else if" Array.isArray must come before typeof===object! Otherwise, code will exhaust recursion!
    else if (Array.isArray(text))
        textObjs = text;
    else if (typeof text === 'object')
        textObjs = [text];
    textObjs.forEach((text) => {
        // `text` can be an array of other `text` objects (table cell word-level formatting), continue parsing using recursion
        if (Array.isArray(text)) {
            createHyperlinkRels(target, text);
        }
        else if (Array.isArray(text.text)) {
            // this handles TableCells with hyperlinks
            createHyperlinkRels(target, text.text);
        }
        else if (text &&
            typeof text === 'object' &&
            text.options &&
            text.options.hyperlink &&
            !text.options.hyperlink._rId) {
            if (typeof text.options.hyperlink !== 'object') {
                void("ERROR: text `hyperlink` option should be an object. Ex: `hyperlink: {url:'https://github.com'}` ");
            }
            else if (!text.options.hyperlink.url && !text.options.hyperlink.slide) {
                void("ERROR: 'hyperlink requires either: `url` or `slide`'");
            }
            else {
                const relId = getNewRelId(target);
                target._rels.push({
                    type: SLIDE_OBJECT_TYPES.hyperlink,
                    data: text.options.hyperlink.slide ? 'slide' : 'dummy',
                    rId: relId,
                    Target: encodeXmlEntities(text.options.hyperlink.url) ||
                        text.options.hyperlink.slide.toString(),
                });
                text.options.hyperlink._rId = relId;
            }
        }
    });
}

/**
 * 入场类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
 *
 * 唯一来源：`specs/wps-office-animation/动画XML配置/` 里 104 页真实 `p:timing` 片段
 * （WPS/Office 动画映射说明 · 阶段 02 语料重建）。每条模板是其中一页的顶层
 * `<p:par>` 容器的占位符化原文：属性顺序、实体写法、自闭合形式都与语料一致，
 * 只有下列取值被换成占位符：
 *   __ID__       每个 `<p:cTn>` 的 id
 *   __SPID__     每个 `<p:spTgt>` 的 spid
 *   __GRPID__    内层 `<p:cTn>` 的 grpId
 *   __NODETYPE__ 内层 `<p:cTn>` 的 nodeType
 *   __DUR__      单段模板（只有一段参与缩放）的段时长
 *   __DUR_n__    多段模板第 n 段（0 起）的段时长
 *   __DELAY__    中层与内层的 `<p:cond delay="0"/>`
 *   __DELAY_n__  多段模板第 n 段（0 起）的段起始延时
 *   __HIDEDELAY__ 把形状置为 hidden 的那一条 `<p:set>` 的延时
 *
 * 段占位符的编号按文档顺序从 0 起，只给**参与缩放**的段编号；
 * `<p:set dur="1">` 的显隐节点恒为 1ms，不参与缩放，也没有段占位符。
 *
 * 模板主键是实例键（`entrance_fade` / `exit_zoom_out_bottom` …），不是 preset 三元组；
 * 三元组仍然作为 presetId / presetClass / presetSubtype 属性保留在每条模板上。
 * 分表依据是 `presetClass`，不是键名前缀 —— 8 条 `entrance_spin_*` 的 presetClass 是
 * `emph`，所以它们在本文件里（文档 §7.2）。
 * `defaultDuration` 取整条链的总长（D3-26）；`chainLength` 是链的**跨度**
 * （参与缩放的各段里 max(该段 delay + 该段 dur)），两者并存、互不覆盖。
 * `segments` 记每一段的原始 dur 与原始起始延时 —— 引擎按它缩放整条链，
 * 不在运行期解析模板 XML（D3-27）。
 */
const entranceTemplates = {
    'entrance_appear': {
        presetKey: 'entrance_appear',
        presetClass: 'entr',
        presetId: 1,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="1" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 1,
        chainLength: 0,
        segments: [
            { dur: 1, delay: 0, scales: false },
        ],
        hasFormula: false,
    },
    'entrance_fly_top': {
        presetKey: 'entrance_fly_top',
        presetClass: 'entr',
        presetId: 2,
        presetSubtype: 1,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_fly_right': {
        presetKey: 'entrance_fly_right',
        presetClass: 'entr',
        presetId: 2,
        presetSubtype: 2,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_fly_up_right': {
        presetKey: 'entrance_fly_up_right',
        presetClass: 'entr',
        presetId: 2,
        presetSubtype: 3,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="3" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_fly_bottom': {
        presetKey: 'entrance_fly_bottom',
        presetClass: 'entr',
        presetId: 2,
        presetSubtype: 4,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_fly_down_right': {
        presetKey: 'entrance_fly_down_right',
        presetClass: 'entr',
        presetId: 2,
        presetSubtype: 6,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="6" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_fly_left': {
        presetKey: 'entrance_fly_left',
        presetClass: 'entr',
        presetId: 2,
        presetSubtype: 8,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_fly_up_left': {
        presetKey: 'entrance_fly_up_left',
        presetClass: 'entr',
        presetId: 2,
        presetSubtype: 9,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="9" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_fly_down_left': {
        presetKey: 'entrance_fly_down_left',
        presetClass: 'entr',
        presetId: 2,
        presetSubtype: 12,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="12" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_blinds_vertical': {
        presetKey: 'entrance_blinds_vertical',
        presetClass: 'entr',
        presetId: 3,
        presetSubtype: 5,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="3" presetClass="entr" presetSubtype="5" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="blinds(vertical)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_blinds_horizontal': {
        presetKey: 'entrance_blinds_horizontal',
        presetClass: 'entr',
        presetId: 3,
        presetSubtype: 10,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="3" presetClass="entr" presetSubtype="10" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="blinds(horizontal)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_box_in': {
        presetKey: 'entrance_box_in',
        presetClass: 'entr',
        presetId: 4,
        presetSubtype: 16,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="4" presetClass="entr" presetSubtype="16" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="box(in)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_box_out': {
        presetKey: 'entrance_box_out',
        presetClass: 'entr',
        presetId: 4,
        presetSubtype: 32,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="4" presetClass="entr" presetSubtype="32" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="box(out)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_checkerboard_down': {
        presetKey: 'entrance_checkerboard_down',
        presetClass: 'entr',
        presetId: 5,
        presetSubtype: 5,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="5" presetClass="entr" presetSubtype="5" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="checkerboard(down)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_checkerboard_across': {
        presetKey: 'entrance_checkerboard_across',
        presetClass: 'entr',
        presetId: 5,
        presetSubtype: 10,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="5" presetClass="entr" presetSubtype="10" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="checkerboard(across)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_dissolve': {
        presetKey: 'entrance_dissolve',
        presetClass: 'entr',
        presetId: 9,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="9" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="dissolve"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_fade': {
        presetKey: 'entrance_fade',
        presetClass: 'entr',
        presetId: 10,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 500,
        chainLength: 500,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 500, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_peek_in_top': {
        presetKey: 'entrance_peek_in_top',
        presetClass: 'entr',
        presetId: 12,
        presetSubtype: 1,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="12" presetClass="entr" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y-#ppt_h*1.125000"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:animEffect transition="in" filter="wipe(down)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_peek_in_right': {
        presetKey: 'entrance_peek_in_right',
        presetClass: 'entr',
        presetId: 12,
        presetSubtype: 2,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="12" presetClass="entr" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x+#ppt_w*1.125000"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:animEffect transition="in" filter="wipe(left)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_peek_in_bottom': {
        presetKey: 'entrance_peek_in_bottom',
        presetClass: 'entr',
        presetId: 12,
        presetSubtype: 4,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="12" presetClass="entr" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y+#ppt_h*1.125000"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:animEffect transition="in" filter="wipe(up)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_peek_in_left': {
        presetKey: 'entrance_peek_in_left',
        presetClass: 'entr',
        presetId: 12,
        presetSubtype: 8,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="12" presetClass="entr" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x-#ppt_w*1.125000"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:animEffect transition="in" filter="wipe(right)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_random_bars_vertical': {
        presetKey: 'entrance_random_bars_vertical',
        presetClass: 'entr',
        presetId: 14,
        presetSubtype: 5,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="14" presetClass="entr" presetSubtype="5" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="randombar(vertical)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_random_bars_horizontal': {
        presetKey: 'entrance_random_bars_horizontal',
        presetClass: 'entr',
        presetId: 14,
        presetSubtype: 10,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="14" presetClass="entr" presetSubtype="10" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="randombar(horizontal)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_split_horizontal_in': {
        presetKey: 'entrance_split_horizontal_in',
        presetClass: 'entr',
        presetId: 16,
        presetSubtype: 21,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="16" presetClass="entr" presetSubtype="21" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="barn(inVertical)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_split_vertical_in': {
        presetKey: 'entrance_split_vertical_in',
        presetClass: 'entr',
        presetId: 16,
        presetSubtype: 26,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="16" presetClass="entr" presetSubtype="26" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="barn(inHorizontal)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_split_horizontal_out': {
        presetKey: 'entrance_split_horizontal_out',
        presetClass: 'entr',
        presetId: 16,
        presetSubtype: 37,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="16" presetClass="entr" presetSubtype="37" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="barn(outVertical)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_split_vertical_out': {
        presetKey: 'entrance_split_vertical_out',
        presetClass: 'entr',
        presetId: 16,
        presetSubtype: 42,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="16" presetClass="entr" presetSubtype="42" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="barn(outHorizontal)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_stretch_top': {
        presetKey: 'entrance_stretch_top',
        presetClass: 'entr',
        presetId: 17,
        presetSubtype: 1,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="17" presetClass="entr" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_y-#ppt_h/2"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: true,
    },
    'entrance_stretch_right': {
        presetKey: 'entrance_stretch_right',
        presetClass: 'entr',
        presetId: 17,
        presetSubtype: 2,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="17" presetClass="entr" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_x+#ppt_w/2"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: true,
    },
    'entrance_stretch_bottom': {
        presetKey: 'entrance_stretch_bottom',
        presetClass: 'entr',
        presetId: 17,
        presetSubtype: 4,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="17" presetClass="entr" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_y+#ppt_h/2"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: true,
    },
    'entrance_stretch_left': {
        presetKey: 'entrance_stretch_left',
        presetClass: 'entr',
        presetId: 17,
        presetSubtype: 8,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="17" presetClass="entr" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_x-#ppt_w/2"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: true,
    },
    'entrance_stretch_across': {
        presetKey: 'entrance_stretch_across',
        presetClass: 'entr',
        presetId: 17,
        presetSubtype: 10,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="17" presetClass="entr" presetSubtype="10" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_strips_up_right': {
        presetKey: 'entrance_strips_up_right',
        presetClass: 'entr',
        presetId: 18,
        presetSubtype: 3,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="18" presetClass="entr" presetSubtype="3" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="strips(upRight)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_strips_down_right': {
        presetKey: 'entrance_strips_down_right',
        presetClass: 'entr',
        presetId: 18,
        presetSubtype: 6,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="18" presetClass="entr" presetSubtype="6" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="strips(downRight)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_strips_up_left': {
        presetKey: 'entrance_strips_up_left',
        presetClass: 'entr',
        presetId: 18,
        presetSubtype: 9,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="18" presetClass="entr" presetSubtype="9" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="strips(upLeft)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_strips_down_left': {
        presetKey: 'entrance_strips_down_left',
        presetClass: 'entr',
        presetId: 18,
        presetSubtype: 12,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="18" presetClass="entr" presetSubtype="12" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="strips(downLeft)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_wheel_1': {
        presetKey: 'entrance_wheel_1',
        presetClass: 'entr',
        presetId: 21,
        presetSubtype: 1,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="entr" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wheel(1)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_wheel_2': {
        presetKey: 'entrance_wheel_2',
        presetClass: 'entr',
        presetId: 21,
        presetSubtype: 2,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="entr" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wheel(2)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_wheel_3': {
        presetKey: 'entrance_wheel_3',
        presetClass: 'entr',
        presetId: 21,
        presetSubtype: 3,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="entr" presetSubtype="3" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wheel(3)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_wheel_4': {
        presetKey: 'entrance_wheel_4',
        presetClass: 'entr',
        presetId: 21,
        presetSubtype: 4,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="entr" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wheel(4)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_wheel_8': {
        presetKey: 'entrance_wheel_8',
        presetClass: 'entr',
        presetId: 21,
        presetSubtype: 8,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="entr" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wheel(8)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_wipe_top': {
        presetKey: 'entrance_wipe_top',
        presetClass: 'entr',
        presetId: 22,
        presetSubtype: 1,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="entr" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wipe(up)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_wipe_right': {
        presetKey: 'entrance_wipe_right',
        presetClass: 'entr',
        presetId: 22,
        presetSubtype: 2,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="entr" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wipe(right)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_wipe_bottom': {
        presetKey: 'entrance_wipe_bottom',
        presetClass: 'entr',
        presetId: 22,
        presetSubtype: 4,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="entr" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wipe(down)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_wipe_left': {
        presetKey: 'entrance_wipe_left',
        presetClass: 'entr',
        presetId: 22,
        presetSubtype: 8,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="entr" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wipe(left)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_zoom_in': {
        presetKey: 'entrance_zoom_in',
        presetClass: 'entr',
        presetId: 23,
        presetSubtype: 16,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="16" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_zoom_out': {
        presetKey: 'entrance_zoom_out',
        presetClass: 'entr',
        presetId: 23,
        presetSubtype: 32,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="32" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="4*#ppt_w"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="4*#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_zoom_out_bottom': {
        presetKey: 'entrance_zoom_out_bottom',
        presetClass: 'entr',
        presetId: 23,
        presetSubtype: 36,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="36" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_w"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0.5"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_zoom_in_slightly': {
        presetKey: 'entrance_zoom_in_slightly',
        presetClass: 'entr',
        presetId: 23,
        presetSubtype: 272,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="272" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="2/3*#ppt_w"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="2/3*#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_zoom_out_slightly': {
        presetKey: 'entrance_zoom_out_slightly',
        presetClass: 'entr',
        presetId: 23,
        presetSubtype: 288,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="288" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="4/3*#ppt_w"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="4/3*#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_zoom_in_center': {
        presetKey: 'entrance_zoom_in_center',
        presetClass: 'entr',
        presetId: 23,
        presetSubtype: 528,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="528" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0.5"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0.5"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_bounce': {
        presetKey: 'entrance_bounce',
        presetClass: 'entr',
        presetId: 26,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="26" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wipe(down)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" tmFilter="0,0; 0.14,0.36; 0.43,0.73; 0.71,0.91; 1.0,1.0"><p:stCondLst><p:cond delay="__DELAY_1__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x-0.25"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" tmFilter="0.0,0.0; 0.25,0.07; 0.50,0.2; 0.75,0.467; 1.0,1.0"><p:stCondLst><p:cond delay="__DELAY_2__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla="#ppt_y-sin(pi*$)/3"><p:val><p:fltVal val="0.5"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_3__" tmFilter="0, 0; 0.125,0.2665; 0.25,0.4; 0.375,0.465; 0.5,0.5;  0.625,0.535; 0.75,0.6; 0.875,0.7335; 1,1"><p:stCondLst><p:cond delay="__DELAY_3__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla="#ppt_y-sin(pi*$)/9"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_4__" tmFilter="0, 0; 0.125,0.2665; 0.25,0.4; 0.375,0.465; 0.5,0.5;  0.625,0.535; 0.75,0.6; 0.875,0.7335; 1,1"><p:stCondLst><p:cond delay="__DELAY_4__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla="#ppt_y-sin(pi*$)/27"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_5__" tmFilter="0, 0; 0.125,0.2665; 0.25,0.4; 0.375,0.465; 0.5,0.5;  0.625,0.535; 0.75,0.6; 0.875,0.7335; 1,1"><p:stCondLst><p:cond delay="__DELAY_5__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla="#ppt_y-sin(pi*$)/81"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_6__"><p:stCondLst><p:cond delay="__DELAY_6__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="60000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_7__" decel="50000"><p:stCondLst><p:cond delay="__DELAY_7__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="100000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_8__"><p:stCondLst><p:cond delay="__DELAY_8__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="80000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_9__" decel="50000"><p:stCondLst><p:cond delay="__DELAY_9__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="100000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_10__"><p:stCondLst><p:cond delay="__DELAY_10__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="90000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_11__" decel="50000"><p:stCondLst><p:cond delay="__DELAY_11__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="100000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_12__"><p:stCondLst><p:cond delay="__DELAY_12__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="95000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_13__" decel="50000"><p:stCondLst><p:cond delay="__DELAY_13__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 1822,
        chainLength: 2000,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 580, delay: 0, scales: true },
            { dur: 1822, delay: 0, scales: true },
            { dur: 664, delay: 0, scales: true },
            { dur: 664, delay: 664, scales: true },
            { dur: 332, delay: 1324, scales: true },
            { dur: 164, delay: 1656, scales: true },
            { dur: 26, delay: 650, scales: true },
            { dur: 166, delay: 676, scales: true },
            { dur: 26, delay: 1312, scales: true },
            { dur: 166, delay: 1338, scales: true },
            { dur: 26, delay: 1642, scales: true },
            { dur: 166, delay: 1668, scales: true },
            { dur: 26, delay: 1808, scales: true },
            { dur: 166, delay: 1834, scales: true },
        ],
        hasFormula: true,
    },
    'entrance_ascend': {
        presetKey: 'entrance_ascend',
        presetClass: 'entr',
        presetId: 42,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="42" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y+.1"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 1000,
        chainLength: 1000,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 1000, delay: 0, scales: true },
            { dur: 1000, delay: 0, scales: true },
            { dur: 1000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_fadedswivel': {
        presetKey: 'entrance_fadedswivel',
        presetClass: 'entr',
        presetId: 45,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="45" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla="#ppt_w*sin(2.5*pi*$)"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 2000,
        chainLength: 2000,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 2000, delay: 0, scales: true },
            { dur: 2000, delay: 0, scales: true },
            { dur: 2000, delay: 0, scales: true },
        ],
        hasFormula: true,
    },
    'entrance_descend': {
        presetKey: 'entrance_descend',
        presetClass: 'entr',
        presetId: 47,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="47" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y-.1"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 1000,
        chainLength: 1000,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 1000, delay: 0, scales: true },
            { dur: 1000, delay: 0, scales: true },
            { dur: 1000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_spinner': {
        presetKey: 'entrance_spinner',
        presetClass: 'entr',
        presetId: 49,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="49" presetClass="entr" presetSubtype="0" decel="100000" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.rotation</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="360"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="0"/></p:val></p:tav></p:tavLst></p:anim><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_3__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 500,
        chainLength: 500,
        segments: [
            { dur: 1, delay: 0, scales: false },
            { dur: 500, delay: 0, scales: true },
            { dur: 500, delay: 0, scales: true },
            { dur: 500, delay: 0, scales: true },
            { dur: 500, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
};

/**
 * 强调类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
 *
 * 唯一来源：`specs/wps-office-animation/动画XML配置/` 里 104 页真实 `p:timing` 片段
 * （WPS/Office 动画映射说明 · 阶段 02 语料重建）。每条模板是其中一页的顶层
 * `<p:par>` 容器的占位符化原文：属性顺序、实体写法、自闭合形式都与语料一致，
 * 只有下列取值被换成占位符：
 *   __ID__       每个 `<p:cTn>` 的 id
 *   __SPID__     每个 `<p:spTgt>` 的 spid
 *   __GRPID__    内层 `<p:cTn>` 的 grpId
 *   __NODETYPE__ 内层 `<p:cTn>` 的 nodeType
 *   __DUR__      单段模板（只有一段参与缩放）的段时长
 *   __DUR_n__    多段模板第 n 段（0 起）的段时长
 *   __DELAY__    中层与内层的 `<p:cond delay="0"/>`
 *   __DELAY_n__  多段模板第 n 段（0 起）的段起始延时
 *   __HIDEDELAY__ 把形状置为 hidden 的那一条 `<p:set>` 的延时
 *
 * 段占位符的编号按文档顺序从 0 起，只给**参与缩放**的段编号；
 * `<p:set dur="1">` 的显隐节点恒为 1ms，不参与缩放，也没有段占位符。
 *
 * 模板主键是实例键（`entrance_fade` / `exit_zoom_out_bottom` …），不是 preset 三元组；
 * 三元组仍然作为 presetId / presetClass / presetSubtype 属性保留在每条模板上。
 * 分表依据是 `presetClass`，不是键名前缀 —— 8 条 `entrance_spin_*` 的 presetClass 是
 * `emph`，所以它们在本文件里（文档 §7.2）。
 * `defaultDuration` 取整条链的总长（D3-26）；`chainLength` 是链的**跨度**
 * （参与缩放的各段里 max(该段 delay + 该段 dur)），两者并存、互不覆盖。
 * `segments` 记每一段的原始 dur 与原始起始延时 —— 引擎按它缩放整条链，
 * 不在运行期解析模板 XML（D3-27）。
 */
const emphasisTemplates = {
    'emphasis_grow_shrink_grow_both': {
        presetKey: 'emphasis_grow_shrink_grow_both',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="150000" y="150000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_grow_horizontal': {
        presetKey: 'emphasis_grow_shrink_grow_horizontal',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="150000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_grow_vertical': {
        presetKey: 'emphasis_grow_shrink_grow_vertical',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="100000" y="150000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_huge_both': {
        presetKey: 'emphasis_grow_shrink_huge_both',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="400000" y="400000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_huge_horizontal': {
        presetKey: 'emphasis_grow_shrink_huge_horizontal',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="400000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_huge_vertical': {
        presetKey: 'emphasis_grow_shrink_huge_vertical',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="100000" y="400000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_shrink_both': {
        presetKey: 'emphasis_grow_shrink_shrink_both',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="50000" y="50000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_shrink_horizontal': {
        presetKey: 'emphasis_grow_shrink_shrink_horizontal',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="50000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_shrink_vertical': {
        presetKey: 'emphasis_grow_shrink_shrink_vertical',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="100000" y="50000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_tiny_both': {
        presetKey: 'emphasis_grow_shrink_tiny_both',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="25000" y="25000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_tiny_horizontal': {
        presetKey: 'emphasis_grow_shrink_tiny_horizontal',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="25000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_grow_shrink_tiny_vertical': {
        presetKey: 'emphasis_grow_shrink_tiny_vertical',
        presetClass: 'emph',
        presetId: 6,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="100000" y="25000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_spin_full_ccw': {
        presetKey: 'entrance_spin_full_ccw',
        presetClass: 'emph',
        presetId: 8,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="-21600000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 2000,
        chainLength: 2000,
        segments: [
            { dur: 2000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_spin_full_cw': {
        presetKey: 'entrance_spin_full_cw',
        presetClass: 'emph',
        presetId: 8,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="21600000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 2000,
        chainLength: 2000,
        segments: [
            { dur: 2000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_spin_half_ccw': {
        presetKey: 'entrance_spin_half_ccw',
        presetClass: 'emph',
        presetId: 8,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="-10800000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 2000,
        chainLength: 2000,
        segments: [
            { dur: 2000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_spin_half_cw': {
        presetKey: 'entrance_spin_half_cw',
        presetClass: 'emph',
        presetId: 8,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="10800000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 2000,
        chainLength: 2000,
        segments: [
            { dur: 2000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_spin_quarter_ccw': {
        presetKey: 'entrance_spin_quarter_ccw',
        presetClass: 'emph',
        presetId: 8,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="-5400000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 2000,
        chainLength: 2000,
        segments: [
            { dur: 2000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_spin_quarter_cw': {
        presetKey: 'entrance_spin_quarter_cw',
        presetClass: 'emph',
        presetId: 8,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="5400000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 2000,
        chainLength: 2000,
        segments: [
            { dur: 2000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_spin_two_turns_ccw': {
        presetKey: 'entrance_spin_two_turns_ccw',
        presetClass: 'emph',
        presetId: 8,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="-43200000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 2000,
        chainLength: 2000,
        segments: [
            { dur: 2000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'entrance_spin_two_turns_cw': {
        presetKey: 'entrance_spin_two_turns_cw',
        presetClass: 'emph',
        presetId: 8,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="43200000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 2000,
        chainLength: 2000,
        segments: [
            { dur: 2000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_teeter': {
        presetKey: 'emphasis_teeter',
        presetClass: 'emph',
        presetId: 32,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="32" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="120000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="-240000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_1__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="240000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_2__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="-240000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_3__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="120000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_4__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 560,
        chainLength: 700,
        segments: [
            { dur: 70, delay: 0, scales: true },
            { dur: 140, delay: 140, scales: true },
            { dur: 140, delay: 280, scales: true },
            { dur: 140, delay: 420, scales: true },
            { dur: 140, delay: 560, scales: true },
        ],
        hasFormula: false,
    },
    'emphasis_blink': {
        presetKey: 'emphasis_blink',
        presetClass: 'emph',
        presetId: 35,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="35" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="discrete" valueType="str"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="hidden"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="visible"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 1000,
        chainLength: 1000,
        segments: [
            { dur: 1000, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
};

/**
 * 退场类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
 *
 * 唯一来源：`specs/wps-office-animation/动画XML配置/` 里 104 页真实 `p:timing` 片段
 * （WPS/Office 动画映射说明 · 阶段 02 语料重建）。每条模板是其中一页的顶层
 * `<p:par>` 容器的占位符化原文：属性顺序、实体写法、自闭合形式都与语料一致，
 * 只有下列取值被换成占位符：
 *   __ID__       每个 `<p:cTn>` 的 id
 *   __SPID__     每个 `<p:spTgt>` 的 spid
 *   __GRPID__    内层 `<p:cTn>` 的 grpId
 *   __NODETYPE__ 内层 `<p:cTn>` 的 nodeType
 *   __DUR__      单段模板（只有一段参与缩放）的段时长
 *   __DUR_n__    多段模板第 n 段（0 起）的段时长
 *   __DELAY__    中层与内层的 `<p:cond delay="0"/>`
 *   __DELAY_n__  多段模板第 n 段（0 起）的段起始延时
 *   __HIDEDELAY__ 把形状置为 hidden 的那一条 `<p:set>` 的延时
 *
 * 段占位符的编号按文档顺序从 0 起，只给**参与缩放**的段编号；
 * `<p:set dur="1">` 的显隐节点恒为 1ms，不参与缩放，也没有段占位符。
 *
 * 模板主键是实例键（`entrance_fade` / `exit_zoom_out_bottom` …），不是 preset 三元组；
 * 三元组仍然作为 presetId / presetClass / presetSubtype 属性保留在每条模板上。
 * 分表依据是 `presetClass`，不是键名前缀 —— 8 条 `entrance_spin_*` 的 presetClass 是
 * `emph`，所以它们在本文件里（文档 §7.2）。
 * `defaultDuration` 取整条链的总长（D3-26）；`chainLength` 是链的**跨度**
 * （参与缩放的各段里 max(该段 delay + 该段 dur)），两者并存、互不覆盖。
 * `segments` 记每一段的原始 dur 与原始起始延时 —— 引擎按它缩放整条链，
 * 不在运行期解析模板 XML（D3-27）。
 */
const exitTemplates = {
    'exit_fly_top': {
        presetKey: 'exit_fly_top',
        presetClass: 'exit',
        presetId: 2,
        presetSubtype: 1,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_fly_right': {
        presetKey: 'exit_fly_right',
        presetClass: 'exit',
        presetId: 2,
        presetSubtype: 2,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_fly_up_right': {
        presetKey: 'exit_fly_up_right',
        presetClass: 'exit',
        presetId: 2,
        presetSubtype: 3,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="3" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_fly_bottom': {
        presetKey: 'exit_fly_bottom',
        presetClass: 'exit',
        presetId: 2,
        presetSubtype: 4,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_fly_down_right': {
        presetKey: 'exit_fly_down_right',
        presetClass: 'exit',
        presetId: 2,
        presetSubtype: 6,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="6" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_fly_left': {
        presetKey: 'exit_fly_left',
        presetClass: 'exit',
        presetId: 2,
        presetSubtype: 8,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_fly_up_left': {
        presetKey: 'exit_fly_up_left',
        presetClass: 'exit',
        presetId: 2,
        presetSubtype: 9,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="9" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_fly_down_left': {
        presetKey: 'exit_fly_down_left',
        presetClass: 'exit',
        presetId: 2,
        presetSubtype: 12,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="12" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_fade': {
        presetKey: 'exit_fade',
        presetClass: 'exit',
        presetId: 10,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="10" presetClass="exit" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 500,
        chainLength: 500,
        segments: [
            { dur: 500, delay: 0, scales: true },
            { dur: 1, delay: 499, scales: false },
        ],
        hiddenDelay: 499,
        hasFormula: false,
    },
    'exit_wheel_1': {
        presetKey: 'exit_wheel_1',
        presetClass: 'exit',
        presetId: 21,
        presetSubtype: 1,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="exit" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wheel(1)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_wheel_2': {
        presetKey: 'exit_wheel_2',
        presetClass: 'exit',
        presetId: 21,
        presetSubtype: 2,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="exit" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wheel(2)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_wheel_3': {
        presetKey: 'exit_wheel_3',
        presetClass: 'exit',
        presetId: 21,
        presetSubtype: 3,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="exit" presetSubtype="3" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wheel(3)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_wheel_4': {
        presetKey: 'exit_wheel_4',
        presetClass: 'exit',
        presetId: 21,
        presetSubtype: 4,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="exit" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wheel(4)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_wheel_8': {
        presetKey: 'exit_wheel_8',
        presetClass: 'exit',
        presetId: 21,
        presetSubtype: 8,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="exit" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wheel(8)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_wipe_top': {
        presetKey: 'exit_wipe_top',
        presetClass: 'exit',
        presetId: 22,
        presetSubtype: 1,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="exit" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wipe(up)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 500,
        chainLength: 500,
        segments: [
            { dur: 500, delay: 0, scales: true },
            { dur: 1, delay: 499, scales: false },
        ],
        hiddenDelay: 499,
        hasFormula: false,
    },
    'exit_wipe_right': {
        presetKey: 'exit_wipe_right',
        presetClass: 'exit',
        presetId: 22,
        presetSubtype: 2,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="exit" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wipe(right)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 500,
        chainLength: 500,
        segments: [
            { dur: 500, delay: 0, scales: true },
            { dur: 1, delay: 499, scales: false },
        ],
        hiddenDelay: 499,
        hasFormula: false,
    },
    'exit_wipe_bottom': {
        presetKey: 'exit_wipe_bottom',
        presetClass: 'exit',
        presetId: 22,
        presetSubtype: 4,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="exit" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wipe(down)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 500,
        chainLength: 500,
        segments: [
            { dur: 500, delay: 0, scales: true },
            { dur: 1, delay: 499, scales: false },
        ],
        hiddenDelay: 499,
        hasFormula: false,
    },
    'exit_wipe_left': {
        presetKey: 'exit_wipe_left',
        presetClass: 'exit',
        presetId: 22,
        presetSubtype: 8,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="exit" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wipe(left)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 500,
        chainLength: 500,
        segments: [
            { dur: 500, delay: 0, scales: true },
            { dur: 1, delay: 499, scales: false },
        ],
        hiddenDelay: 499,
        hasFormula: false,
    },
    'exit_zoom_in': {
        presetKey: 'exit_zoom_in',
        presetClass: 'exit',
        presetId: 23,
        presetSubtype: 16,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="16" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="4*ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="4*ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: true,
    },
    'exit_zoom_out_bottom': {
        presetKey: 'exit_zoom_out_bottom',
        presetClass: 'exit',
        presetId: 23,
        presetSubtype: 20,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="20" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: false,
    },
    'exit_zoom_out': {
        presetKey: 'exit_zoom_out',
        presetClass: 'exit',
        presetId: 23,
        presetSubtype: 32,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="32" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: true,
    },
    'exit_zoom_in_slightly': {
        presetKey: 'exit_zoom_in_slightly',
        presetClass: 'exit',
        presetId: 23,
        presetSubtype: 272,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="272" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="4/3*ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="4/3*ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: true,
    },
    'exit_zoom_out_slightly': {
        presetKey: 'exit_zoom_out_slightly',
        presetClass: 'exit',
        presetId: 23,
        presetSubtype: 288,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="288" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="2/3*ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="2/3*ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: true,
    },
    'exit_zoom_out_center': {
        presetKey: 'exit_zoom_out_center',
        presetClass: 'exit',
        presetId: 23,
        presetSubtype: 544,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="544" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_2__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.500000"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_3__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.500000"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 700, delay: 0, scales: true },
            { dur: 1, delay: 699, scales: false },
        ],
        hiddenDelay: 699,
        hasFormula: true,
    },
};

/**
 * 路径类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
 *
 * 唯一来源：`specs/wps-office-animation/动画XML配置/` 里 104 页真实 `p:timing` 片段
 * （WPS/Office 动画映射说明 · 阶段 02 语料重建）。每条模板是其中一页的顶层
 * `<p:par>` 容器的占位符化原文：属性顺序、实体写法、自闭合形式都与语料一致，
 * 只有下列取值被换成占位符：
 *   __ID__       每个 `<p:cTn>` 的 id
 *   __SPID__     每个 `<p:spTgt>` 的 spid
 *   __GRPID__    内层 `<p:cTn>` 的 grpId
 *   __NODETYPE__ 内层 `<p:cTn>` 的 nodeType
 *   __DUR__      单段模板（只有一段参与缩放）的段时长
 *   __DUR_n__    多段模板第 n 段（0 起）的段时长
 *   __DELAY__    中层与内层的 `<p:cond delay="0"/>`
 *   __DELAY_n__  多段模板第 n 段（0 起）的段起始延时
 *   __HIDEDELAY__ 把形状置为 hidden 的那一条 `<p:set>` 的延时
 *
 * 段占位符的编号按文档顺序从 0 起，只给**参与缩放**的段编号；
 * `<p:set dur="1">` 的显隐节点恒为 1ms，不参与缩放，也没有段占位符。
 *
 * 模板主键是实例键（`entrance_fade` / `exit_zoom_out_bottom` …），不是 preset 三元组；
 * 三元组仍然作为 presetId / presetClass / presetSubtype 属性保留在每条模板上。
 * 分表依据是 `presetClass`，不是键名前缀 —— 8 条 `entrance_spin_*` 的 presetClass 是
 * `emph`，所以它们在本文件里（文档 §7.2）。
 * `defaultDuration` 取整条链的总长（D3-26）；`chainLength` 是链的**跨度**
 * （参与缩放的各段里 max(该段 delay + 该段 dur)），两者并存、互不覆盖。
 * `segments` 记每一段的原始 dur 与原始起始延时 —— 引擎按它缩放整条链，
 * 不在运行期解析模板 XML（D3-27）。
 */
const pathTemplates = {
    'path_right': {
        presetKey: 'path_right',
        presetClass: 'path',
        presetId: 63,
        presetSubtype: 0,
        xml: '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="63" presetClass="path" presetSubtype="0" accel="50000" decel="50000" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animMotion origin="layout" path="M 0 0 L 0.25 0 E" pathEditMode="relative" ptsTypes=""><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr></p:animMotion></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
        source: 'corpus',
        defaultDuration: 700,
        chainLength: 700,
        segments: [
            { dur: 700, delay: 0, scales: true },
        ],
        hasFormula: false,
    },
};

/**
 * 动画效果注册表 —— 语料重建后（阶段 02 规划重跑）的**唯一**查询入口。
 *
 * 口径（2026-11 语料重建，见 `specs/wps-office-animation/WPS与Office动画映射说明.md`）：
 *
 *   - **唯一的键是实例键**：`entrance_fade` / `exit_zoom_out_bottom` /
 *     `emphasis_grow_shrink_grow_vertical` / `path_right` …… 共 103 条，
 *     与 104 页语料 1:1（第 64/65 页共用 `emphasis_grow_shrink_grow_vertical`）。
 *     `entrance_fly_bottom` 这种「效果 + 方向」的写法就是文档 §5 的
 *     「方向折进键名」——**方向不再单独传**，见下。
 *   - 注册表**不再手写**：条目在模块初始化时从四张模板表派生（键、家族、时长都
 *     以模板自身为准），避免第二份真相。家族取模板的 `presetClass`：
 *     `entr` ⇒ `in`、`emph` ⇒ `attention`、`exit` ⇒ `out`、`path` ⇒ `path`。
 *     因此 8 条 `entrance_spin_*`（语料里 presetClass 是 emph，文档 §7.2）
 *     家族是 `attention` —— 键名带 `entrance_` 是语料的写法，家族仍按模板。
 *   - **参数面收窄**：语料模板把方向、幅度、时长、加减速都固化在正文里，
 *     所以本层不接受 `direction`，也**没有任何** `paramsRules`；
 *     给参数就是错误（错误信息里点名键），不再有 D-20 的 fx 参数表。
 *   - **组合体（D-13）随旧词表退场**：一条实例键恒定命中一张模板。
 *     旧的三元组键（`entr:10:0`）不再是键 —— 三元组放在条目的
 *     `presetClass` / `presetId` / `presetSubtype` 字段上，供对照与校验使用。
 *
 * 两道输入守卫继续保留：
 *
 *   1. 原型防御 —— 注册表用 `Object.create(null)` 建，查表走
 *      `Object.prototype.hasOwnProperty.call()`，并在查表之前先拒绝
 *      `__proto__` / `constructor` / `prototype`；
 *   2. 参数白名单 —— 本轮白名单为空：任何参数键都报错，值不校验（先过不了键）。
 *
 * `opts.type` 不读、不验、不采信（D-19 路线 A）：族恒等于条目的 `presetClass`
 * （`entr`⇒`in`、`emph`⇒`attention`、`exit`⇒`out`、`path`⇒`path`）。上游按 UI
 * 面板分组给出的 `type` 与 OOXML 家族语义并不对齐 —— 8 条 `entrance_spin_*` 上游
 * 归 `in`、库内族是 `attention` —— 拿它做校验面只会把上游的分类差异变成渲染前
 * 的硬失败，而它对渲染结果没有任何影响。
 *
 * 未知名字一律抛错并列出全部可用取值，绝不静默降级到「最接近的」模板（D-15）。
 *
 * 模板正文里带占位符（`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` /
 * `__DUR__` / `__DELAY__`），引擎回填时必须走 `escapeTemplateValue()`。
 *
 * 唯一的非契约兼容符号是转义工具 `escapeTemplateValue`（不属于 6 个契约面，但被
 * src/slide.ts 与 engine.ts 使用）：它留在**文件末尾**的「非契约兼容层」区块里，
 * 带一条弃用标注。原先同区块的方向预设表 / 方向参数派生 / 按 presetKey 列参数键 /
 * 按 presetKey 校验参数四个符号已在本阶段物理删除，调用方已全部迁完（D3-38 / D3-39）。
 */
/** 家族 ↔ presetClass 的换算（全仓唯一一份；引擎的 `TYPE_TO_PRESET_CLASS` 与之一致）。 */
const FAMILY_BY_CLASS = {
    entr: 'in',
    emph: 'attention',
    exit: 'out',
    path: 'path',
};
/** 分类模板表 —— `getTemplateByPresetKey()` 在这里合并查表。 */
const TEMPLATE_TABLES$1 = {
    entr: entranceTemplates,
    emph: emphasisTemplates,
    exit: exitTemplates,
    path: pathTemplates,
};
/** 模板库的四个 presetClass 名字（查表用，避免直接碰原型链）。 */
const TEMPLATE_CLASS_NAMES = new Set(Object.keys(TEMPLATE_TABLES$1));
/**
 * 效果名（= 实例键）⇒ 映射条目的注册表。
 *
 * 用 `Object.create(null)` 建：普通对象字面量的原型链上挂着
 * `constructor` / `toString` 等继承属性，它们不该被当成合法效果名命中。
 */
const ANIMATION_REGISTRY = Object.create(null);
for (const className of Object.keys(TEMPLATE_TABLES$1)) {
    const table = TEMPLATE_TABLES$1[className];
    const type = FAMILY_BY_CLASS[className];
    for (const key of Object.keys(table)) {
        const template = table[key];
        ANIMATION_REGISTRY[key] = {
            effect: key,
            type,
            presetKeys: [key],
            presetClass: template.presetClass,
            presetId: template.presetId,
            presetSubtype: template.presetSubtype,
            directionEncoding: 'none',
            match: 'exact',
            defaultFill: 'hold',
            defaultDuration: template.defaultDuration,
            source: 'corpus',
        };
    }
}
/** 会被显式拒绝的效果名：它们能顺着原型链伪装成注册表里的条目。 */
const FORBIDDEN_EFFECT_NAMES = ['__proto__', 'constructor', 'prototype'];
/** 合法的方向取值（只用于报错信息里列出可用方向）。 */
const VALID_DIRECTIONS = [
    'up',
    'down',
    'left',
    'right',
    'topLeft',
    'topRight',
    'bottomLeft',
    'bottomRight',
];
/**
 * 机器可读的错误码（D-10）。
 *
 * 一个码对应一个错误站点：码挂在 `error.code` 上，文案首部带 `[<code>]` 标记，
 * 两处同时给 —— 下游既能按码分支，也能按文案匹配。
 *
 * 本表**不导出**：它是 `registry.ts` 的内部细节；对外契约面仍是 6 个契约符号 +
 * 5 个非契约兼容符号 = 11 个运行时导出（D-14）。
 */
const ERROR_CODES = Object.freeze({
    /** 未知名：效果名不在注册表里。 */
    UNKNOWN_EFFECT: 'E-ANIM-101',
    /** 保留名：`__proto__` / `constructor` / `prototype`（原型链防御）。 */
    RESERVED_NAME: 'E-ANIM-102',
    /** 家族不符：`opts.type` 与条目家族不一致 —— D-19 路线 A 下定义保留，已无 throw 点。 */
    TYPE_MISMATCH: 'E-ANIM-103',
    /** 方向被拒：方向已折进键名，不再单独传。 */
    DIRECTION_REJECTED: 'E-ANIM-104',
    /** 参数被拒：白名单为空，任何参数键都不接受。 */
    PARAMS_REJECTED: 'E-ANIM-105',
    /** 未知 presetKey：模板键不在四张模板表里。 */
    UNKNOWN_PRESET_KEY: 'E-ANIM-106',
    /** 非法 type：不是 in / out / attention / path 四个家族名之一 —— 定义保留，已无 throw 点。 */
    INVALID_TYPE: 'E-ANIM-107',
});
/**
 * 统一错误出口：`ERROR: <api>() error: [<code>] <原因>`（D-15 + D-10）。
 *
 * 给了 `code` 时：文案首部插入 `[<code>]` 标记，并在错误对象上挂 `error.code`；
 * 没给 `code` 时退回纯文案形态（`ERROR: <api>() error: <原因>`）。
 *
 * @param {string} api 出错的 API 名
 * @param {string} reason 失败原因
 * @param {string} [code] 机器可读错误码（见 `ERROR_CODES`）
 * @returns {Error} 构造好的错误对象
 */
function resolverError(api, reason, code) {
    const message = code === undefined
        ? `ERROR: ${api}() error: ${reason}`
        : `ERROR: ${api}() error: [${code}] ${reason}`;
    const error = new Error(message);
    if (code !== undefined) {
        error.code = code;
    }
    return error;
}
/** 把调用方给的取值转义后再放进错误信息，避免回显被当成结构化内容。 */
function escapeForMessage$2(value) {
    return escapeTemplateValue(typeof value === 'string' ? value : String(value));
}
/** 未知效果名的错误：必须点名被拒的名字，并列出全部可用效果名（不截断）。 */
function unknownEffectError(effect) {
    const shown = escapeForMessage$2(effect);
    if (typeof effect === 'string' && FORBIDDEN_EFFECT_NAMES.indexOf(effect) !== -1) {
        return resolverError('resolveEffect', `拒绝保留属性名 "${shown}"：它会顺着原型链伪装成注册表条目（原型防御）。\n` +
            formatAvailableNames('可用效果名'), ERROR_CODES.RESERVED_NAME);
    }
    return resolverError('resolveEffect', `未知效果名 "${shown}"（效果名大小写敏感；键名形如 entrance_fade、exit_zoom_out_bottom）。\n` +
        formatAvailableNames('可用效果名'), ERROR_CODES.UNKNOWN_EFFECT);
}
/**
 * 拒绝参数。
 *
 * D3-38：`params` 面**永久关闭** —— 库内 103 条模板没有参数面，任何参数键都在
 * 渲染前被拒；错误信息点名调用方传的键，并说明效果参数已折进实例键名。
 * 空对象视同「未给」，不改变任何输出（PRM-01 的空输入边）。
 */
function validateParams(effect, params) {
    const keys = Object.keys(params).sort();
    if (keys.length === 0) {
        return {};
    }
    throw resolverError('resolveEffect', `效果 "${escapeForMessage$2(effect)}" 不接受参数 ` +
        `${keys.map((key) => `"${escapeForMessage$2(key)}"`).join('、')}：` +
        `库内 103 条模板无参数面；效果参数已折进实例键名（如 entrance_fade_from_bottom）。`, ERROR_CODES.PARAMS_REJECTED);
}
/**
 * 查一个效果名的映射条目。
 *
 * @param {string} effect 效果名（实例键）
 * @returns {EffectMapping|undefined} 命中返回条目，未命中返回 undefined
 */
function getRegistryEntry(effect) {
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
/**
 * 渲染「可用名清单」：按名字前缀分族、每族带计数、不截断（D-09 / X-03）。
 *
 * 分族轴是**名字前缀**（键名第一个下划线之前的片段），不是 presetClass、也不是
 * type：8 个 `entrance_spin_*` 键的 presetClass 是 emph、type 是 attention，但名字
 * 前缀是 entrance —— 只有按名字前缀分族，展平后的序列才与 `listEffects()` 的全局
 * 字典序逐项相同（AC-30）。
 *
 * 族序按前缀字典序（emphasis < entrance < exit < path），族内用默认
 * `Array.prototype.sort()`（禁止 localeCompare，AC-20）。名字集合取自
 * `ANIMATION_REGISTRY` —— 不另建第二份真相源（D-07）。
 *
 * @param {string} label 清单标题（「可用效果名」或「可用 presetKey」）
 * @returns {string} 多行清单文本
 */
function formatAvailableNames(label) {
    const names = Object.keys(ANIMATION_REGISTRY).sort();
    const families = new Map();
    for (const name of names) {
        const cut = name.indexOf('_');
        const prefix = cut === -1 ? name : name.slice(0, cut);
        const bucket = families.get(prefix);
        if (bucket) {
            bucket.push(name);
        }
        else {
            families.set(prefix, [name]);
        }
    }
    const prefixes = Array.from(families.keys()).sort();
    const lines = [];
    lines.push(`${label}（共 ${names.length} 个）：`);
    lines.push(`按名字前缀分族（${prefixes.join(' / ')}），每族一行并标注条数。`);
    for (const prefix of prefixes) {
        const bucket = families.get(prefix);
        lines.push(`  ${prefix}（${bucket.length} 个）：${bucket.join('、')}`);
    }
    return lines.join('\n');
}
/**
 * 按模板键取模板正文。
 *
 * 函数名保留（引擎与 `gen-xml` 都按这个名字调用），但键的含义已经换成实例键：
 * `entrance_fade` / `exit_zoom_out_bottom` / …，不再是三元组
 * （三元组在一张模板里不再唯一：13 个 emphasis_grow_shrink_* 共用 `emph:6:0`）。
 *
 * @param {string} presetKey 模板键（实例键）
 * @returns {string} 模板正文
 * @throws {Error} 找不到时抛错，错误信息里列出全部可用键（不截断）
 */
function getTemplateByPresetKey(presetKey) {
    if (typeof presetKey === 'string') {
        for (const className of Object.keys(TEMPLATE_TABLES$1)) {
            const table = TEMPLATE_TABLES$1[className];
            if (Object.prototype.hasOwnProperty.call(table, presetKey)) {
                return table[presetKey].xml;
            }
        }
    }
    throw resolverError('getTemplateByPresetKey', `未知 presetKey "${escapeForMessage$2(presetKey)}"（键是实例键，如 entrance_fade；三元组 ` +
        `entr:10:0 已不再作为键）。\n` + formatAvailableNames('可用 presetKey'), ERROR_CODES.UNKNOWN_PRESET_KEY);
}
/** 把 presetID 归一成一个整数；写法不合法时返回 null（不是 0）。 */
function normalizePresetID(presetID) {
    if (typeof presetID === 'number') {
        return Number.isFinite(presetID) ? presetID : null;
    }
    if (typeof presetID === 'string') {
        const trimmed = presetID.trim();
        if (!/^[0-9]+$/.test(trimmed)) {
            return null;
        }
        return Number(trimmed);
    }
    return null;
}
/**
 * 按 (presetClass, presetID) 这一对查模板库。
 *
 * 粒度就是这一对 —— `presetSubtype` **不参与**匹配：同一个 presetID 下的
 * 多个 subtype 全部命中，列在 `presetKeys` 里。
 *
 * `isCombo` 的判据是「这一对**命中多于一个注册表实例键**」：语料 1:1 意味着
 * 每个注册表条目只含一个实例键（所以「组合体成员键集合」恒为空），但一个三元组
 * 可以命中多个注册表条目（实测 30 个三元组里 18 个如此，如 emph:6 命中 12 个）。
 * 因此 `isCombo` **不是恒假**，也不是按行为节点计数（并行兄弟段会误报）。
 *
 * 只读查询：不改注册表、不改模板表，也**从不抛错** —— 查不到就是查不到。
 *
 * @param {string} presetClass `entr` | `emph` | `exit` | `path`
 * @param {number|string} presetID PowerPoint presetID
 * @returns {EffectByPresetResult} 命中情况
 */
function getEffectByPreset(presetClass, presetID) {
    if (typeof presetClass !== 'string' || !TEMPLATE_CLASS_NAMES.has(presetClass)) {
        return { found: false, presetKeys: [], isCombo: false, isPath: false, templateCount: 0 };
    }
    const wanted = normalizePresetID(presetID);
    if (wanted === null) {
        return { found: false, presetKeys: [], isCombo: false, isPath: false, templateCount: 0 };
    }
    const table = TEMPLATE_TABLES$1[presetClass];
    const presetKeys = [];
    for (const key of Object.keys(table)) {
        const template = table[key];
        if (!template || template.presetClass !== presetClass || template.presetId !== wanted) {
            continue;
        }
        presetKeys.push(template.presetKey);
    }
    if (presetKeys.length === 0) {
        return { found: false, presetKeys: [], isCombo: false, isPath: false, templateCount: 0 };
    }
    // X-01：返回的键清单一律升序（默认 sort()，禁止 localeCompare —— AC-20）。
    // 只改这里的返回序：生成器的分表顺序一字不动（AC-57）。
    presetKeys.sort();
    return {
        found: true,
        presetKeys,
        // 三元组命中多于一个实例键 ⇒ 组合体；单一实例键 ⇒ 不是组合体。
        isCombo: presetKeys.length > 1,
        isPath: presetClass === 'path',
        templateCount: presetKeys.length,
    };
}
/**
 * 把效果名解析成模板。
 *
 * 本层只接触 `effect` / `direction` / `params` 三个输入：
 *
 *   - ① 效果名在注册表里且大小写敏感；
 *   - ② `type` 被**忽略**（D-19 路线 A）：容忍但不生效 —— 不读、不验、不记
 *     warning，族恒由条目的 `presetClass` 决定（`entr`⇒in、`emph`⇒attention、
 *     `exit`⇒out、`path`⇒path）；
 *   - ⑧ 方向不再单独写 —— 键名自带方向（文档 §5），传 `direction` 直接报错。
 *
 * 语料重建后没有降级映射、没有组合体、没有参数面：命中就是 1:1。
 *
 * @param {string} effect 效果名（实例键）
 * @param {ResolveOptions} [opts] 选项；传 `null` 等同于不传（缺省归一，不新增错误码）
 * @returns {ResolveResult} 解析结果
 * @throws {Error} 效果名不存在、方向或参数不合法时抛错
 */
function resolveEffect(effect, opts) {
    const options = opts || {};
    const entry = getRegistryEntry(effect);
    if (!entry) {
        throw unknownEffectError(effect);
    }
    if (options.direction !== undefined) {
        throw resolverError('resolveEffect', `效果 "${escapeForMessage$2(effect)}" 的方向已折进动画键名（文档 §5），不再接受 ` +
            `direction="${escapeForMessage$2(options.direction)}"。要换方向请直接换带方向的键名` +
            `（例：entrance_fly_bottom / exit_zoom_out_right）；可用方向取值：${VALID_DIRECTIONS.join('、')}。`, ERROR_CODES.DIRECTION_REJECTED);
    }
    const requested = options.params || {};
    const validated = validateParams(effect, requested);
    const result = {
        presetKeys: entry.presetKeys.slice(),
        templates: entry.presetKeys.map((presetKey) => getTemplateByPresetKey(presetKey)),
        warnings: [],
    };
    if (Object.keys(validated).length > 0) {
        result.params = validated;
    }
    return result;
}
/* ==========================================================================
 * 非契约兼容层（D-13 / D-16 / X-02）
 *
 * 本阶段过后，非契约兼容层只剩转义工具 `escapeTemplateValue` 一项（它不属于
 * 6 个契约面，但被 src/slide.ts 与 engine.ts 使用）。其余四个符号（方向预设表 /
 * 方向参数派生 / 按 presetKey 列参数键 / 按 presetKey 校验参数）已在本阶段物理
 * 删除，调用方已全部迁完（D3-38 / D3-39）。
 * ========================================================================== */
/**
 * 把调用方给的取值转义成可以安全写进占位符的文本。
 *
 * 回填 `__ID__` / `__SPID__` 等占位符时必须走这里，否则用户数据会被
 * PowerPoint 当成结构解析。
 *
 * @deprecated 非契约兼容符号（D-13）：不属于 6 个契约面，只为兼容
 * src/animations/engine.ts 与 src/slide.ts 的既有导入而保留；物理删除推迟到
 * Phase 03/04/05（D-16）。
 */
function escapeTemplateValue(value) {
    return encodeXmlEntities(value === undefined || value === null ? '' : String(value));
}

/**
 * 触发表 —— 触发方式的词表、`nodeType` 映射、触发树规划与 par 三层切分工具。
 *
 * 边界（锁定决策）：
 *
 *   - D3-10：触发语义只靠内层行为节点上的 `<p:cTn nodeType>` 区分 ——
 *     `clickEffect` / `withEffect` / `afterEffect`；`stCondLst` 沿用模板的
 *     `<p:cond delay="…"/>`，库不自己发明 `evt` 引用条件。
 *   - D3-11：「前一个效果」= 配置数组里的前一个。`meantime` / `auto` 挂在
 *     **最近的 click 组拥有者**下（链式向上找），不挂在别的效果下；组拥有者
 *     与它的嵌套子效果在最终 XML 里**平级**（同一个中层 par 的 childTnLst）。
 *   - D3-12：页内第一个效果是 `meantime` 时按 `click` 渲染（它自己成一个 click
 *     组拥有者）；页内第一个效果是 `auto` 时直接抛错 —— 这一页还没有可依附的
 *     前一个触发源。
 *   - D3-09：嵌套效果只保留**含 `presetID=` 的最内层行为 par**；外层
 *     `cond delay="indefinite"` 与中层 `cond delay="0"` 一并丢弃。
 *   - D3-19 / D3-23 已退役：一个实例键恒定命中**一条**模板（语料里没有
 *     「一个效果名对应多张模板」的效果）—— 触发层不规划兄弟段，也不给
 *     同组内的多段效果预留位置。
 *   - D3-35：`grpId` 按**效果段**递增（从 0 起，页内唯一），不按点击组、
 *     不按目标形状归并 —— 归组口径与 `grpId` 口径互不相干，本文件只管前者。
 *   - D3-33 / D3-34：`<p:bldLst>` **默认不输出**，`<p:bldP>` 也就没有 ——
 *     段落构建表由引擎侧的内部布尔开关控制，触发层不产出它。
 *
 * 本文件只做**结构判断**：谁是组拥有者、模板的三层 par 怎么切、childTnLst 的
 * 内容往哪儿插。它不碰 token 替换（那是 `engine.ts` 的活），也不建索引、不加
 * 缓存。查表逻辑一律留在 `registry.ts`。
 */
/** 触发方式 ⇒ 内层行为节点上的 `nodeType`（D3-10）。 */
const NODE_TYPE_BY_TRIGGER = {
    click: 'clickEffect',
    meantime: 'withEffect',
    auto: 'afterEffect',
};
/**
 * 结构性错误的形状。
 *
 * 与 `engine.ts` 的 `engineError` 同形（契约 `ERROR: <api>() error: <原因>`，
 * D3-04）。这里自己拼一份而不从 `engine.ts` 导入 —— `engine.ts` 依赖本文件，
 * 反向 import 会成环。
 *
 * `api` 是**调用方的 API 名**：旧入口 `genXmlAnimation` 保持原样，整页入口
 * `addAnimation` 用自己的名字（原因文本不变，只换前缀）。
 *
 * @param {string} reason 原因
 * @param {string} [api] 调用方的 API 名（默认 `genXmlAnimation`）
 * @returns {Error} 带统一前缀的错误
 */
function triggerError(reason, api = 'genXmlAnimation') {
    return new Error(`ERROR: ${api}() error: ${reason}`);
}
/**
 * 规划触发树 —— 决定「哪个效果是组拥有者、谁挂在谁下面」。
 *
 * 规则（口径固定在这里，引擎不再自己判断归属，T-03-13）：
 *
 *   - 第 1 个效果：`meantime` 归一成 `click`（D3-12）；`auto` 直接抛错 ——
 *     页面上还没有可依附的前一个触发源。
 *   - 第 2 个及以后：`click` 自成一个新组拥有者；`meantime` / `auto` 挂到
 *     **最近的 click 组拥有者**下（链式向上找，D3-11）。
 *
 * @param {AnimationTrigger[]} kinds 配置数组里各效果的触发方式（顺序 = 配置顺序）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {TriggerNode[]} 触发树（顶层节点 = 组拥有者，顺序 = 配置顺序）
 */
function planTriggerTree(kinds, api = 'genXmlAnimation') {
    if (!Array.isArray(kinds) || kinds.length === 0) {
        throw triggerError('动画配置为空（至少要给一个效果）。', api);
    }
    const tree = [];
    let owner = null;
    for (let index = 0; index < kinds.length; index++) {
        const kind = kinds[index];
        if (!Object.prototype.hasOwnProperty.call(NODE_TYPE_BY_TRIGGER, kind)) {
            throw triggerError(`trigger 只能是 click / meantime / auto，收到 "${String(kind)}"。`, api);
        }
        if (index === 0 && kind === 'auto') {
            throw triggerError("第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。", api);
        }
        if (kind === 'click' || index === 0) {
            // 新的组拥有者：`click` 直接成组；页内首个 `meantime` 归一成 `click`（D3-12）。
            owner = { kind: 'click', index, children: [] };
            tree.push(owner);
            continue;
        }
        // `meantime` / `auto`：挂到最近的 click 组拥有者下（D3-11）。
        if (!owner) {
            throw triggerError(`第 ${index + 1} 个效果没有可依附的 click 组拥有者。`, api);
        }
        owner.children.push({ kind, index, children: [] });
    }
    return tree;
}
/**
 * 判断一个配对 token 是不是**闭合**标签。
 *
 * token 形如 `<p:par>` / `</p:par>` —— 闭合标签的斜杠在**第 2 个字符**
 * （第 1 个字符是 `<`）。
 *
 * @param {string} token 配对 token
 * @returns {boolean} 是不是闭合标签
 */
function isClosingTag(token) {
    return typeof token === 'string' && token.charAt(1) === '/';
}
/**
 * 扫出原文里所有配对完整的 `<p:par>` 段。
 *
 * 栈式配对 —— **不**用「碰到的第一个 `</p:par>` 就是本层的」那种猜法。
 *
 * @param {string} text 原文
 * @returns {ParSegment[]} 配对完整的段
 */
function scanParSegments(text) {
    const segments = [];
    const stack = [];
    const tokenRe = /<p:par\b[^>]*>|<\/p:par>/g;
    let token = tokenRe.exec(text);
    while (token !== null) {
        if (isClosingTag(token[0])) {
            const start = stack.pop();
            if (typeof start === 'number') {
                segments.push({ start, end: token.index + token[0].length });
            }
        }
        else {
            stack.push(token.index);
        }
        token = tokenRe.exec(text);
    }
    return segments;
}
/**
 * 找包住目标段的那一段（体积最小的那段 = 层级最内的那层）。
 *
 * @param {ParSegment[]} segments 全部段
 * @param {ParSegment} target 目标段
 * @returns {ParSegment|null} 包住它的最小段（没有则 null）
 */
function enclosingSegment(segments, target) {
    let best = null;
    for (const segment of segments) {
        if (segment.start >= target.start || segment.end <= target.end)
            continue;
        if (!best || segment.end - segment.start < best.end - best.start)
            best = segment;
    }
    return best;
}
/**
 * 把一段模板 XML 切成「外层 / 中层 / 最内层行为 par」三段。
 *
 * 判据：含 `presetID=` 的那段是**最内层行为 par**（D3-09）；包住它的那段是中层；
 * 再包一层的是外层。三段都是**原文切片**，一个字符都没动过。
 *
 * @param {string} parXml 模板正文（一段完整的 par）
 * @param {string} [presetKey] 模板键（只进错误消息，便于定位）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {ParLayers} 三段原文 + 它们在原文里的下标范围
 */
function splitParLayers(parXml, presetKey, api = 'genXmlAnimation') {
    const text = typeof parXml === 'string' ? parXml : '';
    const label = presetKey ? `模板 ${presetKey} ` : '模板 ';
    const segments = scanParSegments(text);
    // 最内层 = 含 presetID 的那一段里最小的那个（D3-09）。
    let inner = null;
    for (const segment of segments) {
        if (text.slice(segment.start, segment.end).indexOf('presetID=') === -1)
            continue;
        if (!inner || segment.end - segment.start < inner.end - inner.start)
            inner = segment;
    }
    if (!inner) {
        throw triggerError(`${label}的 par 骨架异常：找不到带 presetID 的最内层 par。`, api);
    }
    const middle = enclosingSegment(segments, inner);
    if (!middle) {
        throw triggerError(`${label}的 par 骨架异常：找不到包住最内层 par 的中层 par。`, api);
    }
    const outer = enclosingSegment(segments, middle);
    if (!outer) {
        throw triggerError(`${label}的 par 骨架异常：找不到包住中层 par 的外层 par。`, api);
    }
    return {
        outer: text.slice(outer.start, outer.end),
        middle: text.slice(middle.start, middle.end),
        inner: text.slice(inner.start, inner.end),
        ranges: {
            outer: { start: outer.start, end: outer.end },
            middle: { start: middle.start, end: middle.end },
            inner: { start: inner.start, end: inner.end },
        },
    };
}
/**
 * 把某个 par **自己那层**的 `<p:childTnLst>` 内容整段换成给定子片段。
 *
 * 「自己那层」= 深度 0 的那一个 `<p:childTnLst>`：嵌套在里面的 childTnLst
 * （如最内层行为 par 自己的那个）不算数 —— 定位靠**配对扫描**，不靠
 * 「第一个闭合标签就是本层的」这种猜法。
 *
 * @param {string} parXml 一段 par 的原文
 * @param {string[]} children 新的子片段（按顺序拼进 childTnLst）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string} 换过内容的 par 原文
 */
function replaceChildTnLstContent(parXml, children, api = 'genXmlAnimation') {
    const text = typeof parXml === 'string' ? parXml : '';
    const tokenRe = /<p:childTnLst\b[^>]*>|<\/p:childTnLst>/g;
    let depth = 0;
    let openEnd = -1;
    let closeStart = -1;
    let token = tokenRe.exec(text);
    while (token !== null) {
        if (isClosingTag(token[0])) {
            depth -= 1;
            if (depth === 0 && openEnd !== -1) {
                closeStart = token.index;
                break;
            }
        }
        else {
            if (depth === 0)
                openEnd = token.index + token[0].length;
            depth += 1;
        }
        token = tokenRe.exec(text);
    }
    if (openEnd === -1 || closeStart === -1) {
        throw triggerError('par 骨架异常：找不到 <p:childTnLst> 内容段。', api);
    }
    const body = (Array.isArray(children) ? children : [])
        .map((one) => (typeof one === 'string' ? one : ''))
        .join('');
    return text.slice(0, openEnd) + body + text.slice(closeStart);
}

/**
 * Phase 3 动画拼装引擎 —— 把「自定义 ID + 一条（或一组）配置」拼成整段 `<p:timing>`。
 *
 * 边界（锁定决策）：
 *
 *   - D3-01：公开调用形态是 Slide 方法 `slide.genXmlAnimation(elId, config)`；
 *     本文件是它背后的唯一拼装入口 `buildAnimationTiming(host, elId, config)`。
 *   - D3-02：`spid` = 对象在 `host._slideObjects` 里的全局索引 + 2，与写盘同源
 *     （`src/gen-xml.ts` 的 `String(idx + 2)`）；不另建 id→spid 映射表。
 *   - D3-03：目标解析失败（找不到 / 同 ID 多个 / 类型不支持）一律抛错，
 *     不取第一个、不静默跳过。
 *   - D3-04：引擎自产的错误统一 `ERROR: genXmlAnimation() error: …`；
 *     注册表抛出的错误**原样上抛**，不 catch、不改写前缀。
 *   - D3-05：返回整段完整 `<p:timing>`（tmRoot / mainSeq 骨架 + `<p:tnLst>`），
 *     不是片段。
 *   - D3-06：id 计数器在每次调用内部完成 —— tmRoot=1、mainSeq=2 固定，
 *     效果相关的 `cTn@id` 从 3 起顺序分配；grpId 从 0 起按**效果段**顺序递增；
 *     计数器不跨调用续接。
 *   - D3-08：一次调用把整组配置收全 —— 数组按配置顺序拼一棵 `<p:timing>`，
 *     不提供 append 式的增量构建器（拼两棵 `<p:timing>` 是非法的）。
 *   - D3-09：嵌套效果（`meantime` / `auto`）**只保留含 `presetID=` 的最内层
 *     行为 par** —— 它自己的外层（`cond delay="indefinite"`）与中层
 *     （`cond delay="0"`）一并丢弃，id 也不给它们留（D3-06）。
 *   - D3-11：「前一个效果」= 配置数组里的前一个。`meantime` / `auto` 挂在
 *     **最近的 click 组拥有者**下（链式向上找）；嵌套片段与组拥有者的内层
 *     行为 par **平级**（同一个中层 par 的 `<p:childTnLst>`），排在其后。
 *   - D3-12：页内第一个效果是 `meantime` 时按 `click` 渲染；页内第一个效果是
 *     `auto` 时直接抛错 —— 这一页还没有可依附的前一个触发源。
 *   - D3-14：`delay` 只落最内层行为 par 的 `<p:cond delay="…">`，中层 par 的 cond 固定 0。
 *   - D3-16：`duration` 必填，缺失即报错并给出该模板的 `defaultDuration` 作建议值。
 *   - D3-17：模板的三层 par 骨架原样保留，引擎只做 **token 级**替换 ——
 *     `__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DELAY__` /
 *     `__DELAY_n__` / `__DUR__` / `__DUR_n__` / `__HIDEDELAY__`（共 **9** 个）；
 *     **不重建任何 `<p:cTn>`**，否则会丢掉模板自带的 accel / decel / nodePh 等属性。
 *   - D3-25 / D3-28：`duration` 是**整条链的总跨度**（SPAN 口径：等于
 *     `max(该段 delay + 该段 dur)`；在含并行兄弟段的模板上 ≠ 各段时长之和，
 *     单段模板则相等）。引擎按模板记录里的 `segments` 比例缩放**每一段**
 *     （连同它的原始起始延时）：逐段四舍五入 → 0ms 抬到 1ms → 差额由决定链
 *     终点的那一段吸收 ⇒ 渲染后整条链的跨度精确等于用户给的 `duration`。
 *   - D3-27：缩放用的逐段数据来自**模板记录**（`segments` / `chainLength`），
 *     引擎**不在运行期解析模板 XML**。
 *   - D3-29 / D3-30 / D3-31：退场模板把形状置 `hidden` 的那一条 `<p:set>`，
 *     其延时由引擎按「渲染后链长 - 1ms」**重算**，不再沿用
 *     语料字面值（499 / 699）；隐藏点靠模板里的 `__HIDEDELAY__` 占位符认出，
 *     不靠 XML 结构猜测。
 *     该 `<p:set>` 位于带 `presetID` 的效果 `<p:cTn>` 的 `childTnLst` 内，
 *     它的 `<p:cond delay>` 是**相对效果起点**的；效果 cTn 自己的 `cond delay`
 *     已经承担了 `config.delay`，所以这里写的只是相对量。绝对隐藏时刻 =
 *     效果 cTn 的 delay + 渲染后链长 - 1ms。
 *   - D3-33 / D3-34：**默认不输出 `<p:bldLst>` / `<p:bldP>`**（真实 PowerPoint
 *     形状级动画 104/104 页没有 `bldLst`）。`grpId` 仍按效果段分配并写入内层
 *     `<p:cTn>`，页内唯一；需要 `bldLst` 时由**内部**布尔开关开启（Phase 4
 *     才对外暴露），开启后与该页 `grpId` 集合双向覆盖。
 *   - D3-35：`grpId` 按**效果段**递增（从 0 起，页内唯一），不按点击组、
 *     不按目标形状归并。
 *   - D3-36：`fill` 保留覆写能力（config 显式给 fill 时按 config 定点覆写），
 *     **未给时保留模板自带的 `hold`**，不再按家族推导。
 *
 * 库的口径（104 页 WPS 语料重建后的实测值）：
 *
 *   - **103** 条模板 / **103** 个实例键；语料里**没有**「一个效果名对应多张模板」
 *     的效果（一条实例键恒定命中一张模板）⇒ 渲染层不再有多段兄弟分支，
 *     与它独占的整链结束标记通道全部删除。
 *   - 链长实测：entrance_bounce = 2000 / emphasis_teeter = 700 /
 *     entrance_appear = 0（零链模板，只有一段 1ms 的显隐 set）。
 *   - 隐藏时刻由生成器占位符化（`__HIDEDELAY__`）给出，引擎只负责重算。
 *
 * 三步分工：
 *
 *   1. `prepareEffects` —— 只解析、只校验，**不产出任何 XML**；
 *   2. `renderEffectSegments` —— 只回填 token，按「效果顺序 → 段顺序 →
 *      模板内 `__ID__` 出现顺序」出片段；
 *   3. `renderTimingEnvelope` —— 只拼外壳（tmRoot / mainSeq / 可选的 `<p:bldLst>`）。
 *
 * 三条不变式（GEN-04 / GEN-05）：
 *
 *   1. **id 唯一** —— 同一次调用内所有 `<p:cTn>@id` 两两不同。tmRoot=1、
 *      mainSeq=2 固定占掉，效果相关的 id 从 3 起，按「效果顺序 → 段顺序 →
 *      模板内 `__ID__` 出现顺序」连续分配；一个模板消耗几个号，就看它身上
 *      有几个 `__ID__`。计数器活在调用内部，**不跨调用续接**。
 *   2. **grpId 唯一且递增** —— grpId 从 0 起按**效果段**顺序分配（不是按效果
 *      分配），页内唯一（D3-35）。
 *   3. **bldLst 默认不输出** —— 默认形态的输出里没有 `<p:bldLst>` 与 `<p:bldP>`；
 *      内部开关打开时每个**效果段**在 `<p:bldLst>` 里**恰好**一条
 *      `<p:bldP spid grpId animBg="1"/>`，与该页 `grpId` 集合双向覆盖（D3-34）。
 *
 * 「先校验、后产出」：任何一个配置解析不过，整次调用抛错，
 * 绝不返回半棵 `<p:timing>`（GEN-01）。
 *
 * 查找逻辑一律留在 `registry.ts`：效果名走 `resolveEffect`、实例键走
 * `getTemplateByPresetKey`；本文件不另建查询入口，也不加索引或缓存 ——
 * 那会让「谁说了算」变成两处。
 */
/** 模板分类表（按 presetClass 分文件，与 `registry.ts` 同源）。 */
const TEMPLATE_TABLES = {
    entr: entranceTemplates,
    emph: emphasisTemplates,
    exit: exitTemplates,
    path: pathTemplates,
};
/**
 * 家族映射（type → presetClass）—— 全仓唯一一份。
 *
 * `type` 是调用方写的家族名（in / out / attention / path），`presetClass` 是模板库
 * 里的分类名（entr / exit / emph / path）；两边不同名，必须显式换算。
 * 效果名入口的家族由注册表给出，presetKey 入口的家族由模板的 `presetClass` 反推。
 * 两张表只做 presetClass 与家族名的换算，不再服务任何 type 一致性校验
 * （D-19 路线 A 已废止该校验）。
 */
({
    in: PRESET_CLASS.ENTR,
    out: PRESET_CLASS.EXIT,
    attention: PRESET_CLASS.EMPH,
    path: PRESET_CLASS.PATH,
});
/** `TYPE_TO_PRESET_CLASS` 的逆映射（presetClass → type）。 */
const PRESET_CLASS_TO_TYPE = {
    entr: 'in',
    exit: 'out',
    emph: 'attention',
    path: 'path',
};
/**
 * 扩展属性（`accel` / `decel` / `autoRev`）的落层开关（04-04「修正 1」，对 D-14 的落点细化）。
 *
 * - `'behavior'`（默认，也是真实样本的落点：`autoRev="1"` 22/22 都在这一层）⇒
 *   写到每个行为节点 `<p:cBhvr>` 层的 cTn —— 那一层带 `dur`，而 accel / decel
 *   是「占时长的百分比」，没有 dur 就没有基准；
 * - `'effect'` ⇒ 四个属性全部写到效果级 cTn（带 `presetID` 的那个）。
 *
 * **一次只写一层**：两层都写会让同一段曲线被复合两次（PowerPoint 只认一个节点的属性），
 * 所以这里没有一个「都写」的取值。
 */
const BEHAVIOR_ATTR_TARGET = 'behavior';
/**
 * `p:ST_TLTime` 的上界 —— `xsd:unsignedInt`（无符号 32 位，4294967295）。
 *
 * `dur` / `delay` / `repeatCount` 三类属性都是这个类型：
 *   - `dur` / `delay` 单位是毫秒；
 *   - `repeatCount` 单位是千分之一（1000 = 播 1 次）。
 *
 * 超界的值写进 `slideN.xml` 会产出 schema 非法的文件，PowerPoint 打开时可能
 * 进入「修复」流程。校验层必须在上界处拦下（REVIEW WR-12）。
 */
const MAX_TL_TIME = 4294967295;
/**
 * 把一个时间值写成属性字面量（`p:ST_TLTime`：十进制、无符号 32 位整数）。
 *
 * 兜底两件事：
 *   1. 小数截断（`Math.trunc`）—— 属性值必须是整数；
 *   2. **指数形式绝不出现在属性值里** —— `String(1e21)` 是 `"1e+21"`，
 *      那不是合法的 `unsignedInt` 词法；超出安全整数的值改用 `BigInt` 落成
 *      十进制串（`"1000000000000000000000"`）。
 *
 * 正常路径上校验层已经把取值限死在 `[0, MAX_TL_TIME]`，这里是最后一道网。
 *
 * @param value 时间值（毫秒 / 千分之一）
 * @returns {string} 十进制整数串
 */
function tlTimeLiteral(value) {
    if (!Number.isFinite(value)) {
        return '0';
    }
    const truncated = Math.trunc(value);
    if (Number.isSafeInteger(truncated)) {
        return String(truncated);
    }
    return BigInt(truncated).toString();
}
/**
 * spid 与「对象索引 + 2」不同源的目标类型：表格 / 媒体 / 在线 / 表格单元格 / 备注。
 *
 * 表格走 `intTableNum * slide._slideNum + 1`、媒体走 `mediaRid + 2`
 * （`src/gen-xml.ts` 的表格分支与媒体分支），拿 `idx + 2` 去指会指错对象。
 */
const UNSUPPORTED_TARGET_TYPES = [
    SLIDE_OBJECT_TYPES.table,
    SLIDE_OBJECT_TYPES.media,
    SLIDE_OBJECT_TYPES.online,
    SLIDE_OBJECT_TYPES.tablecell,
    SLIDE_OBJECT_TYPES.notes,
];
/**
 * `<p:timing>` 外壳的固定部分（tmRoot=1、mainSeq=2，D3-05 / D3-06）。
 *
 * **`<p:seq>` 必须带 `prevCondLst` / `nextCondLst`**（debug 会话
 * node-demo-animation-noop 的第 2 个根因）。
 *
 * `mainSeq` 的 `<p:seq>` 除了 `<p:cTn>` 之外还要写这两个条件表：
 *
 * ```xml
 * <p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>
 * <p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>
 * ```
 *
 * `nextCondLst` 的 `evt="onNext"` + `p:sldTgt` 就是「用户按下鼠标/空格 → 把这一次
 * 推进动作交给 mainSeq」的挂载点。mainSeq 下挂的点击组 `<p:cTn>` 用的都是
 * `<p:cond delay="indefinite"/>`，意思就是「等一次点击」；**没有 nextCondLst，序列
 * 就没有接收点击推进的条件源**，这些点击组永远等不到触发。
 *
 * 症状正是「动画窗格里有条目（时间线树被解析出来了），但放映时点击不播放」——
 * 与 fill 极性反了时的表现一模一样，所以只看动画窗格是分辨不出来的。
 *
 * 证据：真实 PowerPoint 导出样本 `demos/node/PptxGenJS_Demo_Node/ppt/slides/slide1.xml`
 * （= `动画示例.xml`，PowerPoint 15.0 导出，82 个效果可正常播放）里，
 * `<p:prevCondLst>` / `<p:nextCondLst>` **各恰好出现 1 次**，位置就是 `mainSeq` 的
 * `<p:seq>` 上，字节与上面两行完全一致。
 *
 * OOXML schema（ECMA-376 `CT_TLTimeNodeSequence`）把这两个元素定义成 `minOccurs="0"`，
 * 所以少写不会让文件「非法」，但 PowerPoint 自己的产物从不省 —— 少写就等于没有点击推进源。
 */
const TIMING_HEAD = '<p:timing><p:tnLst><p:par>' +
    '<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">' +
    '<p:childTnLst><p:seq concurrent="1" nextAc="seek">' +
    '<p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>';
const TIMING_BODY_CLOSE = '</p:childTnLst></p:cTn>' +
    '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>' +
    '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>' +
    '</p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>';
const TIMING_TAIL = '</p:timing>';
/**
 * `<p:bldLst>` 的开闭标签（D3-33 / D3-34）。
 *
 * **默认不输出** —— 真实 PowerPoint 的形状级动画 104/104 页没有 `bldLst`，
 * Phase 5 实测的 42 页语料同样 0 条。段落构建表由**内部**布尔开关控制
 * （`buildPageAnimationTiming` 的最后一个参数，默认 `false`），Phase 4
 * 才对外暴露。
 */
const BLD_LST_OPEN = '<p:bldLst>';
const BLD_LST_CLOSE = '</p:bldLst>';
/**
 * 引擎自产的错误（契约 `ERROR: <api>() error: <原因>`，D3-04）。
 *
 * `api` 是**调用方的 API 名**：原因文本逐字不变，只换前缀 —— 旧入口
 * `genXmlAnimation` 保持原样，整页入口 `addAnimation` 用自己的名字。
 * 前缀靠**参数下传**而不是事后替换字符串：注册表自己抛的错误
 * （`ERROR: resolveEffect() error: …`）原样上抛，不会被改写。
 *
 * @param {string} reason 原因
 * @param {string} [api] 调用方的 API 名（默认 `genXmlAnimation`）
 * @returns {Error} 带统一前缀的错误
 */
function engineError(reason, api = 'genXmlAnimation') {
    return new Error(`ERROR: ${api}() error: ${reason}`);
}
/** 把调用方给的取值转义后再放进错误信息，避免回显被当成结构化内容。 */
function escapeForMessage$1(value) {
    return escapeTemplateValue(typeof value === 'string' ? value : String(value));
}
/** 取值缺失（undefined / null）。 */
function isMissing(value) {
    return typeof value === 'undefined' || value === null;
}
/**
 * 推导效果的 `fill`（D3-36）。
 *
 * `fill` 决定行为节点结束后画面留不留：`hold` = 保留行为终态（入场停在显形后、
 * 退场停在隐藏、强调停在强调结束后的状态），`remove` = 行为结束即丢弃终态
 * （形状回到动画前状态）。OOXML `ST_TLTimeFillState` 的默认值就是 `hold`。
 *
 * **D3-36 的口径**：**不再按家族推导** —— 调用方显式给了 `config.fill` 就用它
 * （定点覆写，见 `rewriteInnerFill`）；没给就**原样保留模板自带的 `fill`**，
 * 引擎一个字都不改。语料 479 处 `fill` 全是 `hold`，模板本体自带的就是对的。
 *
 * 旧的「按家族推导」分支（`FILL_BY_FAMILY`）已删除：四个家族一律推 `hold`
 * 与「保留模板自带的 hold」在库内等价，但后者才是「模板是唯一真相源」的形态。
 *
 * @param {AnimationFamily} family 效果家族（in / out / attention / path）
 * @param {'hold'|'remove'} [explicit] 调用方显式指定的 fill
 * @returns {'hold'|'remove'|undefined} 最终采用的 fill；没显式给时是 undefined
 *   （= 保留模板自带的）
 */
function deriveFillForEffect(family, explicit) {
    // 显式值优先（D3-36：保留覆写能力）；没给就保留模板自带的 fill。
    if (explicit === 'hold' || explicit === 'remove') {
        return explicit;
    }
    return undefined;
}
/**
 * 把片段里「带 presetID= 的那个 `<p:cTn>`」的 `fill` 改成指定值（D3-13）。
 *
 * **定点覆写，不重建节点**：只改那个开始标签里 `fill="…"` 的取值，标签之后的内容
 * 一个字符都不动 —— 子 `<p:set>` 上的 `fill="hold"`、`nodePh="1"`、`accel`、
 * `decel` 全部原样保留（accel/decel 留到 Phase 4 改）。
 *
 * 模板没写 `fill=` 时**不注入**一个：返回与输入逐字符相同的字符串。
 * 找不到带 `presetID=` 的 `<p:cTn>` 时抛错 —— 宁可炸，也不要静默改错地方。
 *
 * `fill` 传 `undefined` 时**整个函数原样返回**（D3-36：调用方没显式给 fill
 * 就保留模板自带的值，引擎一个字都不改）。
 *
 * @param {string} xmlSegment 一段效果片段
 * @param {'hold'|'remove'|undefined} fill 目标 fill；undefined = 不改
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string} 覆写后的片段
 */
function rewriteInnerFill(xmlSegment, fill, api = 'genXmlAnimation') {
    if (fill === undefined) {
        // D3-36：没显式给 fill ⇒ 保留模板自带的，一个字符都不动。
        return xmlSegment;
    }
    const presetAt = xmlSegment.indexOf('presetID=');
    const tagStart = presetAt === -1 ? -1 : xmlSegment.lastIndexOf('<p:cTn', presetAt);
    const tagEnd = tagStart === -1 ? -1 : xmlSegment.indexOf('>', tagStart);
    const startTag = tagEnd === -1 ? '' : xmlSegment.slice(tagStart, tagEnd);
    if (presetAt === -1 || startTag.indexOf('presetID=') === -1) {
        throw engineError('模板片段里找不到带 presetID 的行为节点，无法定位 fill。', api);
    }
    // 属性的分隔符是空格：这样 'fill=' 不会误配到别的属性名上。
    const fillAt = startTag.indexOf(' fill=');
    if (fillAt === -1) {
        // 模板没写 fill 属性：不注入，输出与输入逐字符相同。
        return xmlSegment;
    }
    const valueStart = tagStart + fillAt + ' fill='.length;
    const quote = xmlSegment.charAt(valueStart);
    if (quote !== '"' && quote !== "'") {
        return xmlSegment;
    }
    const valueEnd = xmlSegment.indexOf(quote, valueStart + 1);
    if (valueEnd === -1) {
        return xmlSegment;
    }
    return xmlSegment.slice(0, valueStart + 1) + fill + xmlSegment.slice(valueEnd);
}
/**
 * 覆写一个 `<p:cTn …>` 开始标签里的若干属性（04-04 PRM-03）。
 *
 * 三条纪律：
 *
 * 1. **只动开始标签** —— 标签之前、标签之后的内容一个字符都不碰；
 * 2. **不重复、幂等** —— 同名属性已存在就换取值，没有才插；同一段连跑两次结果相同；
 * 3. **自闭合陷阱** —— 开始标签以 `/>` 收尾时属性要插在 `/` **之前**，
 *    否则会拼出 `… accel="50000"/ >` 这种畸形标签（PowerPoint 直接报文件损坏）。
 *
 * 新属性优先插在 ` fill="` 之前：`fill` 在 XSD 里排在 `accel` / `decel` / `autoRev`
 * 之后，于是按 `repeatCount → accel → decel → autoRev` 的顺序依次调用，
 * 落下来的就是 XSD 顺序。
 *
 * @param {string} xmlSegment 一段效果片段
 * @param {number} tagStart `<p:cTn` 的起始下标
 * @param {CtnAttrEdit[]} edits 要落地的改动（按调用顺序插入）
 * @returns {string} 覆写后的片段
 */
function rewriteCtnAttributes(xmlSegment, tagStart, edits) {
    if (tagStart < 0) {
        return xmlSegment;
    }
    // 属性区从 `<p:cTn` 之后开始；每改一次都重算一次结束位置（插入/删除会改长度）。
    const attrStart = tagStart + '<p:cTn'.length;
    let segment = xmlSegment;
    for (const edit of edits) {
        const tagEnd = segment.indexOf('>', tagStart);
        if (tagEnd === -1) {
            break;
        }
        const selfClosing = segment.charAt(tagEnd - 1) === '/';
        const attrEnd = selfClosing ? tagEnd - 1 : tagEnd;
        const attrText = segment.slice(attrStart, attrEnd);
        const found = new RegExp(`\\s+${edit.name}="[^"]*"`).exec(attrText);
        if (edit.value === null) {
            // 删掉已有属性（模板自带的 accel/decel 就是这样被 `linear` 清掉的）。
            if (found) {
                const at = attrStart + found.index;
                segment = segment.slice(0, at) + segment.slice(at + found[0].length);
            }
            continue;
        }
        const attribute = `${edit.name}="${edit.value}"`;
        if (found) {
            const at = attrStart + found.index;
            segment = segment.slice(0, at) + ` ${attribute}` + segment.slice(at + found[0].length);
            continue;
        }
        const fillAt = attrText.indexOf(' fill=');
        const insertAt = fillAt === -1 ? attrEnd : attrStart + fillAt;
        segment = segment.slice(0, insertAt) + ` ${attribute}` + segment.slice(insertAt);
    }
    return segment;
}
/**
 * 找效果级 cTn 的下标 —— 带 `presetID=` 的那个行为 par 层 `<p:cTn>`。
 *
 * 定位法与 `rewriteInnerFill` 完全一致：先找 `presetID=`，再往回找最近的开标签。
 *
 * @param {string} xmlSegment 一段效果片段
 * @returns {number} 起始下标；找不到返回 -1
 */
function effectCtnStart(xmlSegment) {
    const presetAt = xmlSegment.indexOf('presetID=');
    return presetAt === -1 ? -1 : xmlSegment.lastIndexOf('<p:cTn', presetAt);
}
/**
 * 判断某个 `<p:cBhvr>` 是不是落在 `<p:set>`（可见性布尔写入）里。
 *
 * 曲线（`accel` / `decel` / `autoRev`）只对**计时行为**有意义；`<p:set>` 是把
 * 形状置成 `visible` / `hidden` 的布尔写入，不该带曲线。
 *
 * 判据：往前找最近的一个 `<p:set>` 与最近的一个 `</p:set>` —— 最近的是开标签
 * 就说明还在 set 里（`<p:set>` 不嵌套）。
 *
 * @param {string} xmlSegment 一段效果片段
 * @param {number} cBhvrAt `<p:cBhvr` 的起始下标
 * @returns {boolean} true = 这个 cBhvr 属于某个 `<p:set>`
 */
function insideVisibilitySet(xmlSegment, cBhvrAt) {
    const before = xmlSegment.slice(0, cBhvrAt);
    const openAt = before.lastIndexOf('<p:set');
    const closeAt = before.lastIndexOf('</p:set>');
    return openAt > closeAt;
}
/**
 * 找所有「计时行为」的 cTn 下标 —— `<p:cBhvr>` 之后紧跟的那个 `<p:cTn …>`（落层 D-14 修正）。
 *
 * 为什么必须落 `<p:cBhvr>` 层：`accel` / `decel` 是**时长百分比**，而带 `presetID`
 * 的行为 par 层 cTn 没有 `dur`；`<p:cBhvr>` 层才有 `dur="__DUR__"`。真实样本里
 * `accel` / `decel` / `autoRev` 出现在这一层（103 条模板里 102 条如此）；**唯一
 * 的例外是 `path_right`** —— 它把 `accel="50000" decel="50000"` 直接写在带
 * `presetID` 的效果级 cTn 上（语料事实），所以效果级那一层也要参与清写
 * （见 `applyBehaviorAttributes` 的第③步）。
 *
 * **跳过 `<p:set>`（可见性写入）与 `dur="1"` 的瞬时行为**：前者是切可见性的
 * 布尔写入，没有曲线可言；后者是 1ms 的瞬时动作。一张模板里往往既有 `<p:set>`
 * 又有真正的 `animEffect`，不跳过就会把 accel 撒到可见性写入上。这也正好让
 * 「整段没有计时行为」（如 `entrance_appear` 只有 `<p:set>`）走到回退分支。
 *
 * 注意：**不能只靠 `dur="1"` 识别 set** —— 四条 `entrance_stretch_*` 模板的
 * 可见性 `<p:set>` 写的是 `dur="__DUR_0__"`（语料里是 700，缩放后如 500），
 * 只看 dur 会把它当成计时行为，把用户只为运动段请求的缓动撒到显隐写入上。
 *
 * @param {string} xmlSegment 一段效果片段
 * @returns {number[]} 起始下标数组（升序）
 */
function behaviorCtnStarts(xmlSegment) {
    const starts = [];
    const pattern = /<p:cBhvr\b/g;
    let match;
    while ((match = pattern.exec(xmlSegment)) !== null) {
        if (insideVisibilitySet(xmlSegment, match.index)) {
            continue;
        }
        const tagStart = xmlSegment.indexOf('<p:cTn', match.index);
        if (tagStart === -1) {
            continue;
        }
        const tagEnd = xmlSegment.indexOf('>', tagStart);
        if (tagEnd === -1) {
            continue;
        }
        const durMatch = /\sdur="([^"]*)"/.exec(xmlSegment.slice(tagStart, tagEnd));
        if (!durMatch || durMatch[1] === '1') {
            continue;
        }
        starts.push(tagStart);
    }
    return starts;
}
/**
 * 把扩展参数写进一段已经回填好 token 的效果片段（04-04 PRM-03）。
 *
 * 落层（**修正 D-14**，只写一层，写两层会双重复合 / 互相抵消）：
 *
 * - `repeatCount` → 效果级 cTn（带 `presetID` 的行为 par 层）：它管「这一段播几遍」；
 * - `accel` / `decel` / `autoRev` → 每个计时行为的 `<p:cBhvr>` 层 cTn（那层才有 `dur`）；
 * - `BEHAVIOR_ATTR_TARGET === 'effect'` 时三个属性全部退回效果级（留给调试/对照组），
 *   正常不会走到；`'behavior'` 下若整段找不到计时行为，则回退效果级并报警告。
 *
 * 取值语义（`resolveExtendedBehavior` 已经算好，这里只负责写）：
 * `accel`/`decel` 为 0 ⇒ **不写**该属性并清掉模板自带的值；`autoRev` 只写 `"1"`。
 * `hasCurve === false` 且没有 `repeatCount` / `autoReverse` 时**原样返回**，
 * 保证「不给扩展参数 = 输出逐字节不变」（04-01 的冻结哈希靠这条）。
 *
 * @param {string} xmlSegment 一段效果片段（token 已回填）
 * @param {ExtendedBehaviorSpec} spec 扩展参数
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `addAnimation`）
 * @param {string[]} [warnings] 收集警告的数组（回退时追加一条，去重）
 * @returns {string} 覆写后的片段
 */
function applyBehaviorAttributes(xmlSegment, spec, api = 'addAnimation', warnings) {
    const wantsCurve = spec.hasCurve;
    const wantsRepeat = typeof spec.repeatCount === 'number';
    const wantsAutoRev = spec.autoReverse === true;
    if (!wantsCurve && !wantsRepeat && !wantsAutoRev) {
        return xmlSegment;
    }
    if (typeof xmlSegment !== 'string' || xmlSegment.length === 0) {
        return xmlSegment;
    }
    let segment = xmlSegment;
    // ① repeatCount：管「播几遍」，永远落在带 presetID 的效果级 cTn 上。
    //    p:ST_TLTime 以千分之一计（1000 = 播 1 次），API 语义是「含首次的总次数」。
    if (wantsRepeat) {
        const repeatStart = effectCtnStart(segment);
        if (repeatStart !== -1) {
            segment = rewriteCtnAttributes(segment, repeatStart, [
                { name: 'repeatCount', value: tlTimeLiteral(spec.repeatCount * 1000) },
            ]);
        }
    }
    if (!wantsCurve && !wantsAutoRev) {
        return segment;
    }
    // ② accel / decel / autoRev：落在每个计时行为的 <p:cBhvr> 层。
    const useBehaviorLayer = BEHAVIOR_ATTR_TARGET === 'behavior';
    const behaviorStarts = behaviorCtnStarts(segment) ;
    const fellBack = behaviorStarts.length === 0;
    const fallbackStart = fellBack || !useBehaviorLayer ? effectCtnStart(segment) : -1;
    const targetStarts = fellBack || !useBehaviorLayer
        ? fallbackStart === -1
            ? []
            : [fallbackStart]
        : behaviorStarts;
    if (fellBack && targetStarts.length > 0 && warnings) {
        const note = '模板片段里没有带 dur 的计时行为，accel/decel/autoRev 已回退写到效果级 cTn。';
        if (warnings.indexOf(note) === -1) {
            warnings.push(note);
        }
    }
    const edits = [];
    if (wantsCurve) {
        // 0 表示「这一端不要曲线」：不写属性，模板自带的值也清掉。
        edits.push({ name: 'accel', value: !spec.accelerate ? null : String(spec.accelerate) });
        edits.push({ name: 'decel', value: !spec.decelerate ? null : String(spec.decelerate) });
    }
    if (wantsAutoRev) {
        edits.push({ name: 'autoRev', value: '1' });
    }
    // 从后往前改：插入只会让**后面**的标签位移，倒序遍历保证前面的下标仍然有效。
    for (let i = targetStarts.length - 1; i >= 0; i--) {
        segment = rewriteCtnAttributes(segment, targetStarts[i], edits);
    }
    // ③ 效果级 cTn 上模板自带的 accel / decel 也要清掉。
    //    `path_right` 是 103 条模板里唯一一条把 `accel="50000" decel="50000"`
    //    直接写在带 presetID 的效果级 cTn 上的：行为层的清零够不着它 ⇒ 显式
    //    清零后模板值原样留下（曲线被叠加，用户的「不要曲线」没兑现）。
    //    这里只**清**（不写用户的值）：用户的曲线值落在行为层，效果级只需要
    //    「模板自带的那条曲线不再生效」。没有这两个属性的模板逐字节不变。
    if (wantsCurve && useBehaviorLayer && !fellBack) {
        const effectStart = effectCtnStart(segment);
        if (effectStart !== -1) {
            segment = rewriteCtnAttributes(segment, effectStart, [
                { name: 'accel', value: null },
                { name: 'decel', value: null },
            ]);
        }
    }
    return segment;
}
/**
 * 取效果的家族（效果名入口看注册表，presetKey 入口看模板的 presetClass）。
 *
 * D3-36：家族只服务 `fill` 推导；`type` 不再参与任何校验（D-19 路线 A：
 * 调用方给的 type 不读、不验、不透传）。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} presetKey 该效果解析出来的模板键
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {AnimationFamily} 效果家族
 */
function familyOfEffect(config, presetKey, api = 'genXmlAnimation') {
    const effect = config.effect;
    if (typeof effect === 'string' && effect.length > 0) {
        const entry = getRegistryEntry(effect);
        if (entry && entry.type) {
            return entry.type;
        }
    }
    const meta = templateMetaFor(presetKey, api);
    return PRESET_CLASS_TO_TYPE[meta.presetClass] || 'in';
}
/**
 * 把配置归一成数组。
 *
 * 单对象 → 单元素数组；空数组 → 抛错（意图不明确，抛错比猜一个更诚实）。
 *
 * @param {AnimationConfig|AnimationConfig[]} config 调用方给的配置
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {AnimationConfig[]} 配置数组
 */
function normalizeConfig(config, api = 'genXmlAnimation') {
    if (Array.isArray(config)) {
        if (config.length === 0) {
            throw engineError('动画配置为空（至少要给一个效果）。', api);
        }
        for (let index = 0; index < config.length; index++) {
            const item = config[index];
            if (!item || typeof item !== 'object') {
                throw engineError(`动画配置数组第 ${index + 1} 项不是对象。`, api);
            }
        }
        return config.slice();
    }
    if (!config || typeof config !== 'object') {
        throw engineError('动画配置必须是对象或对象数组。', api);
    }
    return [config];
}
/**
 * 把自定义 ID 解析成数字 spid。
 *
 * D3-24：直接读 `slide._slideObjects[i].options.id`，精确匹配、大小写敏感；
 * spid = 该对象的全局索引 + 2。本计划对扫描侧收窄为「只匹配非空 id」——
 * 图片路径恒定写入 `id: opt.id || ''`，把 '' 当有效 ID 会让任意一张没有
 * 自定义 ID 的图片命中；而调用方把 '' 作为目标 ID 传入时仍按无效 ID 抛错。
 *
 * @param {AnimationHost} host 宿主（只读 `_slideObjects`）
 * @param {string} elId 目标对象的自定义 ID
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {number} 目标 spid
 */
function resolveTargetSpid(host, elId, api = 'genXmlAnimation') {
    if (typeof elId !== 'string') {
        throw engineError(`目标 ID 必须是字符串，收到 ${typeof elId}。`, api);
    }
    if (elId.length === 0) {
        throw engineError('目标 ID 不能为空字符串。', api);
    }
    const objects = (host && host._slideObjects) || [];
    const hits = [];
    for (let index = 0; index < objects.length; index++) {
        const object = objects[index];
        const options = object ? object.options : undefined;
        const id = options ? options.id : undefined;
        if (typeof id === 'string' && id.length > 0 && id === elId) {
            hits.push({ index, object });
        }
    }
    if (hits.length === 0) {
        throw engineError(`页面上找不到自定义 ID "${escapeForMessage$1(elId)}" 对应的对象。`, api);
    }
    if (hits.length > 1) {
        throw engineError(`自定义 ID "${escapeForMessage$1(elId)}" 在同一页上命中 ${hits.length} 个对象（同一页的自定义 ID 必须唯一）。`, api);
    }
    const hit = hits[0];
    const type = hit.object ? hit.object._type : undefined;
    if (type && UNSUPPORTED_TARGET_TYPES.indexOf(type) !== -1) {
        throw engineError(`目标 ID "${escapeForMessage$1(elId)}" 命中的是 ${type} 类型对象，这类对象的编号与「对象索引 + 2」不同源，` +
            `暂不支持作为动画目标。`, api);
    }
    return hit.index + 2;
}
/**
 * 按 presetKey 查模板元数据（`presetClass` / `defaultDuration`）。
 *
 * 判定命中一律用 `Object.prototype.hasOwnProperty.call`，`__proto__` /
 * `constructor` / `prototype` 不得命中任何模板（T-03-16）。
 *
 * @param {string} presetKey 模板键
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {AnimationTemplate} 模板元数据
 */
function templateMetaFor(presetKey, api = 'genXmlAnimation') {
    for (const className of Object.keys(TEMPLATE_TABLES)) {
        const table = TEMPLATE_TABLES[className];
        if (Object.prototype.hasOwnProperty.call(table, presetKey)) {
            return table[presetKey];
        }
    }
    throw engineError(`模板键 "${escapeForMessage$1(presetKey)}" 不在模板库里。`, api);
}
/**
 * 效果 → 扩展参数（04-04 PRM-03 / PRM-04）。
 *
 * **不放进 `PreparedEffect`**：04-01 的冻结契约要求 `prepareEffects(...)` 的输出
 * **逐字节不变**（`tests/animation-engine.test.cjs` 用 sha256 钉死了序列化结果），
 * 多一个字段就会破约。WeakMap 不参与 `JSON.stringify`，效果对象被回收时条目自动消失。
 */
const behaviorByEffect = new WeakMap();
/** 空 spec：不写 `repeatCount`、不动 accel/decel、不动 `autoRev`（模板原生曲线原样保留）。 */
const EMPTY_BEHAVIOR = { hasCurve: false };
/**
 * 取一条效果的扩展参数。没登记过 ⇒ 空 spec（渲染层据此完全不动模板）。
 *
 * @param {PreparedEffect} effect 准备好的效果
 * @returns {ExtendedBehaviorSpec} 扩展参数
 */
function behaviorOfEffect(effect) {
    return behaviorByEffect.get(effect) || EMPTY_BEHAVIOR;
}
/**
 * 取一个扩展参数（D-13 / 04-04「口径决定 5」）：**顶层字段优先**，其次 `config.extensions[key]`。
 *
 * `extensions` 不是普通对象（`null` / 数组 / 字符串）时当作没给。除了本函数被点名
 * 读取的键（`repeatCount` / `autoReverse` / `accelerate` / `decelerate`），
 * `extensions` 里的其它键**一律不读** —— D-17 的
 * 「未识别字段静默忽略」就是这样实现的：不抛错、不告警、也不影响渲染结果。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} key 扩展参数名（顶层字段名与 `extensions` 里的键名一致）
 * @returns {unknown} 取到的原值；两处都没有返回 undefined
 */
function pickExtension(config, key) {
    const top = config[key];
    if (top !== undefined && top !== null) {
        return top;
    }
    const extensions = config.extensions;
    if (extensions && typeof extensions === 'object' && !Array.isArray(extensions)) {
        const nested = extensions[key];
        if (nested !== undefined && nested !== null) {
            return nested;
        }
    }
    return undefined;
}
/** 把报错里的取值转成可读文本：字符串带引号（`收到 "50%"`），其余原样（`收到 1.5`）。 */
function describeValue(value) {
    return typeof value === 'string' ? `"${escapeForMessage$1(value)}"` : escapeForMessage$1(value);
}
/**
 * 换算 `accelerate` / `decelerate` 的一侧（D-15 / 04-04「口径决定 7」）。
 *
 * 接受布尔（`true` ⇒ 50000 = 50%、`false` ⇒ 0）与 0–1 的有限数值（×100000）；
 * 其余一律抛错 —— 静默忽略会让调用方以为曲线生效了（D3-21 的同一原则）。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {'accelerate'|'decelerate'} key 属性名（同时决定错误文案里的词）
 * @param {string} api 调用方名字（错误前缀用）
 * @returns {number|undefined} 千分比取值（0–100000）；没给返回 undefined
 */
function resolveCurveValue(config, key, api) {
    const value = pickExtension(config, key);
    if (value === undefined) {
        return undefined;
    }
    if (typeof value === 'boolean') {
        return value ? 50000 : 0;
    }
    if (typeof value === 'number') {
        if (!isFinite(value) || value < 0 || value > 1) {
            throw engineError(`${key} 必须在 0–1 之间，收到 ${describeValue(value)}。`, api);
        }
        return Math.round(value * 100000);
    }
    throw engineError(`${key} 只接受布尔或 0–1 之间的数值，收到 ${describeValue(value)}。`, api);
}
/**
 * 读出并校验一条配置里的扩展参数（04-04 PRM-03 / PRM-04）。
 *
 * 口径（依次）：
 *
 *   - 取值位置：顶层字段优先，其次 `config.extensions[key]`（D-13）；
 *   - `repeatCount`：≥1 的整数，语义是「**含首次**的总播放次数」（单位换算在写入层：
 *     `p:cTn/@repeatCount` 是 `p:ST_TLTime` 千分之一，1000 = 播 1 次）；
 *   - `accelerate` / `decelerate`：布尔或 0–1 数值 ⇒ 千分比（0–100000）；
 *   - `easing`：数值型 `{ accel?: number; decel?: number }`（千分比 0–100000，D3-37），
 *     **只填没被显式指定的那一端**；显式的 `accelerate` / `decelerate` 优先
 *     （04-04「口径决定 3」）；
 *   - 给了任何曲线（easing / accelerate / decelerate）就 `hasCurve = true`：
 *     API 值接管该节点的 accel/decel，没给的那一端写 0（= 删掉模板自带的属性）；
 *     一个都没给 ⇒ `hasCurve = false`，模板自带的原生曲线原样保留；
 *   - `autoReverse`：只有 `=== true` 才算数（`autoRev` 只写 `"1"` —— xsd:boolean 的
 *     默认值是 false，写 `autoRev="0"` 与不写等价，所以不写）。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} api 调用方名字（错误前缀用）
 * @returns {ExtendedBehaviorSpec} 已校验、已换算的扩展参数
 */
function resolveExtendedBehavior(config, api = 'addAnimation') {
    const spec = { hasCurve: false };
    const repeatCount = pickExtension(config, 'repeatCount');
    if (repeatCount !== undefined) {
        if (typeof repeatCount !== 'number' ||
            !isFinite(repeatCount) ||
            Math.floor(repeatCount) !== repeatCount ||
            repeatCount < 1) {
            throw engineError(`repeatCount 必须是大于等于 1 的整数，收到 ${describeValue(repeatCount)}。`, api);
        }
        // 上界（REVIEW WR-12）：写入层是 `repeatCount × 1000`（千分之一），
        // 那是 `p:ST_TLTime`（xsd:unsignedInt，4294967295）。API 语义 4294968 次
        // 就会写出 4294968000 —— 超界，且 PowerPoint 可能进「修复」流程。
        if (!Number.isSafeInteger(repeatCount) || repeatCount * 1000 > MAX_TL_TIME) {
            throw engineError(`repeatCount 必须是大于等于 1 的整数，且乘以 1000 后不超过 ${MAX_TL_TIME}` +
                `（p:ST_TLTime 上界），收到 ${describeValue(repeatCount)}。`, api);
        }
        spec.repeatCount = repeatCount;
    }
    if (pickExtension(config, 'autoReverse') === true) {
        spec.autoReverse = true;
    }
    const accelerate = resolveCurveValue(config, 'accelerate', api);
    const decelerate = resolveCurveValue(config, 'decelerate', api);
    // D3-37：easing 是数值型 { accel?, decel? }（千分比 0–100000），不再有 CSS 字符串面。
    const easing = config.easing;
    const easingAccel = easing && typeof easing === 'object' ? easing.accel : undefined;
    const easingDecel = easing && typeof easing === 'object' ? easing.decel : undefined;
    if (easingAccel !== undefined ||
        easingDecel !== undefined ||
        accelerate !== undefined ||
        decelerate !== undefined) {
        spec.hasCurve = true;
        // 显式值赢；easing 只填没被显式指定的那一端；只有一端显式时另一端写 0
        // （0 在写入层等于「不写该属性」⇒ 顺手把模板自带的那一端清掉）。
        spec.accelerate = accelerate !== undefined ? accelerate : easingAccel !== undefined ? easingAccel : 0;
        spec.decelerate = decelerate !== undefined ? decelerate : easingDecel !== undefined ? easingDecel : 0;
    }
    return spec;
}
/**
 * 幅度参数（D-12）：只做取值校验，尚未落到 OOXML。
 *
 * 这些参数表达「幅度 / 尺寸」，OOXML 的预设模板里没有对应的属性可写，
 * 因此只能校验取值并告警，**不得静默丢弃**（D-12）。
 */
const AMPLITUDE_PARAM_KEYS = [
    '--ppt-slat',
    '--ppt-bar-1',
    '--ppt-bar-2',
    '--ppt-bar-3',
    '--ppt-dissolve-levels',
    '--ppt-inset',
    '--ppt-scale',
    '--ppt-peek',
    '--ppt-strip',
    '--ppt-motion-distance',
    '--ppt-motion-distance-y',
];
/**
 * 幅度参数只做取值校验 ⇒ 逐条告警（D-12，不得静默丢弃）。
 *
 * @param {Record<string,string>} params 已通过校验的参数
 * @param {string[]} warnings 告警数组（就地追加）
 */
function appendAmplitudeWarnings(params, warnings) {
    for (const key of AMPLITUDE_PARAM_KEYS) {
        if (Object.prototype.hasOwnProperty.call(params, key)) {
            warnings.push(`参数 "${key}" 只做了取值校验，尚未落到 OOXML（当前预设不支持该幅度）。`);
        }
    }
}
/**
 * 解析一条配置的效果。
 *
 * D3-20：效果名与 presetKey 是同一个行为的两条入口，二选一。
 * **注册表抛出的错误原样上抛**，引擎不 catch、不改写前缀（T-03-08）。
 *
 * 扩展参数口径（D-13 / D-17）：已知键（方向、重复次数、加减速…）由
 * `pickExtension()` 读取 —— `config` 顶层优先，其次 `config.extensions.*`；
 * **未识别的扩展字段一律忽略**：不抛错、不记 warning、不影响输出（SC4）。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {ResolvedEffect} 解析结果
 */
function resolveEffectConfig(config, api = 'genXmlAnimation') {
    const effect = config.effect;
    const presetKey = config.presetKey;
    const hasEffect = typeof effect === 'string' && effect.length > 0;
    const hasPresetKey = typeof presetKey === 'string' && presetKey.length > 0;
    if (hasEffect && hasPresetKey) {
        throw engineError('effect 与 presetKey 只能给一个（两个入口指向同一个效果，D3-20）。', api);
    }
    if (!hasEffect && !hasPresetKey) {
        throw engineError('配置里既没有 effect 也没有 presetKey，无法解析效果。', api);
    }
    if (hasPresetKey) {
        const key = presetKey;
        // 模板正文与模板**记录**必须来自同一个键：记录查不到就报错并点名该键。
        const record = templateMetaFor(key, api);
        return { templates: [record.xml], presetKeys: [key], templateRecords: [record], warnings: [], params: {} };
    }
    // 方向面已退役（D3-38）：方向折进实例键名，注册表自己拒绝 `direction` 与
    // 方向参数，错误原样上抛（D3-04 / T-03-08）。
    // D-19 路线 A：type 不读、不验、不透传 —— 未识别的扩展字段一律忽略：不抛错、
    // 不记 warning、不影响输出（SC4）；族恒由注册表的 presetClass 决定。
    const resolved = resolveEffect(effect, {
        params: config.params,
    });
    // 幅度参数：只做取值校验（D-12）⇒ 告警。
    appendAmplitudeWarnings(resolved.params || {}, resolved.warnings);
    // 模板记录：逐条按实例键查出来（正文与记录同源，D3-27）。
    const records = resolved.presetKeys.map((key) => templateMetaFor(key, api));
    return {
        templates: records.map((record) => record.xml),
        presetKeys: resolved.presetKeys.slice(),
        templateRecords: records,
        warnings: resolved.warnings || [],
        params: resolved.params || {},
    };
}
/**
 * 拼出 D3-38 的参数拒绝原因（引擎与注册表共用同一句定稿口径）。
 *
 * `params` 面永久关闭：库内 103 条模板没有参数面，效果参数已折进实例键名。
 *
 * @param {string} label 效果名 / presetKey（错误信息里的主语）
 * @param {string[]} keys 调用方传的参数键
 * @returns {string} 原因文本
 */
function paramsRejectionReason(label, keys) {
    return (`效果 "${escapeForMessage$1(label)}" 不接受参数 ` +
        `${keys.map((key) => `"${escapeForMessage$1(key)}"`).join('、')}：` +
        `库内 103 条模板无参数面；效果参数已折进实例键名（如 entrance_fade_from_bottom）。`);
}
/**
 * 这个配置走的是哪条入口（效果名 / presetKey）。
 *
 * @param {AnimationConfig} config 一条配置
 * @returns {'effect'|'presetKey'} 入口
 */
function configSource(config) {
    const hasPresetKey = typeof config.presetKey === 'string' && config.presetKey.length > 0;
    return hasPresetKey ? 'presetKey' : 'effect';
}
/**
 * 校验一条效果的配置（D3-16 / D3-18 / D3-15）。
 *
 * 先拒绝已退役的 `direction`（D3-38：方向折进实例键名），再按固定顺序校验四项：
 * **duration → delay → easing → params**。
 * 任何一项不合法都抛 `ERROR: genXmlAnimation() error: <原因>`（D3-04 的错误契约）。
 *
 * 两条入口的分工：
 *   - **效果名入口**：`params` 由注册表在 `resolveEffect` 里校验过；`type` 不被读
 *     也不被校验（D-19 路线 A：族恒由 `presetClass` 决定）；
 *   - **presetKey 入口**：注册表没有这条路径 —— `params` 没有白名单（D3-38：任何键
 *     都被拒，不存在透传路径）。
 *
 * 未知的顶层键一律放过（D3-11：容忍 `id` / `groupId` / `extensions` 之类），
 * 而且它们不会被透传进 `<p:timing>`。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {{presetClass: string; defaultDuration: number; source: 'effect'|'presetKey'}} resolved 入口与模板信息
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 */
function validateAnimationConfig(config, resolved, api = 'genXmlAnimation') {
    const label = config.effect || config.presetKey || '（未命名效果）';
    // 0. direction：面已退役（D3-38）—— 方向折进实例键名，任何一条入口都在
    //    渲染前拒绝，绝不静默忽略、绝不让它落到 XML 上。
    if (!isMissing(config.direction)) {
        throw engineError(`方向已折进动画键名（D3-38）：效果 "${escapeForMessage$1(label)}" 不再接受 ` +
            `direction="${escapeForMessage$1(config.direction)}"。要换方向请直接换带方向的键名` +
            `（例：entrance_fly_bottom / exit_zoom_out_right）。`, api);
    }
    // 1. duration：必填，且是 ≥ 1 的整数毫秒（D3-16）。
    if (isMissing(config.duration)) {
        throw engineError(`duration 必填；${label} 默认可用 ${resolved.defaultDuration}ms。`, api);
    }
    const duration = config.duration;
    if (typeof duration !== 'number' || !Number.isFinite(duration)) {
        throw engineError(`duration 必须是有限数值（毫秒），收到 ${escapeForMessage$1(duration)}；` +
            `${label} 默认可用 ${resolved.defaultDuration}ms。`, api);
    }
    if (!Number.isInteger(duration) || duration < 1) {
        throw engineError(`duration 必须是 ≥ 1 的整数毫秒值，收到 ${escapeForMessage$1(duration)}；` +
            `${label} 默认可用 ${resolved.defaultDuration}ms。`, api);
    }
    // 上界（REVIEW WR-12）：`dur` / `delay` 是 `p:ST_TLTime`（xsd:unsignedInt）。
    // `Number.isInteger(1e21)` 为真、`String(1e21)` 是 `"1e+21"` —— 不在这里拦下，
    // 就会产出 schema 非法、PowerPoint 可能进「修复」流程的 slideN.xml。
    if (!Number.isSafeInteger(duration) || duration > MAX_TL_TIME) {
        throw engineError(`duration 必须是 ≥ 1 的整数毫秒值且 ≤ ${MAX_TL_TIME}（p:ST_TLTime 上界），` +
            `收到 ${describeValue(duration)}；${label} 默认可用 ${resolved.defaultDuration}ms。`, api);
    }
    // 2. delay：缺省 0；给了就必须是 ≥ 0 的整数毫秒（D3-14）。
    if (!isMissing(config.delay)) {
        const delay = config.delay;
        if (typeof delay !== 'number' || !Number.isFinite(delay)) {
            throw engineError(`delay 必须是有限数值（毫秒），收到 ${escapeForMessage$1(delay)}。`, api);
        }
        if (!Number.isInteger(delay) || delay < 0) {
            throw engineError(`delay 必须是 ≥ 0 的整数毫秒值，收到 ${escapeForMessage$1(delay)}。`, api);
        }
        if (!Number.isSafeInteger(delay) || delay > MAX_TL_TIME) {
            throw engineError(`delay 必须是 ≥ 0 的整数毫秒值且 ≤ ${MAX_TL_TIME}（p:ST_TLTime 上界），` +
                `收到 ${describeValue(delay)}。`, api);
        }
    }
    // 3. easing：只接受数值型 { accel?, decel? }（千分比 0–100000，D3-37）。
    //    不再有 CSS 字符串面；缺省或空对象视同「不给」，不动模板自带的 accel / decel。
    if (!isMissing(config.easing)) {
        const easing = config.easing;
        const easingError = (detail) => engineError(`easing 只接受数值型 accel / decel（千分比，0–100000），${detail}`, api);
        if (typeof easing !== 'object' || easing === null || Array.isArray(easing)) {
            throw easingError(`收到 ${describeValue(easing)}。`);
        }
        const curve = easing;
        const badKeys = Object.keys(curve)
            .filter((key) => key !== 'accel' && key !== 'decel')
            .sort();
        if (badKeys.length > 0) {
            throw easingError(`收到未知键 ${badKeys.map((key) => `"${escapeForMessage$1(key)}"`).join('、')}。`);
        }
        for (const key of ['accel', 'decel']) {
            const value = curve[key];
            if (value === undefined) {
                continue;
            }
            if (typeof value !== 'number' ||
                !Number.isFinite(value) ||
                !Number.isInteger(value) ||
                value < 0 ||
                value > 100000) {
                throw easingError(`收到 easing.${key}=${describeValue(value)}（须为 0–100000 的整数）。`);
            }
        }
    }
    // 4. params：D3-38 —— 面永久关闭。效果名入口已由注册表在解析阶段拒绝；
    //    presetKey 入口在这里拒绝。空对象视同「未给」，零字节影响（PRM-01）。
    if (!isMissing(config.params)) {
        const params = config.params;
        if (typeof params !== 'object' || params === null || Array.isArray(params)) {
            throw engineError(`params 只接受空对象（键 → 字符串值）：库内 103 条模板无参数面；` +
                `效果参数已折进实例键名（如 entrance_fade_from_bottom）。收到 ${escapeForMessage$1(params)}。`, api);
        }
        const keys = Object.keys(params).sort();
        if (keys.length > 0) {
            throw engineError(paramsRejectionReason(String(label), keys), api);
        }
    }
}
/**
 * 取 `duration`（毫秒）。
 *
 * 合法性由 `validateAnimationConfig` 统一校验（D3-16），这里只负责取数。
 *
 * @param {AnimationConfig} config 一条配置
 * @returns {number} 时长（毫秒）
 */
function resolveDuration(config) {
    return Number(config.duration);
}
/**
 * 取 `delay`（毫秒，缺省 0）。
 *
 * 合法性由 `validateAnimationConfig` 统一校验（D3-14），这里只负责取数。
 *
 * @param {AnimationConfig} config 一条配置
 * @returns {number} 延迟（毫秒）
 */
function resolveDelay(config) {
    if (isMissing(config.delay)) {
        return 0;
    }
    return Number(config.delay);
}
/**
 * 取 `trigger`（缺省 `click`）。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {AnimationTrigger} 触发方式
 */
function resolveTrigger(config, api = 'genXmlAnimation') {
    const trigger = config.trigger;
    if (isMissing(trigger)) {
        return 'click';
    }
    if (typeof trigger !== 'string' ||
        !Object.prototype.hasOwnProperty.call(NODE_TYPE_BY_TRIGGER, trigger)) {
        throw engineError(`trigger 只能是 click / meantime / auto，收到 "${escapeForMessage$1(String(trigger))}"。`, api);
    }
    return trigger;
}
/**
 * 把一个准备好的效果摊成回填取值。
 *
 * @param {PreparedEffect} effect 一个准备好的效果
 * @returns {TemplateValues} 回填取值
 */
function valuesFor(effect) {
    return {
        spid: effect.spid,
        grpId: effect.grpId,
        nodeType: NODE_TYPE_BY_TRIGGER[effect.trigger],
        duration: effect.duration,
        delay: effect.delay,
        scale: scaleOfEffect(effect),
    };
}
/**
 * 取一条效果参与缩放的各段（`scales === true`）。
 *
 * `<p:set dur="1">` 的显隐节点恒为 1ms、**不参与缩放**（D3-27）；它也正是
 * 退场模板里那条「把形状置 hidden」的 `<p:set>`。
 *
 * @param {AnimationTemplate} template 模板记录
 * @returns {AnimationSegment[]} 参与缩放的各段（顺序 = 记录里的顺序）
 */
function scalingSegmentsOf(template) {
    const segments = template && template.segments ? template.segments : [];
    return segments.filter((segment) => segment && segment.scales);
}
/**
 * 逐段取「结束时刻」= 该段的起始延时 + 该段的时长。
 *
 * @param {ScaledSegment[]} segments 逐段结果
 * @param {number} index 段下标
 * @returns {number} 结束时刻（毫秒）
 */
function segmentEnd(segments, index) {
    return segments[index].delay + segments[index].dur;
}
/**
 * 找出**决定链终点的那一段**：`newDelay + newDur` 最大者，并列时取文档顺序
 * **靠后**的那一段（后写覆盖先写）。
 *
 * 语料里存在多段同刻收束的情形（`entrance_bounce` 的尾部若干段落在同一个
 * 刻度上），判据不写死就会出现两种都「看起来成立」的实现。
 *
 * @param {ScaledSegment[]} segments 逐段结果
 * @returns {number} 段下标；segments 为空时返回 -1
 */
function chainEndIndexOf(segments) {
    let best = -1;
    for (let index = 0; index < segments.length; index++) {
        if (best === -1 || segmentEnd(segments, index) >= segmentEnd(segments, best)) {
            best = index;
        }
    }
    return best;
}
/**
 * 一个时长是否**可满足**：按比例取整后，决定链终点的那一段的时长 ≥ 1ms。
 *
 * 这是 D_min 的判定口径 —— 链终点段装不下 1ms 时，差额既无处可加也无从可扣，
 * 「渲染后链跨度精确等于用户 duration」在数学上无解。
 *
 * @param {AnimationSegment[]} scaling 参与缩放的各段
 * @param {number} chainLength 链长（跨度口径，毫秒）
 * @param {number} userDuration 用户给的时长（毫秒）
 * @returns {boolean} 是否可满足
 */
function isSatisfiableDuration(scaling, chainLength, userDuration) {
    const ratio = userDuration / chainLength;
    const raw = scaling.map((segment) => ({
        dur: Math.round((segment.dur || 0) * ratio),
        delay: Math.round((segment.delay || 0) * ratio),
    }));
    const end = chainEndIndexOf(raw);
    return end === -1 ? false : raw[end].dur >= 1;
}
/**
 * 该模板的**最小可满足时长** D_min（毫秒）。
 *
 * 定义：使「决定链终点的那一段」按比例取整后的时长 ≥ 1ms 的最小用户时长。
 *
 * 解析估计：`rawDur ≥ 1 ⟺ dur × u ÷ chainLength ≥ 0.5 ⟺ u ≥ 0.5 × chainLength ÷ dur`，
 * 于是 `u₀ = ceil(0.5 × chainLength ÷ dur_chainEnd)`。估计值再按真实的判定
 * 收敛（先往下试、再往上试），保证 D_min 就是**实测**的下界。
 *
 * 实测（104 页语料逐条扫描）：103 条模板里只有 2 条的 D_min 大于 1 ——
 * `emphasis_teeter` = 3（链长 700）、`entrance_bounce` = 7（链长 2000）；
 * 其余 101 条 = 1。
 *
 * @param {AnimationSegment[]} scaling 参与缩放的各段
 * @param {number} chainLength 链长（跨度口径，毫秒）
 * @returns {number} 最小可满足时长（毫秒）
 */
function computeMinDuration(scaling, chainLength) {
    let chainEndDur = 0;
    let bestEnd = -1;
    for (const segment of scaling) {
        const end = (segment.delay || 0) + (segment.dur || 0);
        if (end >= bestEnd) {
            bestEnd = end;
            chainEndDur = segment.dur || 0;
        }
    }
    let guess = chainEndDur > 0 ? Math.ceil((0.5 * chainLength) / chainEndDur) : 1;
    if (!(guess >= 1)) {
        guess = 1;
    }
    // 往下试：估计值可能偏大（取整边界）。
    while (guess > 1 && isSatisfiableDuration(scaling, chainLength, guess - 1)) {
        guess -= 1;
    }
    // 往上试：估计值可能偏小（链终点段换了人）。
    let guard = chainLength + 1;
    while (!isSatisfiableDuration(scaling, chainLength, guess) && guard > 0) {
        guess += 1;
        guard -= 1;
    }
    return guess;
}
/**
 * 按用户给的 `duration` 缩放整条链（D3-25 / D3-28）。
 *
 * 四步优先级（写死，不许换顺序）：
 *
 *   ① **按比例取整** —— 每段 `newDur = round(原始 dur × 比例)`、
 *      `newDelay = round(原始起始延时 × 比例)`，比例 = 用户 duration ÷ chainLength；
 *      chainLength 是**跨度口径**（= `max(该段 delay + 该段 dur)`）——
 *      在含并行兄弟段的模板上它小于各段时长之和，单段模板则相等；
 *   ② **0ms 抬到 1ms** —— 任何一段都不因取整变成 0ms（`newDelay` 可以是 0）；
 *   ③ **差额吸收** —— 渲染后链跨度 = `max(各段 newDelay + newDur)`，它与用户
 *      duration 的差额（正或负）由**决定链终点的那一段**承担：正差额加到它的
 *      newDur 上，负差额从它的 newDur 里扣（下限 1ms），扣到 1ms 仍不够时，
 *      再由**结束时刻最大**的段依次承担；
 *   ④ **精确等于** —— 最终渲染后链跨度精确等于用户给的 duration。
 *
 * **断言落在链跨度上，不落在各段时长之和上**：含并行兄弟段的模板上两者不等
 * （`entrance_bounce` 跨度 2000 / 时长之和 4994），单段模板才相等。
 *
 * 零链分支（`chainLength === 0`，当前只有 `entrance_appear`）：没有可缩放的
 * 段落，只接受**原生 1ms**；缺省 duration 由校验层先拒掉（`duration 必填`）。
 *
 * @param {AnimationTemplate} template 模板记录（含 segments / chainLength）
 * @param {number} userDuration 用户给的 duration（毫秒）
 * @param {string} label 效果键（错误文案点名用）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {ChainScale} 缩放结果
 */
function scaleChain(template, userDuration, label, api = 'genXmlAnimation') {
    const scaling = scalingSegmentsOf(template);
    const chainLength = template && typeof template.chainLength === 'number' ? template.chainLength : 0;
    // 零链分支（D3-25 / PRM-01）：没有可缩放的段落。
    if (!scaling.length || chainLength <= 0) {
        if (userDuration !== 1) {
            throw engineError(`${label} 没有可缩放的段落（只有一段 1ms 的显隐 set），只接受原生 1ms 时长。`, api);
        }
        // 原生 1ms：整条链的跨度就是那一段 1ms 的显隐节点。
        let nativeSpan = 0;
        const allSegments = template && template.segments ? template.segments : [];
        for (const segment of allSegments) {
            const end = (segment.delay || 0) + (segment.dur || 0);
            if (end > nativeSpan) {
                nativeSpan = end;
            }
        }
        return { segments: [], chainLength: nativeSpan, chainEndIndex: -1, minDuration: 1 };
    }
    const minDuration = computeMinDuration(scaling, chainLength);
    // D_min 判定在任何除法结果落到输出之前（链终点段装不下 1ms ⇒ 无解）。
    if (!isSatisfiableDuration(scaling, chainLength, userDuration)) {
        throw engineError(`${label} 的 duration 小于最小可满足时长 ${minDuration}ms（链长 ${chainLength}ms），` +
            `请给出 ≥ ${minDuration}ms 的 duration。`, api);
    }
    // ① 按比例取整
    const ratio = userDuration / chainLength;
    const raw = scaling.map((segment) => ({
        dur: Math.round((segment.dur || 0) * ratio),
        delay: Math.round((segment.delay || 0) * ratio),
    }));
    // ② 结果为 0 的 dur 抬到 1ms
    const scaled = raw.map((segment) => ({
        dur: segment.dur === 0 ? 1 : segment.dur,
        delay: segment.delay < 0 ? 0 : segment.delay,
    }));
    // ③ 差额吸收
    let chainEndIndex = chainEndIndexOf(scaled);
    let span = chainEndIndex === -1 ? 0 : segmentEnd(scaled, chainEndIndex);
    const diff = userDuration - span;
    if (diff > 0) {
        // 正差额：加到决定链终点的那一段上。
        scaled[chainEndIndex].dur += diff;
        chainEndIndex = chainEndIndexOf(scaled);
        span = segmentEnd(scaled, chainEndIndex);
    }
    else if (diff < 0) {
        // 负差额：从结束时刻最大、且还能缩短（dur > 1ms）的段依次扣 1ms。
        // 先扣的必然是决定链终点的那一段（它的结束时刻最大）。
        while (span > userDuration) {
            let target = -1;
            for (let index = 0; index < scaled.length; index++) {
                if (scaled[index].dur <= 1) {
                    continue;
                }
                if (target === -1 || segmentEnd(scaled, index) >= segmentEnd(scaled, target)) {
                    target = index;
                }
            }
            if (target === -1) {
                // 所有段都到 1ms 下限：链跨度已经压不下去了。
                break;
            }
            scaled[target].dur -= 1;
            chainEndIndex = chainEndIndexOf(scaled);
            span = segmentEnd(scaled, chainEndIndex);
        }
    }
    // ④ 渲染后链跨度精确等于用户给的 duration。
    if (span !== userDuration) {
        throw engineError(`${label} 的 duration ${userDuration}ms 无法整除成精确的链跨度（实得 ${span}ms）。`, api);
    }
    return { segments: scaled, chainLength: span, chainEndIndex, minDuration };
}
/**
 * 一条效果的缩放结果（**不进 `PreparedEffect`**）。
 *
 * `PreparedEffect` 的序列化形态被 04-01 的黄金指纹钉死（多一个字段就破约），
 * 所以缩放结果挂在 WeakMap 上：效果对象被回收时条目自动消失。
 */
const scaleByEffect = new WeakMap();
/**
 * 取一条效果的缩放结果。没登记过 ⇒ 抛错（内部状态坏了，绝不静默编一个）。
 *
 * @param {PreparedEffect} effect 准备好的效果
 * @returns {ChainScale} 缩放结果
 */
function scaleOfEffect(effect) {
    const scale = scaleByEffect.get(effect);
    if (!scale) {
        throw engineError('内部错误：这条效果没有登记缩放结果。');
    }
    return scale;
}
/**
 * 把一个模板回填成可用的 XML 片段。
 *
 * 只做 **token 级**替换，不重建任何 `<p:cTn>`（D3-17 / T-03-17）：
 * 模板自带的 accel / decel / nodePh 等属性必须原样保留。
 *
 * @param {string} template 模板正文
 * @param {TemplateValues} values 回填取值
 * @param {IdCounter} counter `cTn@id` 计数器（D3-06）
 * @returns {string} 回填后的片段
 */
function renderTemplate(template, values, counter) {
    let xml = template;
    // `__DELAY__` 按位置替换：以 `presetID=` 出现位置为界，
    // 之前的（中层 par）固定 0，之后的（最内层行为 par）才是配置值（D3-14）。
    const presetPos = xml.indexOf('presetID=');
    xml = xml.replace(/__DELAY__/g, (match, offset) => {
        const value = presetPos === -1 || offset < presetPos ? '0' : tlTimeLiteral(values.delay);
        return escapeTemplateValue(value);
    });
    // `__ID__` 按出现先后顺序取同一个计数器的下一个值（D3-06）。
    xml = xml.replace(/__ID__/g, () => {
        const id = counter.next;
        counter.next += 1;
        return escapeTemplateValue(String(id));
    });
    xml = xml.replace(/__SPID__/g, () => escapeTemplateValue(String(values.spid)));
    // `__GRPID__` 只在模板自己写了占位符时才替换：模板没有这个占位符
    // 就**不注入** grpId 属性 —— 引擎不改写模板结构。
    // 库内 103 条模板都带这个占位符（其中 8 条由生成器按 D-35 补齐），
    // 所以每个行为节点都有 grpId，页内唯一（D3-35）。
    xml = xml.replace(/__GRPID__/g, () => escapeTemplateValue(String(values.grpId)));
    xml = xml.replace(/__NODETYPE__/g, () => escapeTemplateValue(values.nodeType));
    // 逐段占位符（D3-25 / D3-27 / D3-28）：`__DUR_n__` / `__DELAY_n__` 的 n 是
    // **参与缩放的段**的下标，值取自缩放结果 —— 引擎不解析模板 XML。
    xml = replaceSegmentPlaceholders(xml, values.scale);
    // 标量 `__DUR__`：只有一段参与缩放时用它，值 = 那一段缩放后的时长。
    xml = xml.replace(/__DUR__/g, () => escapeTemplateValue(tlTimeLiteral(singleScaledDuration(values.scale))));
    // `__HIDEDELAY__`（D3-29 / D3-30 / D3-31）：隐藏 `<p:set>` 位于带 presetID 的
    // 效果 cTn 的 `childTnLst` 内，它的 `<p:cond delay>` 是**相对效果起点**的；
    // 效果 cTn 自己的 `cond delay` 已经承担了 `values.delay`，所以这里只写相对量
    // —— 渲染后链长 - 1ms（语料里的 499 / 699 就是这种相对值）。
    // 绝对隐藏时刻 = 效果 cTn 的 delay + 渲染后链长 - 1ms。
    xml = xml.replace(/__HIDEDELAY__/g, () => escapeTemplateValue(tlTimeLiteral(Math.max(0, values.scale.chainLength - 1))));
    return xml;
}
/**
 * 把逐段占位符换成缩放后的值（`__DUR_n__` / `__DELAY_n__`）。
 *
 * @param {string} xml 模板正文（token 已回填其它占位符）
 * @param {ChainScale} scale 缩放结果
 * @returns {string} 换过逐段占位符的正文
 */
function replaceSegmentPlaceholders(xml, scale) {
    let out = xml.replace(/__DUR_(\d+)__/g, (match, indexText) => {
        const segment = scale.segments[Number(indexText)];
        if (!segment) {
            return match;
        }
        return escapeTemplateValue(tlTimeLiteral(segment.dur));
    });
    out = out.replace(/__DELAY_(\d+)__/g, (match, indexText) => {
        const segment = scale.segments[Number(indexText)];
        if (!segment) {
            return match;
        }
        return escapeTemplateValue(tlTimeLiteral(segment.delay));
    });
    return out;
}
/**
 * 标量 `__DUR__` 的取值：唯一那一段参与缩放的段的时长。
 *
 * 零链模板（`entrance_appear`）没有参与缩放的段，模板正文里也没有 `__DUR__` ——
 * 这时返回 0（占位符不会出现，值不会被用到）。
 *
 * @param {ChainScale} scale 缩放结果
 * @returns {number} 毫秒
 */
function singleScaledDuration(scale) {
    if (scale.segments.length === 1) {
        return scale.segments[0].dur;
    }
    return 0;
}
/**
 * 只渲染模板的**最内层行为 par**（嵌套效果用，D3-09）。
 *
 * 嵌套效果（`meantime` / `auto`）不保留自己的外层与中层 par ——
 * 那两层会跟组拥有者的外层 / 中层重复（`delay="indefinite"` 与
 * `delay="0"` 各多出一份）。所以这里只切出含 `presetID=` 的那一段，
 * 再按 token 回填。切分用 `splitParLayers`（深度感知的配对扫描，
 * 不假设「第一个闭合标签就是本层的」）。
 *
 * @param {string} template 模板正文
 * @param {string} presetKey 模板键（异常信息用）
 * @param {TemplateValues} values 回填取值
 * @param {IdCounter} counter `cTn@id` 计数器（D3-06）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string} 最内层行为 par 的片段
 */
function renderInnerLayer(template, presetKey, values, counter, api = 'genXmlAnimation') {
    const layers = splitParLayers(template, presetKey, api);
    // 最内层行为 par 自己的 cond delay 就是配置值（D3-14）。
    let xml = layers.inner.replace(/__DELAY__/g, () => escapeTemplateValue(tlTimeLiteral(values.delay)));
    // `__ID__` 按出现先后顺序取号（D3-06）：嵌套效果只消耗**内层**那几个 id，
    // 它被丢掉的外层 / 中层不留号。
    xml = xml.replace(/__ID__/g, () => {
        const id = counter.next;
        counter.next += 1;
        return escapeTemplateValue(String(id));
    });
    xml = xml.replace(/__SPID__/g, () => escapeTemplateValue(String(values.spid)));
    xml = xml.replace(/__GRPID__/g, () => escapeTemplateValue(String(values.grpId)));
    xml = xml.replace(/__NODETYPE__/g, () => escapeTemplateValue(values.nodeType));
    // 逐段占位符 + 标量 `__DUR__` + 隐藏时刻占位符（与 `renderTemplate` 同口径：
    // 隐藏延时是**相对效果起点**的相对量，不含 `values.delay` —— 内层行为 par 的
    // `__DELAY__` 已经承担了 `values.delay`）。
    xml = replaceSegmentPlaceholders(xml, values.scale);
    xml = xml.replace(/__DUR__/g, () => escapeTemplateValue(tlTimeLiteral(singleScaledDuration(values.scale))));
    xml = xml.replace(/__HIDEDELAY__/g, () => escapeTemplateValue(tlTimeLiteral(Math.max(0, values.scale.chainLength - 1))));
    return xml;
}
/**
 * 把嵌套片段插进组拥有者那一段的**中层** `<p:childTnLst>`。
 *
 * 插进去的位置是「组拥有者的内层行为 par 之后」—— 两者平级、同一层
 * （D3-11）。切分用的是**渲染后**的文本（token 已回填），但 par 骨架
 * 没变，`splitParLayers` 照样能切。
 *
 * @param {string} renderedSegment 组拥有者渲染好的一段（三层骨架）
 * @param {string} presetKey 模板键（异常信息用）
 * @param {string[]} children 嵌套片段（已渲染）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string} 插好嵌套片段的那一段
 */
function insertNestedSegments(renderedSegment, presetKey, children, api = 'genXmlAnimation') {
    const layers = splitParLayers(renderedSegment, presetKey, api);
    const ranges = layers.ranges;
    const outerOwn = renderedSegment.slice(ranges.outer.start, ranges.middle.start);
    const outerTail = renderedSegment.slice(ranges.middle.end, ranges.outer.end);
    const middle = replaceChildTnLstContent(layers.middle, [layers.inner].concat(children), api);
    return outerOwn + middle + outerTail;
}
/**
 * 把整页条目归一成「一条配置一格」的扁平列表。
 *
 * 一个条目 = 一个目标 ID + 一组配置：配置给的是数组时按顺序摊开，
 * 目标 ID 沿用该条目自己的（D-02：每条配置可以带自己的 elId）。
 *
 * @param {AnimationEntry[]} entries 整页条目（按调用顺序）
 * @param {string} api 调用方的 API 名（错误前缀）
 * @returns {PageEffectItem[]} 摊平后的条目列表
 */
function normalizeEntries(entries, api) {
    if (!Array.isArray(entries)) {
        throw engineError('动画条目必须是数组。', api);
    }
    const items = [];
    for (let index = 0; index < entries.length; index++) {
        const entry = entries[index];
        if (!entry || typeof entry !== 'object') {
            throw engineError(`动画条目第 ${index + 1} 项不是对象。`, api);
        }
        if (!Object.prototype.hasOwnProperty.call(entry, 'config')) {
            throw engineError(`动画条目第 ${index + 1} 项缺少 config。`, api);
        }
        const configs = normalizeConfig(entry.config, api);
        for (const config of configs) {
            items.push({ elId: entry.elId, config });
        }
    }
    return items;
}
/**
 * 第一步：把**整页**条目解析成「准备好的效果」（**不产出任何 XML**）。
 *
 * 与 `prepareEffects`（单目标旧入口）的区别只有三处：
 *
 *   - 每个条目带自己的目标 ID，**各自**解析 `spid`；
 *   - 触发树**跨条目**规划（整页一条效果序列，D-03）：`meantime` / `auto`
 *     挂到**前一个**组拥有者下，哪怕那一条在别的条目里；
 *   - `grpId` **跨条目**连续编号（页内唯一）。
 *
 * GEN-01（先校验、后产出）：任何一个配置解析不过（未知效果名、缺 duration、
 * trigger 非法……），异常在这里就上抛 —— 此时一个片段都还没渲染，
 * 绝不会返回半棵 `<p:timing>`。
 *
 * @param {AnimationHost} host 宿主（只读 `_slideObjects`）
 * @param {AnimationEntry[]} entries 整页条目（按调用顺序）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `addAnimation`）
 * @returns {PreparedEffect[]} 整页效果数组（顺序 = 条目顺序）
 */
function preparePageEffects(host, entries, api = 'addAnimation') {
    const items = normalizeEntries(entries, api);
    // 先把触发方式解析出来、排成一棵触发树（D3-11 / D3-12）。
    // 「第一个效果不能是 afterEffect」这条错必须**早于**目标解析 ——
    // 页内第一个效果就没有可依附的前一个触发源，这跟目标存不存在无关。
    const rawTriggers = [];
    for (const item of items) {
        rawTriggers.push(resolveTrigger(item.config, api));
    }
    const tree = planTriggerTree(rawTriggers, api);
    // 归属口径完全由 `planTriggerTree` 决定（T-03-13）：顶层节点是组拥有者，
    // 其余节点都是挂在某个组拥有者下面的嵌套效果。
    const ownerIndexes = new Set();
    const nodeByIndex = new Map();
    const collect = (nodes) => {
        for (const node of nodes) {
            nodeByIndex.set(node.index, node);
            if (node.children.length > 0) {
                collect(node.children);
            }
        }
    };
    for (const owner of tree) {
        ownerIndexes.add(owner.index);
        collect([owner]);
    }
    // 每个条目各自解析自己的 spid（全部条目先解析，再进效果循环 ——
    // 「目标不存在」这条错要早于「效果名不认识」那条）。
    const spidByElId = new Map();
    const spids = [];
    for (const item of items) {
        let spid = spidByElId.get(item.elId);
        if (spid === undefined) {
            spid = resolveTargetSpid(host, item.elId, api);
            spidByElId.set(item.elId, spid);
        }
        spids.push(spid);
    }
    const prepared = [];
    // grpId 从 0 起按**效果段**顺序递增（D3-35），页内唯一。
    let grpCounter = 0;
    for (let index = 0; index < items.length; index++) {
        const item = items[index];
        const config = item.config;
        const node = nodeByIndex.get(index);
        if (!node) {
            throw engineError(`内部错误：第 ${index + 1} 个效果没有触发树节点。`, api);
        }
        // 注册表抛出的错误原样上抛，引擎不 catch、不改写前缀（D3-04 / T-03-08）。
        const resolved = resolveEffectConfig(config, api);
        const meta = resolved.templateRecords[0];
        // 效果解析成功之后、token 替换之前，先把这条配置校验一遍
        // （duration / delay / easing / params）。配置是数组时，
        // 任何一条不合法都让整次调用抛错。
        validateAnimationConfig(config, {
            presetClass: meta.presetClass,
            defaultDuration: meta.defaultDuration,
            source: configSource(config),
        }, api);
        const duration = resolveDuration(config);
        const delay = resolveDelay(config);
        // fill（D3-36）：显式 config.fill 优先；没给就保留模板自带的 hold。
        const family = familyOfEffect(config, resolved.presetKeys[0], api);
        const fill = deriveFillForEffect(family, config.fill);
        // 扩展参数（04-04 PRM-03 / PRM-04）：顶层优先，其次 extensions.*（D-13），
        // 并与 duration / easing 同序 —— 非法的值在这里抛错，一个片段都还没产出。
        const behavior = resolveExtendedBehavior(config, api);
        // 整链缩放（D3-25 / D3-28）：在**解析阶段**就算好 —— 不可满足的时长
        // （低于 D_min）与零链模板的非原生时长都在这里抛错，一个片段都还没产出。
        const label = (config.effect || config.presetKey || '（未命名效果）');
        const scale = scaleChain(meta, duration, label, api);
        // 每个效果段一个 grpId（D3-35）：从 0 起按段递增，页内唯一。
        const segmentGrpIds = resolved.templates.map(() => grpCounter++);
        prepared.push({
            index,
            presetKeys: resolved.presetKeys.slice(),
            templates: resolved.templates.slice(),
            grpId: segmentGrpIds[0],
            segmentGrpIds,
            // 归一后的触发方式：页内第一个 `meantime` 按 `click` 渲染（D3-12）。
            trigger: node.kind,
            rawTrigger: rawTriggers[index],
            node,
            nested: !ownerIndexes.has(index),
            spid: spids[index],
            delay,
            duration,
            warnings: resolved.warnings.slice(),
            params: Object.assign({}, resolved.params),
            easing: config.easing,
            fill,
        });
        // 扩展参数不进对象（见 `behaviorByEffect` 的注释）：登记在旁边，渲染时再取。
        behaviorByEffect.set(prepared[prepared.length - 1], behavior);
        // 缩放结果同理不进对象（04-01 的黄金指纹钉死了序列化形态）。
        scaleByEffect.set(prepared[prepared.length - 1], scale);
    }
    return prepared;
}
/**
 * 第二步：把准备好的效果渲染成片段（**一个效果一段**）。
 *
 * D3-06：所有效果共用**同一个**计数器，取号顺序是
 * 「效果顺序 → 段顺序 → 模板内 `__ID__` 出现顺序」。
 *
 * D3-11：片段按**触发树**装配 ——
 *  - 顶层节点（组拥有者）整段三层骨架都保留；
 *  - 挂在它下面的嵌套效果（`meantime` / `auto`）只保留**最内层行为 par**
 *    （D3-09），插进组拥有者那一段的中层 `<p:childTnLst>`，
 *    与组拥有者的内层行为 par 平级、排在其后。
 *
 * D3-19 / D3-23 **已退役**：语料里没有「一个效果名对应多张模板」的效果 ——
 * 一个实例键恒定命中一条模板，所以这里既没有兄弟段分支，也没有它独占的
 * 整链结束标记通道。
 *
 * 取号顺序也跟着文档顺序走：组拥有者先取号，嵌套片段再取号，下一个组最后取号
 * —— 因此 `cTn@id` 在文档顺序上单调递增。
 *
 * @param {PreparedEffect[]} prepared 第一步的产物
 * @param {IdCounter} [counter] id 计数器（缺省新建一个，调用内有效）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string[]} 按顺序排好的片段数组
 */
function renderEffectSegments(prepared, counter = { next: 3 }, api = 'genXmlAnimation') {
    const segments = [];
    for (const owner of prepared) {
        // 嵌套效果不单独成段 —— 它由组拥有者带着渲染（D3-11）。
        if (owner.nested) {
            continue;
        }
        const children = owner.node.children
            .map((child) => prepared[child.index])
            .filter((child) => child !== undefined);
        // 组拥有者自己的模板：一个实例键恒定命中一条模板（D3-19 / D3-23 已退役）。
        // 这一张模板撑起整个三层骨架（外层 `cond delay="indefinite"`
        // = 这一组等一次点击）。
        const ownerSegment = rewriteInnerFill(renderTemplate(owner.templates[0], valuesFor(owner), counter), owner.fill, api);
        // 扩展参数（04-04 PRM-03）：必须在 token 回填**之后**落属性 —— `__DUR__`
        // 得先变成真数字，「这一段有没有带 dur 的行为节点」这个判断才成立。
        // 落层与取值见 `applyBehaviorAttributes`。
        let ownerRendered = applyBehaviorAttributes(ownerSegment, behaviorOfEffect(owner), api, owner.warnings);
        // 组拥有者这一个点击组里要插入的「同层兄弟行为 par」：
        // 嵌套效果的最内层行为 par（D3-09 / D3-11）—— 它们与组拥有者自己的
        // 内层行为 par 平级、同属一个点击组，排在它后面。
        const innerSiblings = [];
        for (const child of children) {
            // 嵌套效果各自覆写自己那一段的 fill（D3-13），并各用各段的 grpId
            // （D3-35：页内唯一，按效果段递增）。
            innerSiblings.push(applyBehaviorAttributes(rewriteInnerFill(renderInnerLayer(child.templates[0], child.presetKeys[0], valuesFor(child), counter, api), child.fill, api), behaviorOfEffect(child), api, child.warnings));
        }
        if (innerSiblings.length > 0) {
            // 插进组拥有者那一段的**中层** `<p:childTnLst>`（D3-11）：与内层行为 par 平级。
            ownerRendered = insertNestedSegments(ownerRendered, owner.presetKeys[0], innerSiblings, api);
        }
        segments.push(ownerRendered);
    }
    return segments;
}
/**
 * 第三步：把片段拼进 `<p:timing>` 外壳。
 *
 * D3-05：返回**整段** timing（tmRoot / mainSeq / `<p:tnLst>`），不是片段。
 *
 * D3-33 / D3-34：**默认不输出** `<p:bldLst>` / `<p:bldP>` —— 段落构建表由
 * 内部布尔开关控制（`buildPageAnimationTiming` 的最后一个参数，默认 `false`），
 * Phase 4 才对外暴露。开关为真时，`<p:bldLst>` 里每个**效果段**恰好一条
 * `<p:bldP spid grpId animBg="1"/>`，与该页 `grpId` 集合双向覆盖。
 *
 * @param {string[]} segments 效果片段（第二步的产物）
 * @param {string[]} bldPs `<p:bldP>` 条目（每效果段一条；开关关着时不用）
 * @param {boolean} [emitBuildList] 是否输出 `<p:bldLst>`（默认 `false`）
 * @returns {string} 整段 `<p:timing>` XML
 */
function renderTimingEnvelope(segments, bldPs, emitBuildList = false) {
    const body = TIMING_HEAD + segments.join('') + TIMING_BODY_CLOSE;
    if (!emitBuildList) {
        return body + TIMING_TAIL;
    }
    return body + BLD_LST_OPEN + bldPs.join('') + BLD_LST_CLOSE + TIMING_TAIL;
}
/**
 * 拼一条或多条 `<p:bldP>`（D3-34）。
 *
 * **按效果段计数**：每个效果段一条 `<p:bldP spid grpId animBg="1"/>` ——
 * 该段自己的 `grpId` 写进 `grpId` 属性，于是 `<p:bldLst>` 里的条目与页内
 * `grpId` 集合**双向覆盖**（每个 `grpId` 恰一条、每条的 `grpId` 都在集合内）。
 *
 * 默认形态下这些条目**不会**出现在输出里（D3-33：`<p:bldLst>` 缺省）——
 * 本函数只在内部开关打开时被调用。
 *
 * @param {PreparedEffect} effect 一个准备好的效果
 * @returns {string} 该效果的 `<p:bldP …/>` 片段（每段一条，顺序 = 段顺序）
 */
function renderBuildParagraph(effect) {
    return effect.segmentGrpIds
        .map((grpId) => {
        return (`<p:bldP spid="${escapeTemplateValue(String(effect.spid))}" grpId="${escapeTemplateValue(String(grpId))}" animBg="1"/>`);
    })
        .join('');
}
/**
 * 拼装引擎入口（**整页**）。
 *
 * 整页的所有动画条目按顺序渲染成**一棵** `<p:timing>`：
 * 触发树跨条目规划（D-03），`grpId` 与 `cTn@id` 计数器跨条目连续（页内唯一）。
 *
 * 三步串联：`preparePageEffects` → `renderEffectSegments` → `renderTimingEnvelope`。
 * 解析全部在前、渲染全部在后（GEN-01）。
 *
 * @param {AnimationHost} host 宿主（只读 `_slideObjects`）
 * @param {AnimationEntry[]} entries 整页条目（按调用顺序）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `addAnimation`）
 * @param {boolean} [emitBuildList] 是否输出 `<p:bldLst>` / `<p:bldP>`
 *   （D3-33 / D3-34：**内部**开关，默认 `false`；Phase 4 才对外暴露）
 * @returns {AnimationBuildResult} 整段 `<p:timing>` XML + 警告 + 透传参数
 */
function buildPageAnimationTiming(host, entries, api = 'addAnimation', emitBuildList = false) {
    // 第一步：解析 + 校验（失败即抛错，不产出任何 XML）。
    const prepared = preparePageEffects(host, entries, api);
    // 第二步：回填 token（计数器活在这一次调用内部，跨条目连续，不跨调用续接）。
    const segments = renderEffectSegments(prepared, { next: 3 }, api);
    // 第三步：拼外壳。`<p:bldLst>` 默认**不输出**（D3-33）：开关打开时每个效果段
    // 恰好一条 `<p:bldP>`，与该页 grpId 集合双向覆盖（D3-34）。
    const bldPs = emitBuildList ? prepared.map(renderBuildParagraph) : [];
    const xml = renderTimingEnvelope(segments, bldPs, emitBuildList);
    const warnings = [];
    const params = {};
    let easing;
    for (const effect of prepared) {
        for (const warning of effect.warnings) {
            warnings.push(warning);
        }
        Object.assign(params, effect.params);
        if (!easing && effect.easing) {
            easing = effect.easing;
        }
    }
    return { xml, warnings, params, easing };
}

/**
 * src/animations/validate.ts —— 动画时序的**静态校验**（纯函数层）。
 *
 * 这是 Phase 5 的第一块砖：把「一页幻灯片的 `<p:timing>` 是不是合法的」
 * 变成一份**可枚举的检查清单**，而不是一个异常。
 *
 * ── 边界（锁定决策）────────────────────────────────────────────────
 *
 *   - D-01：纯函数层 —— 不碰任何全局状态，只读入参、只返回值。
 *   - D-03：依赖面只有 `registry.ts`（查模板库）与本文件自带的轻量 XML
 *     扫描器。**绝不 import 引擎模块**（那会形成循环依赖），
 *     也**不引入任何第三方 XML 库**。
 *   - D-04：本函数**从不抛错**。调用方拿到的是一份清单（每条规则一个
 *     pass / fail / na）；「抛错」是 05-02 那道闸门要做的事。
 *   - D-06：规则表是本文件里的常量，**不导出**规则表本身 ——
 *     规则集只在这里改一处。
 *   - D-38：报告只活在内存里，**从不写文件**。
 *
 * ── 七条规则（对应 05-CONTEXT.md 的 D-19..D-25）────────────────────
 *
 *   R1  cTn-id-unique            同一页里 `<p:cTn>` 的 id 不能重复（D-19）
 *   R2  grpId<->bldLst           grpId 页内唯一；`<p:bldLst>` 缺省不校验，
 *                                输出时与 `<p:bldP>` 双向覆盖（D-20 / D3-34）
 *   R3  spid-exists              spid 必须指向页内真实存在的元素（D-21）
 *   R4  nodeType-valid           nodeType 取值合法（D-22）
 *   R5  first-effect-not-afterEffect  首个效果不能是 afterEffect（D-23）
 *   R6  presetClass-aligned      presetClass/presetID 对齐模板库（D-24）
 *   R7  effect-count-matches     配置效果数 = 渲染行为段数（D-25）
 *
 * ── 为什么 R2 必须区分 na 与 fail ─────────────────────────────────
 *
 * 「整页没有 `<p:bldLst>` 元素」与「有 `<p:bldLst>` 但里面没有
 * `<p:bldP>` 子元素」是**两件完全不同的事**：
 *
 *   - 前者是**没有适用数据** —— 这一页本来就不是按段落渐显做的
 *     （42 页真实导出里 `<p:bldLst>` 一个都没有）；D3-33 之后引擎默认也
 *     **不输出** `<p:bldLst>`，缺省即不校验；
 *   - 后者是**有数据但数据自相矛盾** —— 声明了段落构建表却没填内容。
 *
 * D-27 规定规则只有 pass / fail 两档、没有 warn，所以「不适用」只能落在
 * na 上；硬塞进 fail 会让整片真实样本变红。同理，其余规则在没有适用
 * 数据时一律 na —— **绝不**把「没数据」报成 pass。
 *
 * ── 安全性（T-5-01 / T-5-02）──────────────────────────────────────
 *
 *   - 扫描器只做「标签名 + 属性」的抽取：**不解析外部实体、不认 DTD、
 *     不读文件、不发网络**。看到 `<!DOCTYPE` / `<!ENTITY` 一律当作
 *     解析失败（fail-closed）。
 *   - 任何写进 `message` 的属性值都先转义 `&` `<` `>`，
 *     校验器**从不改写 XML**。
 */
/**
 * 七条规则的定义表（**顺序固定**：SC1 的六条 + 追加的效果数一条）。
 *
 * 这是全库唯一一处规则清单 —— D-06 明确「规则表写在代码里，不导出」。
 */
const VALIDATION_RULES = [
    {
        rule: 'R1',
        slug: 'cTn-id-unique',
        title: 'R1 · cTn-id-unique：同一页内 <p:cTn> 的 id 唯一',
        fixHint: '重新编号时序树，让同一个 <p:timing> 里每个 <p:cTn> 的 id 都不重复（编号只要求页内唯一，不要求连续）。',
    },
    {
        rule: 'R2',
        slug: 'grpId<->bldLst',
        title: 'R2 · grpId<->bldLst：grpId 页内唯一；<p:bldLst> 缺省不校验，输出时与 <p:bldP> 双向覆盖',
        fixHint: 'grpId 必须页内唯一；需要段落构建表时，每个 grpId 恰有一条同 grpId 的 <p:bldP>，每条 <p:bldP> 也有一个同 grpId 的行为节点。',
    },
    {
        rule: 'R3',
        slug: 'spid-exists',
        title: 'R3 · spid-exists：spid 指向页内真实存在的元素',
        fixHint: '把 <p:spTgt> / <p:bldP> 的 spid 改成页内某个 <p:cNvPr id="…"> 的 id。',
    },
    {
        rule: 'R4',
        slug: 'nodeType-valid',
        title: 'R4 · nodeType-valid：nodeType 取值合法',
        fixHint: 'nodeType 只能是 clickEffect / withEffect / afterEffect / mainSeq / interactiveSeq / clickPar / withGroup / afterGroup / tmRoot；带 presetID 的节点只能是前三个。',
    },
    {
        rule: 'R5',
        slug: 'first-effect-not-afterEffect',
        title: 'R5 · first-effect-not-afterEffect：首个效果不能是 afterEffect',
        fixHint: '把第一个效果改成 clickEffect（withEffect 也合法）；afterEffect 必须挂在前一个效果之后。',
    },
    {
        rule: 'R6',
        slug: 'presetClass-aligned',
        title: 'R6 · presetClass-aligned：presetClass/presetID 与模板库对齐',
        fixHint: '换成模板库里存在的 (presetClass, presetID) 组合，或把缺的模板补进模板库。',
    },
    {
        rule: 'R7',
        slug: 'effect-count-matches',
        title: 'R7 · effect-count-matches：配置效果数与渲染行为段数一致',
        fixHint: '让配置里的效果条数与页面上带 presetID 的行为节点数对上（一个实例键恒定渲染成 1 个行为段）。',
    },
];
/** 合法的 nodeType 取值（ECMA-376 ST_TLTimeNodeType，D-22）。 */
const ALLOWED_NODE_TYPES = [
    'clickEffect',
    'withEffect',
    'afterEffect',
    'mainSeq',
    'interactiveSeq',
    'clickPar',
    'withGroup',
    'afterGroup',
    'tmRoot',
];
/** 带 presetID 的节点只允许这三种 nodeType（D-22）。 */
const EFFECT_NODE_TYPES = ['clickEffect', 'withEffect', 'afterEffect'];
/** nodeType ⇒ 触发方式（库内口径，D-19..D-25 用的是这一套词）。 */
const TRIGGER_BY_NODE_TYPE = {
    clickEffect: 'click',
    withEffect: 'meantime',
    afterEffect: 'auto',
};
/** TRIGGER_BY_NODE_TYPE 的键集合（查表用，避免直接碰原型链）。 */
const TRIGGER_NODE_TYPES = new Set(Object.keys(TRIGGER_BY_NODE_TYPE));
/** 创建一个扫描节点。 */
function createNode(name, attrs, parent) {
    return { name, attrs, children: [], parent };
}
/**
 * 找一个开始标签的 `>` 位置（跳过引号里的 `>`）。
 *
 * @param {string} xml 整段 XML
 * @param {number} start `<` 的位置
 * @returns {number} `>` 的位置；没找到返回 -1
 */
function findTagEnd(xml, start) {
    let quote = '';
    for (let index = start + 1; index < xml.length; index++) {
        const char = xml[index];
        if (quote) {
            if (char === quote) {
                quote = '';
            }
            continue;
        }
        if (char === '"' || char === "'") {
            quote = char;
            continue;
        }
        if (char === '>') {
            return index;
        }
    }
    return -1;
}
/**
 * 解析开始标签里的属性表。
 *
 * @param {string} text 标签名之后、`>` 之前的文本
 * @returns {Record<string, string>} 属性表
 */
function parseAttributes(text) {
    const attrs = {};
    const pattern = /([A-Za-z_][A-Za-z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let match = pattern.exec(text);
    while (match) {
        attrs[match[1]] = match[2] !== undefined ? match[2] : match[3];
        match = pattern.exec(text);
    }
    return attrs;
}
/**
 * 取出错位置附近的一小段文本（写进消息前要转义）。
 *
 * @param {string} xml 整段 XML
 * @param {number} position 出错位置
 * @returns {string} 片段
 */
function fragmentAround(xml, position) {
    const start = Math.max(0, position - 30);
    const end = Math.min(xml.length, position + 60);
    return xml.slice(start, end);
}
/**
 * 轻量 XML 扫描器：只抽标签名与属性，顺便做**良构性**检查。
 *
 * 故意只做「够用」的那部分：
 *   - 注释、CDATA、处理指令直接跳过；
 *   - `<!DOCTYPE` / `<!ENTITY` 一律判失败（T-5-01：不做外部实体）；
 *   - 标签没有闭合、结束标签对不上、结束标签没闭合，都判失败
 *     （截断的 XML 必须变成一条 R1 失败，不能悄悄放过）。
 *
 * @param {string} xml 待扫描的 XML 文本
 * @returns {ScanResult} 扫描结果
 */
function scanXml(xml) {
    const root = createNode('#document', {}, null);
    const stack = [root];
    let index = 0;
    const fail = (reason, position) => ({ ok: false, root: null, error: { reason, fragment: fragmentAround(xml, position) } });
    while (index < xml.length) {
        const lt = xml.indexOf('<', index);
        if (lt === -1) {
            break;
        }
        if (xml.startsWith('<!--', lt)) {
            const end = xml.indexOf('-->', lt + 4);
            if (end === -1) {
                return fail('注释没有闭合', lt);
            }
            index = end + 3;
            continue;
        }
        if (xml.startsWith('<![CDATA[', lt)) {
            const end = xml.indexOf(']]>', lt + 9);
            if (end === -1) {
                return fail('CDATA 段没有闭合', lt);
            }
            index = end + 3;
            continue;
        }
        if (xml.startsWith('<!', lt)) {
            return fail('不认 DTD / 实体声明（安全起见一律判为无法解析）', lt);
        }
        if (xml.startsWith('<?', lt)) {
            const end = xml.indexOf('?>', lt + 2);
            if (end === -1) {
                return fail('处理指令没有闭合', lt);
            }
            index = end + 2;
            continue;
        }
        if (xml.startsWith('</', lt)) {
            const end = xml.indexOf('>', lt);
            if (end === -1) {
                return fail('结束标签没有闭合', lt);
            }
            const name = xml.slice(lt + 2, end).trim();
            const top = stack[stack.length - 1];
            if (top.name !== name) {
                return fail(`结束标签 </${name}> 与当前打开的 <${top.name}> 对不上`, lt);
            }
            stack.pop();
            index = end + 1;
            continue;
        }
        const end = findTagEnd(xml, lt);
        if (end === -1) {
            return fail('开始标签没有闭合（XML 被截断）', lt);
        }
        const raw = xml.slice(lt + 1, end);
        const selfClosing = raw.endsWith('/');
        const body = selfClosing ? raw.slice(0, -1) : raw;
        const nameMatch = /^[A-Za-z_][A-Za-z0-9_.:-]*/.exec(body);
        if (!nameMatch) {
            return fail('开始标签没有名字', lt);
        }
        const node = createNode(nameMatch[0], parseAttributes(body.slice(nameMatch[0].length)), stack[stack.length - 1]);
        stack[stack.length - 1].children.push(node);
        if (!selfClosing) {
            stack.push(node);
        }
        index = end + 1;
    }
    if (stack.length > 1) {
        const top = stack[stack.length - 1];
        return { ok: false, root: null, error: { reason: `元素 <${top.name}> 没有闭合（XML 被截断）`, fragment: fragmentAround(xml, xml.length) } };
    }
    return { ok: true, root, error: null };
}
/**
 * 按文档顺序遍历（先序深度优先）。
 *
 * @param {XmlNode} node 起点
 * @param {(node: XmlNode) => void} visit 回调
 */
function walk(node, visit) {
    visit(node);
    for (const child of node.children) {
        walk(child, visit);
    }
}
/**
 * 按标签名收集节点（文档顺序）。
 *
 * @param {XmlNode} root 起点
 * @param {string} name 标签名
 * @returns {XmlNode[]} 节点清单
 */
function collectByName(root, name) {
    const found = [];
    walk(root, (node) => {
        if (node.name === name) {
            found.push(node);
        }
    });
    return found;
}
/**
 * 取属性值（空串当作没有）。
 *
 * @param {XmlNode} node 节点
 * @param {string} name 属性名
 * @returns {string|null} 属性值
 */
function attrOf(node, name) {
    const value = node.attrs[name];
    return typeof value === 'string' && value.length > 0 ? value : null;
}
/**
 * 把属性值解析成整数（非整数一律 null）。
 *
 * @param {string|undefined} value 属性值
 * @returns {number|null} 整数
 */
function parseIntAttr(value) {
    if (typeof value !== 'string') {
        return null;
    }
    const trimmed = value.trim();
    if (!/^[0-9]+$/.test(trimmed)) {
        return null;
    }
    return Number(trimmed);
}
/**
 * 把属性值转义后再写进消息（T-5-02：不让 XML 注入面跑到消息里）。
 *
 * @param {string} value 原始值
 * @returns {string} 转义后的值
 */
function escapeForMessage(value) {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
/**
 * 节点定位串：第几个 + 什么标签。
 *
 * @param {XmlNode[]} nodes 同类节点清单
 * @param {XmlNode} node 目标节点
 * @param {string} kind 标签名
 * @returns {string} 定位串
 */
function locator(nodes, node, kind) {
    return `第 ${nodes.indexOf(node) + 1} 个 <${kind}>`;
}
/**
 * 时序范围内的 `<p:cTn>` 清单。
 *
 * 有 `<p:timing>` 时只看 `<p:timing>` 里的（页面里别处不该有 cTn）；
 * 没有 `<p:timing>`（行为片段）时就看整段。
 *
 * @param {XmlNode} root 根节点
 * @returns {XmlNode[]} cTn 清单
 */
function collectTimingCTns(root) {
    const timings = collectByName(root, 'p:timing');
    if (timings.length === 0) {
        return collectByName(root, 'p:cTn');
    }
    const result = [];
    for (const timing of timings) {
        for (const node of collectByName(timing, 'p:cTn')) {
            if (!result.includes(node)) {
                result.push(node);
            }
        }
    }
    return result;
}
/**
 * 最深的 `<p:cTn>`（效果节点自己的子树里）。
 *
 * 可能**不止一个** —— 同一层里并列的行为节点（例如 `<p:set dur="1">` 与
 * `<p:animEffect dur="500">`）深度相同。效果时长取这些节点里
 * （delay + dur）的最大值 —— 这与引擎自己算「整组链终点」的口径一致。
 *
 * @param {XmlNode} node 效果节点
 * @returns {XmlNode[]} 最内层的 cTn 清单（文档顺序）
 */
function deepestCTns(node) {
    let bestDepth = -1;
    const found = [];
    const visit = (current, depth) => {
        if (current.name === 'p:cTn') {
            if (depth > bestDepth) {
                bestDepth = depth;
                found.length = 0;
                found.push(current);
            }
            else if (depth === bestDepth) {
                found.push(current);
            }
        }
        for (const child of current.children) {
            visit(child, depth + 1);
        }
    };
    visit(node, 0);
    return found;
}
/**
 * 取一个 `<p:cTn>` 的生效延迟。
 *
 * 优先用自己的 `delay` 属性，其次取第一个 `<p:cond delay="…">`，
 * 都没有就是 0。
 *
 * @param {XmlNode} node cTn 节点
 * @returns {number} 延迟（毫秒）
 */
function delayOf(node) {
    const own = parseIntAttr(node.attrs.delay);
    if (own !== null) {
        return own;
    }
    for (const cond of collectByName(node, 'p:cond')) {
        const delay = parseIntAttr(cond.attrs.delay);
        if (delay !== null) {
            return delay;
        }
    }
    return 0;
}
/**
 * 取 nodeType 对应的触发方式。
 *
 * @param {string|undefined} nodeType nodeType 取值
 * @returns {AnimationValidationTrigger|null} 触发方式；认不出就是 null
 */
function triggerOf(nodeType) {
    if (!nodeType) {
        return null;
    }
    if (!TRIGGER_NODE_TYPES.has(nodeType)) {
        return null;
    }
    return TRIGGER_BY_NODE_TYPE[nodeType];
}
/** R1：同一页内 `<p:cTn>` 的 id 不能重复（只看重复，不看连续性、不看正数）。 */
function evaluateR1(scopeCTns) {
    const definition = VALIDATION_RULES[0];
    if (scopeCTns.length === 0) {
        return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
    }
    const byId = new Map();
    for (const node of scopeCTns) {
        const id = attrOf(node, 'id');
        if (id === null) {
            continue;
        }
        const list = byId.get(id);
        if (list) {
            list.push(node);
        }
        else {
            byId.set(id, [node]);
        }
    }
    const violations = [];
    for (const entry of byId.entries()) {
        const nodes = entry[1];
        if (nodes.length < 2) {
            continue;
        }
        for (let index = 1; index < nodes.length; index++) {
            violations.push({
                message: `${locator(scopeCTns, nodes[index], 'p:cTn')} 的 id="${escapeForMessage(entry[0])}" 与 ${locator(scopeCTns, nodes[0], 'p:cTn')} 重复（同一页内 cTn@id 必须唯一）。`,
                fixHint: definition.fixHint,
            });
        }
    }
    return {
        rule: definition.rule,
        title: definition.title,
        status: violations.length > 0 ? 'fail' : 'pass',
        violations,
    };
}
/**
 * R2：grpId 页内唯一；`<p:bldLst>` 缺省不校验，输出时与 `<p:bldP>` 双向覆盖。
 *
 * 四种口径必须分清：
 *   - **grpId 页内唯一**（行为节点之间、`<p:bldP>` 之间）—— 与 `<p:bldLst>`
 *     在不在**无关**：重复的 grpId 会被 PowerPoint 当成同一组，这是硬违规，
 *     任何时候都判 fail；
 *   - 没有 `<p:bldLst>` 元素 ⇒ 覆盖比较那一段是 **na**（没有适用数据；
 *     D3-33：段落构建表默认**不输出**，缺省即不校验，绝不判违规）；
 *   - 有 `<p:bldLst>` 但页面上一个 `<p:bldP>` 都没有 ⇒ **fail**；
 *   - 否则做双向覆盖比较（每个 grpId 恰一条 bldP、每条 bldP 的 grpId 都在
 *     页内 grpId 集合里）。
 *
 * 覆盖比较发生在「两边都带 grpId」的节点之间 —— 行为节点没带 grpId 时
 * 不参与比较（D-27 没有 warn 档，不能记成违反）。
 *
 * 扫描范围与 R3 / `buildEffects` 一致：**整页**所有 `<p:bldP>`（不是只看
 * `<p:bldLst>` 的直接子元素）—— 同一页出现多个 `<p:bldLst>` 时覆盖范围无法
 * 确定，记一条结构性违规。
 */
function evaluateR2(root, effectNodes) {
    const definition = VALIDATION_RULES[1];
    const bldLists = collectByName(root, 'p:bldLst');
    const bldPs = collectByName(root, 'p:bldP');
    const violations = [];
    // ── grpId 页内唯一：行为节点之间 ─────────────────────────────────
    const behaviorGrpIds = new Set();
    const firstBehaviorOf = new Map();
    for (const node of effectNodes) {
        const grpId = attrOf(node, 'grpId');
        if (grpId === null) {
            continue;
        }
        behaviorGrpIds.add(grpId);
        const first = firstBehaviorOf.get(grpId);
        if (first === undefined) {
            firstBehaviorOf.set(grpId, node);
            continue;
        }
        violations.push({
            message: `grpId="${escapeForMessage(grpId)}" 被 ${locator(effectNodes, first, 'p:cTn')} 与 ${locator(effectNodes, node, 'p:cTn')} 两个行为节点复用（grpId 必须页内唯一）。`,
            fixHint: definition.fixHint,
        });
    }
    // ── grpId 页内唯一：`<p:bldP>` 之间 ─────────────────────────────
    const bldGrpIds = new Set();
    const firstBldPOf = new Map();
    for (const bldP of bldPs) {
        const grpId = attrOf(bldP, 'grpId');
        if (grpId === null) {
            continue;
        }
        bldGrpIds.add(grpId);
        const first = firstBldPOf.get(grpId);
        if (first === undefined) {
            firstBldPOf.set(grpId, bldP);
            continue;
        }
        violations.push({
            message: `grpId="${escapeForMessage(grpId)}" 被 ${locator(bldPs, first, 'p:bldP')} 与 ${locator(bldPs, bldP, 'p:bldP')} 两条 <p:bldP> 复用（每个 grpId 恰有一条同 grpId 的 <p:bldP>）。`,
            fixHint: definition.fixHint,
        });
    }
    // ── 多个 <p:bldLst>：覆盖范围无法确定 ⇒ 结构性违规 ──────────────
    if (bldLists.length > 1) {
        violations.push({
            message: `这一页有 ${bldLists.length} 个 <p:bldLst> 元素（段落构建表必须唯一，否则 grpId 的覆盖范围无法确定）。`,
            fixHint: definition.fixHint,
        });
    }
    if (violations.length > 0) {
        return {
            rule: definition.rule,
            title: definition.title,
            status: 'fail',
            violations,
        };
    }
    if (bldLists.length === 0) {
        return {
            rule: definition.rule,
            title: definition.title,
            status: 'na',
            violations: [],
            note: '这一页没有 <p:bldLst> 元素：段落构建表缺省即不输出（D3-33），没有可校验的覆盖数据 —— 缺省即不校验，判为不适用而不是违规。',
        };
    }
    if (bldPs.length === 0) {
        return {
            rule: definition.rule,
            title: definition.title,
            status: 'fail',
            violations: [
                {
                    message: '这一页有 <p:bldLst> 元素，但整页一个 <p:bldP> 子元素都没有（段落构建表是空的）。',
                    fixHint: definition.fixHint,
                },
            ],
        };
    }
    for (const bldP of bldPs) {
        if (attrOf(bldP, 'grpId') === null) {
            violations.push({
                message: `${locator(bldPs, bldP, 'p:bldP')} 缺少 grpId 属性（它必须与某个行为节点的 grpId 对应）。`,
                fixHint: definition.fixHint,
            });
        }
    }
    for (const node of effectNodes) {
        const grpId = attrOf(node, 'grpId');
        if (grpId === null) {
            continue;
        }
        if (!bldGrpIds.has(grpId)) {
            violations.push({
                message: `${locator(effectNodes, node, 'p:cTn')} 的 grpId="${escapeForMessage(grpId)}" 在 <p:bldLst> 里没有对应的 <p:bldP>。`,
                fixHint: definition.fixHint,
            });
        }
    }
    for (const bldP of bldPs) {
        const grpId = attrOf(bldP, 'grpId');
        if (grpId === null) {
            continue;
        }
        if (!behaviorGrpIds.has(grpId)) {
            violations.push({
                message: `${locator(bldPs, bldP, 'p:bldP')} 的 grpId="${escapeForMessage(grpId)}" 在时序树里没有对应的行为节点。`,
                fixHint: definition.fixHint,
            });
        }
    }
    return {
        rule: definition.rule,
        title: definition.title,
        status: violations.length > 0 ? 'fail' : 'pass',
        violations,
    };
}
/** R3：`<p:spTgt>` / `<p:bldP>` 的 spid 必须落在页内 `<p:cNvPr id="…">` 集合里。 */
function evaluateR3(root) {
    const definition = VALIDATION_RULES[2];
    const shapeIds = new Set();
    for (const node of collectByName(root, 'p:cNvPr')) {
        const id = attrOf(node, 'id');
        if (id !== null && /^[0-9]+$/.test(id.trim())) {
            shapeIds.add(id.trim());
        }
    }
    const spTgts = collectByName(root, 'p:spTgt');
    const bldPs = collectByName(root, 'p:bldP');
    if (spTgts.length === 0 && bldPs.length === 0) {
        return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
    }
    // 行为片段（没有页内形状集合可比）⇒ 没有适用数据，判 na（D-32：片段不该被误判失败）；
    // **整页**有 `<p:spTgt>` 却没有一个 `<p:cNvPr>` ⇒ 引用存在、目标集合为空 ⇒ fail。
    const isFullPage = collectByName(root, 'p:spTree').length > 0;
    if (shapeIds.size === 0 && !isFullPage) {
        return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
    }
    const available = Array.from(shapeIds).sort().join('、');
    const violations = [];
    for (const node of spTgts) {
        const spid = attrOf(node, 'spid');
        if (spid === null || !shapeIds.has(spid.trim())) {
            violations.push({
                message: `${locator(spTgts, node, 'p:spTgt')} 的 spid="${escapeForMessage(spid === null ? '' : spid)}" 在本页的 <p:cNvPr id="…"> 里找不到（${available.length > 0 ? '本页可用的 id：' + available : '本页一个 <p:cNvPr id="…"> 都没有'}）。`,
                fixHint: definition.fixHint,
            });
        }
    }
    for (const node of bldPs) {
        const spid = attrOf(node, 'spid');
        if (spid === null || !shapeIds.has(spid.trim())) {
            violations.push({
                message: `${locator(bldPs, node, 'p:bldP')} 的 spid="${escapeForMessage(spid === null ? '' : spid)}" 在本页的 <p:cNvPr id="…"> 里找不到。`,
                fixHint: definition.fixHint,
            });
        }
    }
    return {
        rule: definition.rule,
        title: definition.title,
        status: violations.length > 0 ? 'fail' : 'pass',
        violations,
    };
}
/**
 * R4：nodeType 取值合法；带 presetID 的节点只能是三种效果类型。
 *
 * 「效果节点漏写 nodeType」是 R4 的核心义务：**不能**因为整页一个 nodeType
 * 都没有就被 `na` 吞掉 —— 那正是 R4 存在的理由。所以先查效果节点的缺失，
 * 再用 `hasNodeType` 决定值域检查要不要执行。
 */
function evaluateR4(scopeCTns, effectNodes) {
    const definition = VALIDATION_RULES[3];
    const violations = [];
    // 效果节点的 nodeType 是 R4 的核心义务：带 presetID 却没写 nodeType 必须 fail。
    for (const node of effectNodes) {
        if (attrOf(node, 'nodeType') === null) {
            violations.push({
                message: `${locator(effectNodes, node, 'p:cTn')} 带 presetID 却没有 nodeType（效果节点必须写明自己的类型）。`,
                fixHint: definition.fixHint,
            });
        }
    }
    let hasNodeType = false;
    for (const node of scopeCTns) {
        if (attrOf(node, 'nodeType') !== null) {
            hasNodeType = true;
            break;
        }
    }
    // 整页一个 nodeType 都没有**且**没有「效果节点缺 nodeType」⇒ 没有适用数据。
    if (!hasNodeType && violations.length === 0) {
        return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
    }
    for (const node of scopeCTns) {
        const nodeType = attrOf(node, 'nodeType');
        if (nodeType === null) {
            continue;
        }
        if (!ALLOWED_NODE_TYPES.includes(nodeType)) {
            violations.push({
                message: `${locator(scopeCTns, node, 'p:cTn')} 的 nodeType="${escapeForMessage(nodeType)}" 不在合法取值里（合法取值：${ALLOWED_NODE_TYPES.join('、')}）。`,
                fixHint: definition.fixHint,
            });
        }
    }
    for (const node of effectNodes) {
        const nodeType = attrOf(node, 'nodeType');
        if (nodeType === null) {
            continue;
        }
        if (!EFFECT_NODE_TYPES.includes(nodeType)) {
            violations.push({
                message: `${locator(effectNodes, node, 'p:cTn')} 带 presetID，nodeType="${escapeForMessage(nodeType)}" 不是效果类型（带 presetID 的节点只能是 ${EFFECT_NODE_TYPES.join('、')}）。`,
                fixHint: definition.fixHint,
            });
        }
    }
    return {
        rule: definition.rule,
        title: definition.title,
        status: violations.length > 0 ? 'fail' : 'pass',
        violations,
    };
}
/** R5：文档顺序里的第一个效果节点不能是 afterEffect（withEffect 开头是合法的）。 */
function evaluateR5(effectNodes) {
    const definition = VALIDATION_RULES[4];
    if (effectNodes.length === 0) {
        return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
    }
    const first = effectNodes[0];
    const nodeType = attrOf(first, 'nodeType');
    if (nodeType === 'afterEffect') {
        return {
            rule: definition.rule,
            title: definition.title,
            status: 'fail',
            violations: [
                {
                    message: `${locator(effectNodes, first, 'p:cTn')} 是这一页的第一个效果，nodeType 却是 "afterEffect"（afterEffect 必须依附在前一个效果之后）。`,
                    fixHint: definition.fixHint,
                },
            ],
        };
    }
    return { rule: definition.rule, title: definition.title, status: 'pass', violations: [] };
}
/** R6：配置里的 (presetClass, presetID) 必须在模板库里查得到（只看这一对，不看 presetSubtype）。 */
function evaluateR6(ctx) {
    const definition = VALIDATION_RULES[5];
    const effects = ctx?.effects ?? [];
    if (effects.length === 0) {
        return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
    }
    const violations = [];
    for (let index = 0; index < effects.length; index++) {
        const entry = effects[index];
        const lookup = getEffectByPreset(entry.presetClass, entry.presetID);
        if (!lookup.found) {
            violations.push({
                message: `配置里的第 ${index + 1} 个效果 (presetClass="${escapeForMessage(entry.presetClass)}", presetID="${escapeForMessage(entry.presetID)}") 在模板库里查不到对应的模板。`,
                fixHint: definition.fixHint,
            });
        }
    }
    return {
        rule: definition.rule,
        title: definition.title,
        status: violations.length > 0 ? 'fail' : 'pass',
        violations,
    };
}
/**
 * R7：配置里的效果段数必须等于页面上渲染出来的行为段数。
 *
 * 期望值 = 配置里各条 `segmentCount` 之和（缺省算 1）；
 * 实测值 = 页面上带 presetID 的行为节点个数（D-26：与 COM MainSequence
 * 的口径一致 —— 两侧数的是同一批行为段）。
 */
function evaluateR7(ctx, effectNodes) {
    const definition = VALIDATION_RULES[6];
    const effects = ctx?.effects ?? [];
    if (effects.length === 0) {
        return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
    }
    let expected = 0;
    for (const entry of effects) {
        const count = entry.segmentCount;
        expected += typeof count === 'number' && count > 0 ? count : 1;
    }
    const measured = effectNodes.length;
    if (expected === measured) {
        return { rule: definition.rule, title: definition.title, status: 'pass', violations: [] };
    }
    return {
        rule: definition.rule,
        title: definition.title,
        status: 'fail',
        violations: [
            {
                message: `配置里一共 ${expected} 个效果段，页面上却渲染出 ${measured} 个带 presetID 的行为节点（两个数必须相等）。`,
                fixHint: definition.fixHint,
            },
        ],
    };
}
/**
 * 组装效果清单：每个带 presetID 的行为节点一条。
 *
 * @param {XmlNode[]} effectNodes 效果节点清单（文档顺序）
 * @param {XmlNode[]} bldPs 全页的 `<p:bldP>` 清单
 * @returns {AnimationValidationEffect[]} 效果清单
 */
function buildEffects(effectNodes, bldPs) {
    const effects = [];
    for (let index = 0; index < effectNodes.length; index++) {
        const node = effectNodes[index];
        const innermost = deepestCTns(node);
        const durations = [];
        for (const cTn of innermost) {
            const dur = parseIntAttr(cTn.attrs.dur);
            if (dur === null) {
                continue;
            }
            durations.push(delayOf(cTn) + dur);
        }
        const expectedDuration = durations.length > 0 ? Math.max(...durations) : null;
        effects.push({
            index,
            presetID: attrOf(node, 'presetID') || '',
            presetClass: attrOf(node, 'presetClass') || '',
            trigger: triggerOf(attrOf(node, 'nodeType') || undefined),
            expectedDuration,
            targetSpid: findTargetSpid(node, innermost.length > 0 ? innermost[0] : null, bldPs),
        });
    }
    return effects;
}
/**
 * 找效果的目标 spid。
 *
 * 优先取最内层 `<p:cTn>` 里的 `<p:spTgt spid="…">`；找不到就在整个
 * 效果子树里找；再找不到就回退到同 grpId 的 `<p:bldP spid="…">`。
 *
 * @param {XmlNode} effectNode 效果节点
 * @param {XmlNode|null} innermost 最内层 cTn
 * @param {XmlNode[]} bldPs 全页的 `<p:bldP>` 清单
 * @returns {string|null} spid
 */
function findTargetSpid(effectNode, innermost, bldPs) {
    const pick = (root) => {
        if (!root) {
            return null;
        }
        for (const target of collectByName(root, 'p:spTgt')) {
            const spid = attrOf(target, 'spid');
            if (spid !== null) {
                return spid;
            }
        }
        return null;
    };
    const direct = pick(innermost);
    if (direct !== null) {
        return direct;
    }
    const inEffect = pick(effectNode);
    if (inEffect !== null) {
        return inEffect;
    }
    const grpId = attrOf(effectNode, 'grpId');
    if (grpId !== null) {
        for (const bldP of bldPs) {
            if (attrOf(bldP, 'grpId') === grpId) {
                const spid = attrOf(bldP, 'spid');
                if (spid !== null) {
                    return spid;
                }
            }
        }
    }
    return null;
}
/**
 * 校验一页幻灯片的动画时序，返回一份**清单**（**从不抛错**）。
 *
 * 输入是**整页**的 XML（D-02）：既要有 `<p:timing>`，也要有页面上所有
 * `<p:cNvPr id="…">` —— R3 要靠后者判断 spid 指向的元素是否真的存在。
 *
 * 上下文 `ctx` 是可选的：带了 `effects` 才能判 R6 / R7；不带（或者
 * `effects` 是空数组）时这两条规则是 **na**，不是 pass。
 *
 * @param {string} slideXml 整页 XML
 * @param {AnimationValidationContext} [ctx] 校验上下文
 * @returns {AnimationValidationReport} 校验报告
 */
function validateAnimationTiming(slideXml, ctx) {
    const pageNumber = ctx && typeof ctx.pageNumber === 'number' ? ctx.pageNumber : null;
    const source = typeof slideXml === 'string' ? slideXml : '';
    const scanned = scanXml(source);
    if (!scanned.ok || !scanned.root) {
        // 解析失败 ⇒ fail-closed：R1 记一条失败（消息里带 offending 片段），
        // 其余规则一律 na —— 绝不悄悄放过一页解析不了的时序。
        const error = scanned.error;
        const reason = error ? error.reason : '未知原因';
        const fragment = error ? escapeForMessage(error.fragment) : '';
        const rules = [];
        for (const definition of VALIDATION_RULES) {
            const isFirst = definition.rule === 'R1';
            rules.push({
                rule: definition.rule,
                title: definition.title,
                status: isFirst ? 'fail' : 'na',
                violations: isFirst
                    ? [
                        {
                            message: `XML 无法解析：${reason}（片段：${fragment}）`,
                            fixHint: definition.fixHint,
                        },
                    ]
                    : [],
            });
        }
        return { ok: false, pageNumber, skipped: false, skipReason: null, rules, effects: [], errors: [] };
    }
    const root = scanned.root;
    const scopeCTns = collectTimingCTns(root);
    const effectNodes = scopeCTns.filter((node) => attrOf(node, 'presetID') !== null);
    const bldPs = collectByName(root, 'p:bldP');
    const hasTiming = collectByName(root, 'p:timing').length > 0;
    const rules = [
        evaluateR1(scopeCTns),
        evaluateR2(root, effectNodes),
        evaluateR3(root),
        evaluateR4(scopeCTns, effectNodes),
        evaluateR5(effectNodes),
        evaluateR6(ctx),
        evaluateR7(ctx, effectNodes),
    ];
    const ok = rules.every((rule) => rule.status !== 'fail');
    // 「跳过」的语义是**没有可校验的数据**：既没有 <p:timing>，也没有配置效果。
    // 「配置了效果但页面上没有时序」不是「没数据」，而是明确的失败（R6/R7 会红），
    // 那时 skipped 必须是 false —— 否则写盘路径会把失败吞掉。
    const hasEffects = (ctx?.effects?.length ?? 0) > 0;
    const skipped = !hasTiming && !hasEffects;
    const skipReason = skipped
        ? '这一页没有 <p:timing> 元素，也没有配置任何动画效果：没有可校验的动画时序，各条规则按「无适用数据」处理。'
        : null;
    return {
        ok,
        pageNumber,
        skipped,
        skipReason,
        rules,
        effects: buildEffects(effectNodes, bldPs),
        errors: [],
    };
}

/**
 * PptxGenJS: XML Generation
 */
const ImageSizingXml = {
    cover: function (imgSize, boxDim) {
        const imgRatio = imgSize.h / imgSize.w;
        const boxRatio = boxDim.h / boxDim.w;
        const isBoxBased = boxRatio > imgRatio;
        const width = isBoxBased ? boxDim.h / imgRatio : boxDim.w;
        const height = isBoxBased ? boxDim.h : boxDim.w * imgRatio;
        const hzPerc = Math.round(1e5 * 0.5 * (1 - boxDim.w / width));
        const vzPerc = Math.round(1e5 * 0.5 * (1 - boxDim.h / height));
        return `<a:srcRect l="${hzPerc}" r="${hzPerc}" t="${vzPerc}" b="${vzPerc}"/><a:stretch/>`;
    },
    contain: function (imgSize, boxDim) {
        const imgRatio = imgSize.h / imgSize.w;
        const boxRatio = boxDim.h / boxDim.w;
        const widthBased = boxRatio > imgRatio;
        const width = widthBased ? boxDim.w : boxDim.h / imgRatio;
        const height = widthBased ? boxDim.w * imgRatio : boxDim.h;
        const hzPerc = Math.round(1e5 * 0.5 * (1 - boxDim.w / width));
        const vzPerc = Math.round(1e5 * 0.5 * (1 - boxDim.h / height));
        return `<a:srcRect l="${hzPerc}" r="${hzPerc}" t="${vzPerc}" b="${vzPerc}"/><a:stretch/>`;
    },
    crop: function (imgSize, boxDim) {
        const l = boxDim.x;
        const r = imgSize.w - (boxDim.x + boxDim.w);
        const t = boxDim.y;
        const b = imgSize.h - (boxDim.y + boxDim.h);
        const lPerc = Math.round(1e5 * (l / imgSize.w));
        const rPerc = Math.round(1e5 * (r / imgSize.w));
        const tPerc = Math.round(1e5 * (t / imgSize.h));
        const bPerc = Math.round(1e5 * (b / imgSize.h));
        return `<a:srcRect l="${lPerc}" r="${rPerc}" t="${tPerc}" b="${bPerc}"/><a:stretch/>`;
    },
};
/**
 * Transforms a slide or slideLayout to resulting XML string - Creates `ppt/slide*.xml`
 * @param {PresSlide|SlideLayout} slideObject - slide object created within createSlideObject
 * @return {string} XML string with <p:cSld> as the root
 */
function slideObjectToXml(slide) {
    let strSlideXml = '<p:cSld';
    if (slide._name)
        strSlideXml += ` name="${slide._name}"`;
    if (slide.id)
        strSlideXml += ` id="${encodeXmlEntities(slide.id)}"`;
    strSlideXml += '>';
    let intTableNum = 1;
    // STEP 1: Add background color/image (ensure only a single `<p:bg>` tag is created, ex: when master-baskground has both `color` and `path`)
    if (slide._bkgdImgRid) {
        strSlideXml += `<p:bg><p:bgPr><a:blipFill dpi="0" rotWithShape="1"><a:blip r:embed="rId${slide._bkgdImgRid}"><a:lum/></a:blip><a:srcRect/><a:stretch><a:fillRect/></a:stretch></a:blipFill><a:effectLst/></p:bgPr></p:bg>`;
    }
    else if (slide.background?.color) {
        strSlideXml += `<p:bg><p:bgPr>${genXmlColorSelection(slide.background)}</p:bgPr></p:bg>`;
    }
    else if (!slide.bkgd && slide._name && slide._name === DEF_PRES_LAYOUT_NAME) {
        // NOTE: Default [white] background is needed on slideMaster1.xml to avoid gray background in Keynote (and Finder previews)
        strSlideXml += '<p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>';
    }
    // STEP 2: Continue slide by starting spTree node
    strSlideXml += '<p:spTree>';
    strSlideXml += '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>';
    strSlideXml += '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>';
    strSlideXml += '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
    // STEP 3: Loop over all Slide.data objects and add them to this slide
    slide._slideObjects.forEach((slideItemObj, idx) => {
        let x = 0;
        let y = 0;
        let cx = getSmartParseNumber('75%', 'X', slide._presLayout);
        let cy = 0;
        let placeholderObj;
        let locationAttr = '';
        let arrTabRows = null;
        let objTabOpts = null;
        let intColCnt = 0;
        let intColW = 0;
        let cellOpts = null;
        let strXml = null;
        const sizing = slideItemObj.options?.sizing;
        const rounding = slideItemObj.options?.rounding;
        if (slide._slideLayout?._slideObjects !== undefined &&
            slideItemObj.options &&
            slideItemObj.options.placeholder) {
            placeholderObj = slide._slideLayout._slideObjects.filter((object) => object.options.placeholder === slideItemObj.options.placeholder)[0];
        }
        // A: Set option vars
        slideItemObj.options = slideItemObj.options || {};
        if (typeof slideItemObj.options.x !== 'undefined') {
            x = getSmartParseNumber(slideItemObj.options.x, 'X', slide._presLayout);
        }
        if (typeof slideItemObj.options.y !== 'undefined') {
            y = getSmartParseNumber(slideItemObj.options.y, 'Y', slide._presLayout);
        }
        if (typeof slideItemObj.options.w !== 'undefined') {
            cx = getSmartParseNumber(slideItemObj.options.w, 'X', slide._presLayout);
        }
        if (typeof slideItemObj.options.h !== 'undefined') {
            cy = getSmartParseNumber(slideItemObj.options.h, 'Y', slide._presLayout);
        }
        // Set w/h now that smart parse is done
        let imgWidth = cx;
        let imgHeight = cy;
        // If using a placeholder then inherit it's position
        if (placeholderObj) {
            if (placeholderObj.options.x || placeholderObj.options.x === 0) {
                x = getSmartParseNumber(placeholderObj.options.x, 'X', slide._presLayout);
            }
            if (placeholderObj.options.y || placeholderObj.options.y === 0) {
                y = getSmartParseNumber(placeholderObj.options.y, 'Y', slide._presLayout);
            }
            if (placeholderObj.options.w || placeholderObj.options.w === 0) {
                cx = getSmartParseNumber(placeholderObj.options.w, 'X', slide._presLayout);
            }
            if (placeholderObj.options.h || placeholderObj.options.h === 0) {
                cy = getSmartParseNumber(placeholderObj.options.h, 'Y', slide._presLayout);
            }
        }
        //
        if (slideItemObj.options.flipH)
            locationAttr += ' flipH="1"';
        if (slideItemObj.options.flipV)
            locationAttr += ' flipV="1"';
        if (slideItemObj.options.rotate) {
            locationAttr += ` rot="${convertRotationDegrees(slideItemObj.options.rotate)}"`;
        }
        // B: Add OBJECT to the current Slide
        switch (slideItemObj._type) {
            case SLIDE_OBJECT_TYPES.table:
                arrTabRows = slideItemObj.arrTabRows;
                objTabOpts = slideItemObj.options;
                intColCnt = 0;
                intColW = 0;
                // Calc number of columns
                // NOTE: Cells may have a colspan, so merely taking the length of the [0] (or any other) row is not
                // ....: sufficient to determine column count. Therefore, check each cell for a colspan and total cols as reqd
                arrTabRows[0].forEach((cell) => {
                    cellOpts = cell.options || null;
                    intColCnt += cellOpts?.colspan ? Number(cellOpts.colspan) : 1;
                });
                // STEP 1: Start Table XML
                // NOTE: `<p:cNvPr id>` must be numeric (ECMA-376 `ST_DrawingElementId`) - a non-numeric value makes
                //       PowerPoint refuse to open the file, so a custom id is carried in the `title` attribute instead.
                strXml = `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${intTableNum * slide._slideNum + 1}" name="${slideItemObj.options.objectName}"/>`;
                strXml +=
                    '<p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr>' +
                        '  <p:nvPr><p:extLst><p:ext uri="{D42A27DB-BD31-4B8C-83A1-F6EECF244321}"><p14:modId xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" val="1579011935"/></p:ext></p:extLst></p:nvPr>' +
                        '</p:nvGraphicFramePr>';
                strXml += `<p:xfrm><a:off x="${x || (x === 0 ? 0 : EMU)}" y="${y || (y === 0 ? 0 : EMU)}"/><a:ext cx="${cx || (cx === 0 ? 0 : EMU)}" cy="${cy || EMU}"/></p:xfrm>`;
                strXml +=
                    '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr/>';
                // + '        <a:tblPr bandRow="1"/>';
                // TODO: Support banded rows, first/last row, etc.
                // NOTE: Banding, etc. only shows when using a table style! (or set alt row color if banding)
                // <a:tblPr firstCol="0" firstRow="0" lastCol="0" lastRow="0" bandCol="0" bandRow="1">
                // STEP 2: Set column widths
                // Evenly distribute cols/rows across size provided when applicable (calc them if only overall dimensions were provided)
                // A: Col widths provided?
                // B: Table Width provided without colW? Then distribute cols
                if (Array.isArray(objTabOpts.colW)) {
                    strXml += '<a:tblGrid>';
                    for (let col = 0; col < intColCnt; col++) {
                        let w = inch2Emu(objTabOpts.colW[col]);
                        if (w === null || w === undefined || isNaN(w)) {
                            w =
                                (typeof slideItemObj.options.w === 'number' ? slideItemObj.options.w : 1) /
                                    intColCnt;
                        }
                        strXml += `<a:gridCol w="${Math.round(w)}"/>`;
                    }
                    strXml += '</a:tblGrid>';
                }
                else {
                    intColW = objTabOpts.colW ? objTabOpts.colW : EMU;
                    if (slideItemObj.options.w && !objTabOpts.colW) {
                        intColW = Math.round((typeof slideItemObj.options.w === 'number' ? slideItemObj.options.w : 1) / intColCnt);
                    }
                    strXml += '<a:tblGrid>';
                    for (let colw = 0; colw < intColCnt; colw++) {
                        strXml += `<a:gridCol w="${intColW}"/>`;
                    }
                    strXml += '</a:tblGrid>';
                }
                // STEP 3: Build our row arrays into an actual grid to match the XML we will be building next (ISSUE #36)
                // Note row arrays can arrive "lopsided" as in row1:[1,2,3] row2:[3] when first two cols rowspan!,
                // so a simple loop below in XML building wont suffice to build table correctly.
                // We have to build an actual grid now
                /*
                            EX: (A0:rowspan=3, B1:rowspan=2, C1:colspan=2)
        
                            /------|------|------|------\
                            |  A0  |  B0  |  C0  |  D0  |
                            |      |  B1  |  C1  |      |
                            |      |      |  C2  |  D2  |
                            \------|------|------|------/
                        */
                // A: add _hmerge cell for colspan. should reserve rowspan
                arrTabRows.forEach((cells) => {
                    for (let cIdx = 0; cIdx < cells.length;) {
                        const cell = cells[cIdx];
                        const colspan = cell.options?.colspan;
                        const rowspan = cell.options?.rowspan;
                        if (colspan && colspan > 1) {
                            const vMergeCells = new Array(colspan - 1).fill(undefined).map((_) => ({
                                _type: SLIDE_OBJECT_TYPES.tablecell,
                                options: { rowspan },
                                _hmerge: true,
                            }));
                            cells.splice(cIdx + 1, 0, ...vMergeCells);
                            cIdx += colspan;
                        }
                        else {
                            cIdx += 1;
                        }
                    }
                });
                // B: add _vmerge cell for rowspan. should reserve colspan/_hmerge
                arrTabRows.forEach((cells, rIdx) => {
                    const nextRow = arrTabRows[rIdx + 1];
                    if (!nextRow)
                        return;
                    cells.forEach((cell, cIdx) => {
                        const rowspan = cell._rowContinue || cell.options?.rowspan;
                        const colspan = cell.options?.colspan;
                        const { _hmerge } = cell;
                        if (rowspan && rowspan > 1) {
                            const hMergeCell = {
                                _type: SLIDE_OBJECT_TYPES.tablecell,
                                options: { colspan },
                                _rowContinue: rowspan - 1,
                                _vmerge: true,
                                _hmerge,
                            };
                            nextRow.splice(cIdx, 0, hMergeCell);
                        }
                    });
                });
                // STEP 4: Build table rows/cells
                arrTabRows.forEach((cells, rIdx) => {
                    // A: Table Height provided without rowH? Then distribute rows
                    let intRowH = 0; // IMPORTANT: Default must be zero for auto-sizing to work
                    if (Array.isArray(objTabOpts.rowH) && objTabOpts.rowH[rIdx]) {
                        intRowH = inch2Emu(Number(objTabOpts.rowH[rIdx]));
                    }
                    else if (objTabOpts.rowH && !isNaN(Number(objTabOpts.rowH))) {
                        intRowH = inch2Emu(Number(objTabOpts.rowH));
                    }
                    else if (slideItemObj.options.cy || slideItemObj.options.h) {
                        intRowH = Math.round((slideItemObj.options.h
                            ? inch2Emu(slideItemObj.options.h)
                            : typeof slideItemObj.options.cy === 'number'
                                ? slideItemObj.options.cy
                                : 1) / arrTabRows.length);
                    }
                    // B: Start row
                    strXml += `<a:tr h="${intRowH}">`;
                    // C: Loop over each CELL
                    cells.forEach((cellObj) => {
                        const cell = cellObj;
                        const cellSpanAttrs = {
                            rowSpan: cell.options?.rowspan > 1 ? cell.options.rowspan : undefined,
                            gridSpan: cell.options?.colspan > 1 ? cell.options.colspan : undefined,
                            vMerge: cell._vmerge ? 1 : undefined,
                            hMerge: cell._hmerge ? 1 : undefined,
                        };
                        let cellSpanAttrStr = Object.keys(cellSpanAttrs)
                            .map((k) => [k, cellSpanAttrs[k]])
                            .filter(([_k, v]) => !!v)
                            .map(([k, v]) => `${String(k)}="${String(v)}"`)
                            .join(' ');
                        cellSpanAttrStr && (cellSpanAttrStr = ` ${cellSpanAttrStr}`);
                        // 1: COLSPAN/ROWSPAN: Add dummy cells for any active colspan/rowspan
                        if (cell._hmerge || cell._vmerge) {
                            strXml += `<a:tc${cellSpanAttrStr}><a:tcPr/></a:tc>`;
                            return;
                        }
                        // 2: OPTIONS: Build/set cell options
                        const cellOpts = cell.options || {};
                        cell.options = cellOpts;
                        // B: Inherit some options from table when cell options dont exist
                        // @see: http://officeopenxml.com/drwTableCellProperties-alignment.php
                        [
                            'align',
                            'bold',
                            'border',
                            'color',
                            'fill',
                            'fontFace',
                            'fontSize',
                            'margin',
                            'textDirection',
                            'underline',
                            'valign',
                        ].forEach((name) => {
                            if (objTabOpts[name] && !cellOpts[name] && cellOpts[name] !== 0) {
                                cellOpts[name] = objTabOpts[name];
                            }
                        });
                        const cellValign = cellOpts.valign
                            ? ` anchor="${cellOpts.valign.replace(/^c$/i, 'ctr').replace(/^m$/i, 'ctr').replace('center', 'ctr').replace('middle', 'ctr').replace('top', 't').replace('btm', 'b').replace('bottom', 'b')}"`
                            : '';
                        const cellTextDir = cellOpts.textDirection && cellOpts.textDirection !== 'horz'
                            ? ` vert="${cellOpts.textDirection}"`
                            : '';
                        let fillColor = cell._optImp?.fill?.color
                            ? cell._optImp.fill.color
                            : cell._optImp?.fill && typeof cell._optImp.fill === 'string'
                                ? cell._optImp.fill
                                : '';
                        fillColor = fillColor || cellOpts.fill ? cellOpts.fill : '';
                        const cellFill = fillColor ? genXmlColorSelection(fillColor) : '';
                        let cellMargin = cellOpts.margin === 0 || cellOpts.margin ? cellOpts.margin : DEF_CELL_MARGIN_IN;
                        if (!Array.isArray(cellMargin) && typeof cellMargin === 'number') {
                            cellMargin = [cellMargin, cellMargin, cellMargin, cellMargin];
                        }
                        /** FUTURE: DEPRECATED:
                         * - Backwards-Compat: Oops! Discovered we were still using points for cell margin before v3.8.0 (UGH!)
                         * - We cant introduce a breaking change before v4.0, so...
                         */
                        let cellMarginXml = '';
                        if (cellMargin[0] >= 1) {
                            cellMarginXml = ` marL="${valToPts(cellMargin[3])}" marR="${valToPts(cellMargin[1])}" marT="${valToPts(cellMargin[0])}" marB="${valToPts(cellMargin[2])}"`;
                        }
                        else {
                            cellMarginXml = ` marL="${inch2Emu(cellMargin[3])}" marR="${inch2Emu(cellMargin[1])}" marT="${inch2Emu(cellMargin[0])}" marB="${inch2Emu(cellMargin[2])}"`;
                        }
                        // FUTURE: Cell NOWRAP property (textwrap: add to a:tcPr (horzOverflow="overflow" or whatever options exist)
                        // 4: Set CELL content and properties ==================================
                        strXml += `<a:tc${cellSpanAttrStr}>${genXmlTextBody(cell)}<a:tcPr${cellMarginXml}${cellValign}${cellTextDir}>`;
                        // strXml += `<a:tc${cellColspan}${cellRowspan}>${genXmlTextBody(cell)}<a:tcPr${cellMarginXml}${cellValign}${cellTextDir}>`
                        // FIXME: 20200525: ^^^
                        // <a:tcPr marL="38100" marR="38100" marT="38100" marB="38100" vert="vert270">
                        // 5: Borders: Add any borders
                        if (cellOpts.border && Array.isArray(cellOpts.border)) {
                            // NOTE: *** IMPORTANT! *** LRTB order matters! (Reorder a line below to watch the borders go wonky in MS-PPT-2013!!)
                            [
                                { idx: 3, name: 'lnL' },
                                { idx: 1, name: 'lnR' },
                                { idx: 0, name: 'lnT' },
                                { idx: 2, name: 'lnB' },
                            ].forEach((obj) => {
                                if (cellOpts.border[obj.idx].type !== 'none') {
                                    strXml += `<a:${obj.name} w="${valToPts(cellOpts.border[obj.idx].pt)}" cap="flat" cmpd="sng" algn="ctr">`;
                                    strXml += `<a:solidFill>${createColorElement(cellOpts.border[obj.idx].color)}</a:solidFill>`;
                                    strXml += `<a:prstDash val="${cellOpts.border[obj.idx].type === 'dash' ? 'sysDash' : 'solid'}"/><a:round/><a:headEnd type="none" w="med" len="med"/><a:tailEnd type="none" w="med" len="med"/>`;
                                    strXml += `</a:${obj.name}>`;
                                }
                                else {
                                    strXml += `<a:${obj.name} w="0" cap="flat" cmpd="sng" algn="ctr"><a:noFill/></a:${obj.name}>`;
                                }
                            });
                        }
                        // 6: Close cell Properties & Cell
                        strXml += cellFill;
                        strXml += '  </a:tcPr>';
                        strXml += ' </a:tc>';
                    });
                    // D: Complete row
                    strXml += '</a:tr>';
                });
                // STEP 5: Complete table
                strXml += '      </a:tbl>';
                strXml += '    </a:graphicData>';
                strXml += '  </a:graphic>';
                strXml += '</p:graphicFrame>';
                // STEP 6: Set table XML
                strSlideXml += strXml;
                // LAST: Increment counter
                intTableNum++;
                break;
            case SLIDE_OBJECT_TYPES.text:
            case SLIDE_OBJECT_TYPES.placeholder:
                // Lines can have zero cy, but text should not
                if (!slideItemObj.options.line && cy === 0)
                    cy = EMU * 0.3;
                // Margin/Padding/Inset for textboxes
                if (!slideItemObj.options._bodyProp)
                    slideItemObj.options._bodyProp = {};
                if (slideItemObj.options.margin && Array.isArray(slideItemObj.options.margin)) {
                    slideItemObj.options._bodyProp.lIns = valToPts(slideItemObj.options.margin[0] || 0);
                    slideItemObj.options._bodyProp.rIns = valToPts(slideItemObj.options.margin[1] || 0);
                    slideItemObj.options._bodyProp.bIns = valToPts(slideItemObj.options.margin[2] || 0);
                    slideItemObj.options._bodyProp.tIns = valToPts(slideItemObj.options.margin[3] || 0);
                }
                else if (typeof slideItemObj.options.margin === 'number') {
                    slideItemObj.options._bodyProp.lIns = valToPts(slideItemObj.options.margin);
                    slideItemObj.options._bodyProp.rIns = valToPts(slideItemObj.options.margin);
                    slideItemObj.options._bodyProp.bIns = valToPts(slideItemObj.options.margin);
                    slideItemObj.options._bodyProp.tIns = valToPts(slideItemObj.options.margin);
                }
                // A: Start SHAPE =======================================================
                strSlideXml += '<p:sp>';
                // B: The addition of the "txBox" attribute is the sole determiner of if an object is a shape or textbox
                // NOTE: `<p:cNvPr id>` must be numeric (ECMA-376 `ST_DrawingElementId`) - a non-numeric value makes
                //       PowerPoint refuse to open the file. A custom id is therefore carried in the `title` attribute.
                const shapeId = String(idx + 2);
                const shapeTitle = slideItemObj.options.id
                    ? ` title="${encodeXmlEntities(slideItemObj.options.id)}"`
                    : '';
                strSlideXml += `<p:nvSpPr><p:cNvPr id="${shapeId}"${shapeTitle} name="${slideItemObj.options.objectName}">`;
                // <Hyperlink>
                if (slideItemObj.options.hyperlink?.url) {
                    strSlideXml += `<a:hlinkClick r:id="rId${slideItemObj.options.hyperlink._rId}" tooltip="${slideItemObj.options.hyperlink.tooltip ? encodeXmlEntities(slideItemObj.options.hyperlink.tooltip) : ''}"/>`;
                }
                if (slideItemObj.options.hyperlink?.slide) {
                    strSlideXml += `<a:hlinkClick r:id="rId${slideItemObj.options.hyperlink._rId}" tooltip="${slideItemObj.options.hyperlink.tooltip ? encodeXmlEntities(slideItemObj.options.hyperlink.tooltip) : ''}" action="ppaction://hlinksldjump"/>`;
                }
                // </Hyperlink>
                strSlideXml += '</p:cNvPr>';
                strSlideXml += `<p:cNvSpPr${slideItemObj.options?.isTextBox ? ' txBox="1"/>' : '/>'}`;
                strSlideXml += `<p:nvPr>${slideItemObj._type === 'placeholder' ? genXmlPlaceholder(slideItemObj) : genXmlPlaceholder(placeholderObj)}</p:nvPr>`;
                strSlideXml += '</p:nvSpPr><p:spPr>';
                strSlideXml += `<a:xfrm${locationAttr}>`;
                strSlideXml += `<a:off x="${x}" y="${y}"/>`;
                strSlideXml += `<a:ext cx="${cx}" cy="${cy}"/></a:xfrm>`;
                if (slideItemObj.shape === 'custGeom') {
                    strSlideXml += '<a:custGeom><a:avLst />';
                    strSlideXml += '<a:gdLst>';
                    strSlideXml += '</a:gdLst>';
                    strSlideXml += '<a:ahLst />';
                    strSlideXml += '<a:cxnLst>';
                    strSlideXml += '</a:cxnLst>';
                    strSlideXml += '<a:rect l="l" t="t" r="r" b="b" />';
                    strSlideXml += '<a:pathLst>';
                    strSlideXml += `<a:path w="${cx}" h="${cy}">`;
                    slideItemObj.options.points?.forEach((point, i) => {
                        if ('curve' in point) {
                            switch (point.curve.type) {
                                case 'arc':
                                    strSlideXml += `<a:arcTo hR="${getSmartParseNumber(point.curve.hR, 'Y', slide._presLayout)}" wR="${getSmartParseNumber(point.curve.wR, 'X', slide._presLayout)}" stAng="${convertRotationDegrees(point.curve.stAng)}" swAng="${convertRotationDegrees(point.curve.swAng)}" />`;
                                    break;
                                case 'cubic':
                                    strSlideXml += `<a:cubicBezTo>
									<a:pt x="${getSmartParseNumber(point.curve.x1, 'X', slide._presLayout)}" y="${getSmartParseNumber(point.curve.y1, 'Y', slide._presLayout)}" />
									<a:pt x="${getSmartParseNumber(point.curve.x2, 'X', slide._presLayout)}" y="${getSmartParseNumber(point.curve.y2, 'Y', slide._presLayout)}" />
									<a:pt x="${getSmartParseNumber(point.x, 'X', slide._presLayout)}" y="${getSmartParseNumber(point.y, 'Y', slide._presLayout)}" />
									</a:cubicBezTo>`;
                                    break;
                                case 'quadratic':
                                    strSlideXml += `<a:quadBezTo>
									<a:pt x="${getSmartParseNumber(point.curve.x1, 'X', slide._presLayout)}" y="${getSmartParseNumber(point.curve.y1, 'Y', slide._presLayout)}" />
									<a:pt x="${getSmartParseNumber(point.x, 'X', slide._presLayout)}" y="${getSmartParseNumber(point.y, 'Y', slide._presLayout)}" />
									</a:quadBezTo>`;
                                    break;
                            }
                        }
                        else if ('close' in point) {
                            strSlideXml += '<a:close />';
                        }
                        else if (point.moveTo || i === 0) {
                            strSlideXml += `<a:moveTo><a:pt x="${getSmartParseNumber(point.x, 'X', slide._presLayout)}" y="${getSmartParseNumber(point.y, 'Y', slide._presLayout)}" /></a:moveTo>`;
                        }
                        else {
                            strSlideXml += `<a:lnTo><a:pt x="${getSmartParseNumber(point.x, 'X', slide._presLayout)}" y="${getSmartParseNumber(point.y, 'Y', slide._presLayout)}" /></a:lnTo>`;
                        }
                    });
                    strSlideXml += '</a:path>';
                    strSlideXml += '</a:pathLst>';
                    strSlideXml += '</a:custGeom>';
                }
                else {
                    strSlideXml += `<a:prstGeom prst="${slideItemObj.shape}"><a:avLst>`;
                    if (slideItemObj.options.rectRadius) {
                        strSlideXml += `<a:gd name="adj" fmla="val ${Math.round((slideItemObj.options.rectRadius * EMU * 100000) / Math.min(cx, cy))}"/>`;
                    }
                    else if (slideItemObj.options.angleRange) {
                        for (let i = 0; i < 2; i++) {
                            const angle = slideItemObj.options.angleRange[i];
                            strSlideXml += `<a:gd name="adj${i + 1}" fmla="val ${convertRotationDegrees(angle)}" />`;
                        }
                        if (slideItemObj.options.arcThicknessRatio) {
                            strSlideXml += `<a:gd name="adj3" fmla="val ${Math.round(slideItemObj.options.arcThicknessRatio * 50000)}" />`;
                        }
                    }
                    strSlideXml += '</a:avLst></a:prstGeom>';
                }
                // shape 简单渐变
                if (slideItemObj.options.gradient) {
                    strSlideXml += '<a:gradFill flip="none" rotWithShape="1">';
                    strSlideXml += '<a:gsLst>';
                    for (let i = 0; i < slideItemObj.options.gradient.colors.length; i++) {
                        strSlideXml += `<a:gs pos="${slideItemObj.options.gradient.colors[i].pos * 1000}">`;
                        strSlideXml += `<a:srgbClr val="${slideItemObj.options.gradient.colors[i].color.replace('#', '').toUpperCase()}">`;
                        strSlideXml += `<a:alpha val="${(100 - slideItemObj.options.gradient.colors[i].alpha) * 1000}"/>`;
                        strSlideXml += '</a:srgbClr>';
                        strSlideXml += '</a:gs>';
                    }
                    strSlideXml += '</a:gsLst>';
                    if (slideItemObj.options.gradient.type === 'linear') {
                        strSlideXml += `<a:lin ang="${slideItemObj.options.gradient.rotate * 60000}" scaled="1"/><a:tileRect/>`;
                    }
                    else {
                        strSlideXml +=
                            '<a:path path="circle"><a:fillToRect l="50000" t="50000" r="50000" b="50000" /></a:path><a:tileRect />';
                    }
                    strSlideXml += '</a:gradFill>';
                }
                else {
                    // fill
                    strSlideXml += slideItemObj.options.fill
                        ? genXmlColorSelection(slideItemObj.options.fill)
                        : '<a:noFill/>';
                }
                // shape Type: LINE: line color
                if (slideItemObj.options.line) {
                    strSlideXml += slideItemObj.options.line.width
                        ? `<a:ln w="${valToPts(slideItemObj.options.line.width)}">`
                        : '<a:ln>';
                    if (slideItemObj.options.line.color) {
                        strSlideXml += genXmlColorSelection(slideItemObj.options.line);
                    }
                    if (slideItemObj.options.line.dashType) {
                        strSlideXml += `<a:prstDash val="${slideItemObj.options.line.dashType}"/>`;
                    }
                    if (slideItemObj.options.line.beginArrowType) {
                        strSlideXml += `<a:headEnd type="${slideItemObj.options.line.beginArrowType}"/>`;
                    }
                    if (slideItemObj.options.line.endArrowType) {
                        strSlideXml += `<a:tailEnd type="${slideItemObj.options.line.endArrowType}"/>`;
                    }
                    // FUTURE: `endArrowSize` < a: headEnd type = "arrow" w = "lg" len = "lg" /> 'sm' | 'med' | 'lg'(values are 1 - 9, making a 3x3 grid of w / len possibilities)
                    strSlideXml += '</a:ln>';
                }
                // EFFECTS > SHADOW: REF: @see http://officeopenxml.com/drwSp-effects.php
                if (slideItemObj.options.shadow && slideItemObj.options.shadow.type !== 'none') {
                    slideItemObj.options.shadow.type = slideItemObj.options.shadow.type || 'outer';
                    slideItemObj.options.shadow.blur = valToPts(slideItemObj.options.shadow.blur || 8);
                    slideItemObj.options.shadow.offset = valToPts(slideItemObj.options.shadow.offset || 4);
                    slideItemObj.options.shadow.angle = Math.round((slideItemObj.options.shadow.angle || 270) * 60000);
                    slideItemObj.options.shadow.opacity = Math.round((slideItemObj.options.shadow.opacity || 0.75) * 100000);
                    slideItemObj.options.shadow.color =
                        slideItemObj.options.shadow.color || DEF_TEXT_SHADOW.color;
                    strSlideXml += '<a:effectLst>';
                    strSlideXml += ` <a:${slideItemObj.options.shadow.type}Shdw ${slideItemObj.options.shadow.type === 'outer' ? 'sx="100000" sy="100000" kx="0" ky="0" algn="bl" rotWithShape="0"' : ''} blurRad="${slideItemObj.options.shadow.blur}" dist="${slideItemObj.options.shadow.offset}" dir="${slideItemObj.options.shadow.angle}">`;
                    strSlideXml += ` <a:srgbClr val="${slideItemObj.options.shadow.color}">`;
                    strSlideXml += ` <a:alpha val="${slideItemObj.options.shadow.opacity}"/></a:srgbClr>`;
                    strSlideXml += ' </a:outerShdw>';
                    strSlideXml += '</a:effectLst>';
                }
                /* TODO: FUTURE: Text wrapping (copied from MS-PPTX export)
                            // Commented out b/c i'm not even sure this works - current code produces text that wraps in shapes and textboxes, so...
                            if ( slideItemObj.options.textWrap ) {
                                strSlideXml += '<a:extLst>'
                                            + '<a:ext uri="{C572A759-6A51-4108-AA02-DFA0A04FC94B}">'
                                            + '<ma14:wrappingTextBoxFlag xmlns:ma14="http://schemas.microsoft.com/office/mac/drawingml/2011/main" val="1"/>'
                                            + '</a:ext>'
                                            + '</a:extLst>';
                            }
                        */
                // B: Close shape Properties
                strSlideXml += '</p:spPr>';
                // C: Add formatted text (text body "bodyPr")
                strSlideXml += genXmlTextBody(slideItemObj);
                // LAST: Close SHAPE =======================================================
                strSlideXml += '</p:sp>';
                break;
            case SLIDE_OBJECT_TYPES.image:
                strSlideXml += '<p:pic>';
                strSlideXml += '  <p:nvPicPr>';
                const imageId = String(idx + 2);
                const imageTitle = slideItemObj.options.id
                    ? ` title="${encodeXmlEntities(slideItemObj.options.id)}"`
                    : '';
                strSlideXml += `<p:cNvPr id="${imageId}"${imageTitle} name="${slideItemObj.options.objectName}" descr="${encodeXmlEntities(slideItemObj.options.altText || slideItemObj.image)}">`;
                if (slideItemObj.hyperlink?.url) {
                    strSlideXml += `<a:hlinkClick r:id="rId${slideItemObj.hyperlink._rId}" tooltip="${slideItemObj.hyperlink.tooltip ? encodeXmlEntities(slideItemObj.hyperlink.tooltip) : ''}"/>`;
                }
                if (slideItemObj.hyperlink?.slide) {
                    strSlideXml += `<a:hlinkClick r:id="rId${slideItemObj.hyperlink._rId}" tooltip="${slideItemObj.hyperlink.tooltip ? encodeXmlEntities(slideItemObj.hyperlink.tooltip) : ''}" action="ppaction://hlinksldjump"/>`;
                }
                strSlideXml += '    </p:cNvPr>';
                strSlideXml += '    <p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr>';
                strSlideXml += `    <p:nvPr>${genXmlPlaceholder(placeholderObj)}</p:nvPr>`;
                strSlideXml += '  </p:nvPicPr>';
                strSlideXml += '<p:blipFill>';
                // NOTE: This works for both cases: either `path` or `data` contains the SVG
                if ((slide._relsMedia || []).filter((rel) => rel.rId === slideItemObj.imageRid)[0] &&
                    (slide._relsMedia || []).filter((rel) => rel.rId === slideItemObj.imageRid)[0].extn ===
                        'svg') {
                    strSlideXml += `<a:blip r:embed="rId${slideItemObj.imageRid - 1}">`;
                    strSlideXml += slideItemObj.options.transparency
                        ? ` <a:alphaModFix amt="${Math.round((100 - slideItemObj.options.transparency) * 1000)}"/>`
                        : '';
                    strSlideXml += ' <a:extLst>';
                    strSlideXml += '  <a:ext uri="{96DAC541-7B7A-43D3-8B79-37D633B846F1}">';
                    strSlideXml += `   <asvg:svgBlip xmlns:asvg="http://schemas.microsoft.com/office/drawing/2016/SVG/main" r:embed="rId${slideItemObj.imageRid}"/>`;
                    strSlideXml += '  </a:ext>';
                    strSlideXml += ' </a:extLst>';
                    strSlideXml += '</a:blip>';
                }
                else {
                    strSlideXml += `<a:blip r:embed="rId${slideItemObj.imageRid}">`;
                    strSlideXml += slideItemObj.options.transparency
                        ? `<a:alphaModFix amt="${Math.round((100 - slideItemObj.options.transparency) * 1000)}"/>`
                        : '';
                    strSlideXml += '</a:blip>';
                }
                if (sizing?.type) {
                    const boxW = sizing.w ? getSmartParseNumber(sizing.w, 'X', slide._presLayout) : cx;
                    const boxH = sizing.h ? getSmartParseNumber(sizing.h, 'Y', slide._presLayout) : cy;
                    const boxX = getSmartParseNumber(sizing.x || 0, 'X', slide._presLayout);
                    const boxY = getSmartParseNumber(sizing.y || 0, 'Y', slide._presLayout);
                    strSlideXml += ImageSizingXml[sizing.type]({ w: imgWidth, h: imgHeight }, { w: boxW, h: boxH, x: boxX, y: boxY });
                    imgWidth = boxW;
                    imgHeight = boxH;
                }
                else {
                    strSlideXml += '  <a:stretch><a:fillRect/></a:stretch>';
                }
                strSlideXml += '</p:blipFill>';
                strSlideXml += '<p:spPr>';
                strSlideXml += ` <a:xfrm${locationAttr}>`;
                strSlideXml += `  <a:off x="${x}" y="${y}"/>`;
                strSlideXml += `  <a:ext cx="${imgWidth}" cy="${imgHeight}"/>`;
                strSlideXml += ' </a:xfrm>';
                if (slideItemObj.options.radius) {
                    // 圆角
                    strSlideXml +=
                        ' <a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 8594"/></a:avLst></a:prstGeom>';
                }
                else {
                    strSlideXml += ` <a:prstGeom prst="${rounding ? 'ellipse' : 'rect'}"><a:avLst/></a:prstGeom>`;
                }
                if (slideItemObj.options.outline) {
                    strSlideXml += `<a:ln w="${slideItemObj.options.outline.size}" cmpd="sng"><a:solidFill>`;
                    if (slideItemObj.options.outline.color) {
                        strSlideXml += `<a:srgbClr val="${slideItemObj.options.outline.color.toString().replace('#', '')}"/>`;
                    }
                    strSlideXml += '</a:solidFill>';
                    if (slideItemObj.options.outline.style === 'dashed') {
                        strSlideXml += '<a:prstDash val="sysDot"/>';
                    }
                    strSlideXml += '</a:ln>';
                }
                // EFFECTS > SHADOW: REF: @see http://officeopenxml.com/drwSp-effects.php
                if (slideItemObj.options.shadow && slideItemObj.options.shadow.type !== 'none') {
                    slideItemObj.options.shadow.type = slideItemObj.options.shadow.type || 'outer';
                    slideItemObj.options.shadow.blur = valToPts(slideItemObj.options.shadow.blur || 8);
                    slideItemObj.options.shadow.offset = valToPts(slideItemObj.options.shadow.offset || 4);
                    slideItemObj.options.shadow.angle = Math.round((slideItemObj.options.shadow.angle || 270) * 60000);
                    slideItemObj.options.shadow.opacity = Math.round((slideItemObj.options.shadow.opacity || 0.75) * 100000);
                    slideItemObj.options.shadow.color =
                        slideItemObj.options.shadow.color || DEF_TEXT_SHADOW.color;
                    strSlideXml += '<a:effectLst>';
                    strSlideXml += `<a:${slideItemObj.options.shadow.type}Shdw ${slideItemObj.options.shadow.type === 'outer' ? 'sx="100000" sy="100000" kx="0" ky="0" algn="bl" rotWithShape="0"' : ''} blurRad="${slideItemObj.options.shadow.blur}" dist="${slideItemObj.options.shadow.offset}" dir="${slideItemObj.options.shadow.angle}">`;
                    strSlideXml += `<a:srgbClr val="${slideItemObj.options.shadow.color}">`;
                    strSlideXml += `<a:alpha val="${slideItemObj.options.shadow.opacity}"/></a:srgbClr>`;
                    strSlideXml += `</a:${slideItemObj.options.shadow.type}Shdw>`;
                    strSlideXml += '</a:effectLst>';
                }
                strSlideXml += '</p:spPr>';
                strSlideXml += '</p:pic>';
                break;
            case SLIDE_OBJECT_TYPES.media:
                if (slideItemObj.mtype === 'online') {
                    strSlideXml += '<p:pic>';
                    strSlideXml += ' <p:nvPicPr>';
                    // IMPORTANT: <p:cNvPr id="" value is critical - if its not the same number as preview image `rId`, PowerPoint throws error!
                    strSlideXml += `<p:cNvPr id="${slideItemObj.mediaRid + 2}" name="${slideItemObj.options.objectName}"/>`;
                    strSlideXml += ' <p:cNvPicPr/>';
                    strSlideXml += ' <p:nvPr>';
                    strSlideXml += `  <a:videoFile r:link="rId${slideItemObj.mediaRid}"/>`;
                    strSlideXml += ' </p:nvPr>';
                    strSlideXml += ' </p:nvPicPr>';
                    // NOTE: `blip` is diferent than videos; also there's no preview "p:extLst" above but exists in videos
                    strSlideXml += ` <p:blipFill><a:blip r:embed="rId${slideItemObj.mediaRid + 1}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>`; // NOTE: Preview image is required!
                    strSlideXml += ' <p:spPr>';
                    strSlideXml += `  <a:xfrm${locationAttr}><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>`;
                    strSlideXml += '  <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>';
                    strSlideXml += ' </p:spPr>';
                    strSlideXml += '</p:pic>';
                }
                else {
                    strSlideXml += '<p:pic>';
                    strSlideXml += ' <p:nvPicPr>';
                    // IMPORTANT: <p:cNvPr id="" value is critical - if not the same number as preiew image rId, PowerPoint throws error!
                    strSlideXml += `<p:cNvPr id="${slideItemObj.mediaRid + 2}" name="${slideItemObj.options.objectName}"><a:hlinkClick r:id="" action="ppaction://media"/></p:cNvPr>`;
                    strSlideXml += ' <p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr>';
                    strSlideXml += ' <p:nvPr>';
                    strSlideXml += `  <a:videoFile r:link="rId${slideItemObj.mediaRid}"/>`;
                    strSlideXml += '  <p:extLst>';
                    strSlideXml += '   <p:ext uri="{DAA4B4D4-6D71-4841-9C94-3DE7FCFB9230}">';
                    strSlideXml += `    <p14:media xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" r:embed="rId${slideItemObj.mediaRid + 1}"/>`;
                    strSlideXml += '   </p:ext>';
                    strSlideXml += '  </p:extLst>';
                    strSlideXml += ' </p:nvPr>';
                    strSlideXml += ' </p:nvPicPr>';
                    strSlideXml += ` <p:blipFill><a:blip r:embed="rId${slideItemObj.mediaRid + 2}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>`; // NOTE: Preview image is required!
                    strSlideXml += ' <p:spPr>';
                    strSlideXml += `  <a:xfrm${locationAttr}><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>`;
                    strSlideXml += '  <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>';
                    strSlideXml += ' </p:spPr>';
                    strSlideXml += '</p:pic>';
                }
                break;
            case SLIDE_OBJECT_TYPES.chart:
                strSlideXml += '<p:graphicFrame>';
                strSlideXml += ' <p:nvGraphicFramePr>';
                const chartId = String(idx + 2);
                const chartTitle = slideItemObj.options.id
                    ? ` title="${encodeXmlEntities(slideItemObj.options.id)}"`
                    : '';
                strSlideXml += `   <p:cNvPr id="${chartId}"${chartTitle} name="${slideItemObj.options.objectName}" descr="${encodeXmlEntities(slideItemObj.options.altText || '')}"/>`;
                strSlideXml += '   <p:cNvGraphicFramePr/>';
                strSlideXml += `   <p:nvPr>${genXmlPlaceholder(placeholderObj)}</p:nvPr>`;
                strSlideXml += ' </p:nvGraphicFramePr>';
                strSlideXml += ` <p:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></p:xfrm>`;
                strSlideXml +=
                    ' <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">';
                strSlideXml +=
                    '  <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart">';
                strSlideXml += `   <c:chart r:id="rId${slideItemObj.chartRid}" xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"/>`;
                strSlideXml += '  </a:graphicData>';
                strSlideXml += ' </a:graphic>';
                strSlideXml += '</p:graphicFrame>';
                break;
            default:
                strSlideXml += '';
                break;
        }
    });
    // STEP 4: Add slide numbers (if any) last
    if (slide._slideNumberProps) {
        // Set some defaults (done here b/c SlideNumber canbe added to masters or slides and has numerous entry points)
        if (!slide._slideNumberProps.align)
            slide._slideNumberProps.align = 'left';
        strSlideXml += '<p:sp>';
        strSlideXml += ' <p:nvSpPr>';
        strSlideXml +=
            '  <p:cNvPr id="25" name="Slide Number Placeholder 0"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr>';
        strSlideXml += '  <p:nvPr><p:ph type="sldNum" sz="quarter" idx="4294967295"/></p:nvPr>';
        strSlideXml += ' </p:nvSpPr>';
        strSlideXml += ' <p:spPr>';
        strSlideXml +=
            '<a:xfrm>' +
                `<a:off x="${getSmartParseNumber(slide._slideNumberProps.x, 'X', slide._presLayout)}" y="${getSmartParseNumber(slide._slideNumberProps.y, 'Y', slide._presLayout)}"/>` +
                `<a:ext cx="${slide._slideNumberProps.w ? getSmartParseNumber(slide._slideNumberProps.w, 'X', slide._presLayout) : '800000'}" cy="${slide._slideNumberProps.h ? getSmartParseNumber(slide._slideNumberProps.h, 'Y', slide._presLayout) : '300000'}"/>` +
                '</a:xfrm>' +
                ' <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>' +
                ' <a:extLst><a:ext uri="{C572A759-6A51-4108-AA02-DFA0A04FC94B}"><ma14:wrappingTextBoxFlag val="0" xmlns:ma14="http://schemas.microsoft.com/office/mac/drawingml/2011/main"/></a:ext></a:extLst>' +
                '</p:spPr>';
        strSlideXml += '<p:txBody>';
        strSlideXml += '<a:bodyPr';
        if (slide._slideNumberProps.margin && Array.isArray(slide._slideNumberProps.margin)) {
            strSlideXml += ` lIns="${valToPts(slide._slideNumberProps.margin[3] || 0)}"`;
            strSlideXml += ` tIns="${valToPts(slide._slideNumberProps.margin[0] || 0)}"`;
            strSlideXml += ` rIns="${valToPts(slide._slideNumberProps.margin[1] || 0)}"`;
            strSlideXml += ` bIns="${valToPts(slide._slideNumberProps.margin[2] || 0)}"`;
        }
        else if (typeof slide._slideNumberProps.margin === 'number') {
            strSlideXml += ` lIns="${valToPts(slide._slideNumberProps.margin || 0)}"`;
            strSlideXml += ` tIns="${valToPts(slide._slideNumberProps.margin || 0)}"`;
            strSlideXml += ` rIns="${valToPts(slide._slideNumberProps.margin || 0)}"`;
            strSlideXml += ` bIns="${valToPts(slide._slideNumberProps.margin || 0)}"`;
        }
        if (slide._slideNumberProps.valign) {
            strSlideXml += ` anchor="${slide._slideNumberProps.valign.replace('top', 't').replace('middle', 'ctr').replace('bottom', 'b')}"`;
        }
        strSlideXml += '/>';
        strSlideXml += '  <a:lstStyle><a:lvl1pPr>';
        if (slide._slideNumberProps.fontFace ||
            slide._slideNumberProps.fontFaceEn ||
            slide._slideNumberProps.fontSize ||
            slide._slideNumberProps.color) {
            strSlideXml += `<a:defRPr sz="${Math.round((slide._slideNumberProps.fontSize || 12) * 100)}">`;
            if (slide._slideNumberProps.color) {
                strSlideXml += genXmlColorSelection(slide._slideNumberProps.color);
            }
            if (slide._slideNumberProps.fontFaceEn || slide._slideNumberProps.fontFace) {
                const latinFace = slide._slideNumberProps.fontFaceEn || slide._slideNumberProps.fontFace;
                strSlideXml += `<a:latin typeface="${latinFace}"/>`;
                if (slide._slideNumberProps.fontFace) {
                    strSlideXml += `<a:ea typeface="${slide._slideNumberProps.fontFace}"/><a:cs typeface="${slide._slideNumberProps.fontFace}"/>`;
                }
            }
            strSlideXml += '</a:defRPr>';
        }
        strSlideXml += '</a:lvl1pPr></a:lstStyle>';
        strSlideXml += '<a:p>';
        if (slide._slideNumberProps.align.startsWith('l'))
            strSlideXml += '<a:pPr algn="l"/>';
        else if (slide._slideNumberProps.align.startsWith('c'))
            strSlideXml += '<a:pPr algn="ctr"/>';
        else if (slide._slideNumberProps.align.startsWith('r'))
            strSlideXml += '<a:pPr algn="r"/>';
        else
            strSlideXml += '<a:pPr algn="l"/>';
        strSlideXml += `<a:fld id="${SLDNUMFLDID}" type="slidenum"><a:rPr b="${slide._slideNumberProps.bold ? 1 : 0}" lang="zh-CN" altLang="en-US"/>`;
        strSlideXml += `<a:t>${slide._slideNum}</a:t></a:fld><a:endParaRPr lang="zh-CN" altLang="en-US"/></a:p>`;
        strSlideXml += '</p:txBody></p:sp>';
    }
    // STEP 5: Close spTree and finalize slide XML
    strSlideXml += '</p:spTree>';
    strSlideXml += '</p:cSld>';
    // LAST: Return
    return strSlideXml;
}
/**
 * Transforms slide relations to XML string.
 * Extra relations that are not dynamic can be passed using the 2nd arg (e.g. theme relation in master file).
 * These relations use rId series that starts with 1-increased maximum of rIds used for dynamic relations.
 * @param {PresSlide | SlideLayout} slide - slide object whose relations are being transformed
 * @param {{ target: string; type: string }[]} defaultRels - array of default relations
 * @return {string} XML
 */
function slideObjectRelationsToXml(slide, defaultRels) {
    let lastRid = 0; // stores maximum rId used for dynamic relations
    let strXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`;
    // STEP 1: Add all rels for this Slide
    slide._rels.forEach((rel) => {
        lastRid = Math.max(lastRid, rel.rId);
        if (rel.type.toLowerCase().includes('hyperlink')) {
            if (rel.data === 'slide') {
                strXml += `<Relationship Id="rId${rel.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slide${rel.Target}.xml"/>`;
            }
            else {
                strXml += `<Relationship Id="rId${rel.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${rel.Target}" TargetMode="External"/>`;
            }
        }
        else if (rel.type.toLowerCase().includes('notesSlide')) {
            strXml += `<Relationship Id="rId${rel.rId}" Target="${rel.Target}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide"/>`;
        }
    });
    (slide._relsChart || []).forEach((rel) => {
        lastRid = Math.max(lastRid, rel.rId);
        strXml += `<Relationship Id="rId${rel.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="${rel.Target}"/>`;
    });
    (slide._relsMedia || []).forEach((rel) => {
        const relRid = rel.rId.toString();
        lastRid = Math.max(lastRid, rel.rId);
        if (rel.type.toLowerCase().includes('image')) {
            strXml += `<Relationship Id="rId${relRid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${rel.Target}"/>`;
        }
        else if (rel.type.toLowerCase().includes('audio')) {
            // As media has *TWO* rel entries per item, check for first one, if found add second rel with alt style
            if (strXml.includes(` Target="${rel.Target}"`)) {
                strXml += `<Relationship Id="rId${relRid}" Type="http://schemas.microsoft.com/office/2007/relationships/media" Target="${rel.Target}"/>`;
            }
            else {
                strXml += `<Relationship Id="rId${relRid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/audio" Target="${rel.Target}"/>`;
            }
        }
        else if (rel.type.toLowerCase().includes('video')) {
            // As media has *TWO* rel entries per item, check for first one, if found add second rel with alt style
            if (strXml.includes(` Target="${rel.Target}"`)) {
                strXml += `<Relationship Id="rId${relRid}" Type="http://schemas.microsoft.com/office/2007/relationships/media" Target="${rel.Target}"/>`;
            }
            else {
                strXml += `<Relationship Id="rId${relRid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/video" Target="${rel.Target}"/>`;
            }
        }
        else if (rel.type.toLowerCase().includes('online')) {
            // As media has *TWO* rel entries per item, check for first one, if found add second rel with alt style
            if (strXml.includes(` Target="${rel.Target}"`)) {
                strXml += `<Relationship Id="rId${relRid}" Type="http://schemas.microsoft.com/office/2007/relationships/image" Target="${rel.Target}"/>`;
            }
            else {
                strXml += `<Relationship Id="rId${relRid}" Target="${rel.Target}" TargetMode="External" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/video"/>`;
            }
        }
    });
    // STEP 2: Add default rels
    defaultRels.forEach((rel, idx) => {
        strXml += `<Relationship Id="rId${lastRid + idx + 1}" Type="${rel.type}" Target="${rel.target}"/>`;
    });
    strXml += '</Relationships>';
    return strXml;
}
/**
 * Generate XML Paragraph Properties
 * @param {ISlideObject|TextProps} textObj - text object
 * @param {boolean} isDefault - array of default relations
 * @return {string} XML
 */
function genXmlParagraphProperties(textObj, isDefault) {
    let strXmlBullet = '';
    let strXmlLnSpc = '';
    let strXmlParaSpc = '';
    let strXmlTabStops = '';
    const tag = isDefault ? 'a:lvl1pPr' : 'a:pPr';
    let bulletMarL = valToPts(DEF_BULLET_MARGIN);
    let paragraphPropXml = `<${tag}${textObj.options.rtlMode ? ' rtl="1" ' : ''}`;
    // A: Build paragraphProperties
    {
        // OPTION: align
        if (textObj.options.align) {
            switch (textObj.options.align) {
                case 'left':
                    paragraphPropXml += ' algn="l"';
                    break;
                case 'right':
                    paragraphPropXml += ' algn="r"';
                    break;
                case 'center':
                    paragraphPropXml += ' algn="ctr"';
                    break;
                case 'justify':
                    paragraphPropXml += ' algn="just"';
                    break;
                default:
                    paragraphPropXml += '';
                    break;
            }
        }
        if (textObj.options.lineSpacing) {
            strXmlLnSpc = `<a:lnSpc><a:spcPts val="${Math.round(textObj.options.lineSpacing * 100)}"/></a:lnSpc>`;
        }
        else if (textObj.options.lineSpacingMultiple) {
            strXmlLnSpc = `<a:lnSpc><a:spcPct val="${Math.round(textObj.options.lineSpacingMultiple * 100000)}"/></a:lnSpc>`;
        }
        // OPTION: indent
        if (textObj.options.indentLevel &&
            !isNaN(Number(textObj.options.indentLevel)) &&
            textObj.options.indentLevel > 0) {
            paragraphPropXml += ` lvl="${textObj.options.indentLevel}"`;
        }
        // OPTION: Paragraph Spacing: Before/After
        if (textObj.options.paraSpaceBefore &&
            !isNaN(Number(textObj.options.paraSpaceBefore)) &&
            textObj.options.paraSpaceBefore > 0) {
            strXmlParaSpc += `<a:spcBef><a:spcPts val="${Math.round(textObj.options.paraSpaceBefore * 100)}"/></a:spcBef>`;
        }
        if (textObj.options.paraSpaceAfter &&
            !isNaN(Number(textObj.options.paraSpaceAfter)) &&
            textObj.options.paraSpaceAfter > 0) {
            strXmlParaSpc += `<a:spcAft><a:spcPts val="${Math.round(textObj.options.paraSpaceAfter * 100)}"/></a:spcAft>`;
        }
        // OPTION: bullet
        // NOTE: OOXML uses the unicode character set for Bullets
        // EX: Unicode Character 'BULLET' (U+2022) ==> '<a:buChar char="&#x2022;"/>'
        if (typeof textObj.options.bullet === 'object') {
            if (textObj?.options?.bullet?.indent)
                bulletMarL = valToPts(textObj.options.bullet.indent);
            if (textObj.options.bullet.type) {
                if (textObj.options.bullet.type.toString().toLowerCase() === 'number') {
                    paragraphPropXml += ` marL="${textObj.options.indentLevel && textObj.options.indentLevel > 0
                        ? bulletMarL + bulletMarL * textObj.options.indentLevel
                        : bulletMarL}" indent="-${bulletMarL}"`;
                    strXmlBullet = `<a:buSzPct val="100000"/><a:buFont typeface="+mj-lt"/><a:buAutoNum type="${textObj.options.bullet.style || 'arabicPeriod'}" startAt="${textObj.options.bullet.numberStartAt || textObj.options.bullet.startAt || '1'}"/>`;
                }
            }
            else if (textObj.options.bullet.characterCode) {
                let bulletCode = `&#x${textObj.options.bullet.characterCode};`;
                // Check value for hex-ness (s/b 4 char hex)
                if (!/^[0-9A-Fa-f]{4}$/.test(textObj.options.bullet.characterCode)) {
                    console.warn('Warning: `bullet.characterCode should be a 4-digit unicode charatcer (ex: 22AB)`!');
                    bulletCode = BULLET_TYPES.DEFAULT;
                }
                paragraphPropXml += ` marL="${textObj.options.indentLevel && textObj.options.indentLevel > 0
                    ? bulletMarL + bulletMarL * textObj.options.indentLevel
                    : bulletMarL}" indent="-${bulletMarL}"`;
                strXmlBullet = `<a:buSzPct val="100000"/><a:buChar char="${bulletCode}"/>`;
            }
            else if (textObj.options.bullet.code) {
                // @deprecated `bullet.code` v3.3.0
                let bulletCode = `&#x${textObj.options.bullet.code};`;
                // Check value for hex-ness (s/b 4 char hex)
                if (!/^[0-9A-Fa-f]{4}$/.test(textObj.options.bullet.code)) {
                    console.warn('Warning: `bullet.code should be a 4-digit hex code (ex: 22AB)`!');
                    bulletCode = BULLET_TYPES.DEFAULT;
                }
                paragraphPropXml += ` marL="${textObj.options.indentLevel && textObj.options.indentLevel > 0
                    ? bulletMarL + bulletMarL * textObj.options.indentLevel
                    : bulletMarL}" indent="-${bulletMarL}"`;
                strXmlBullet = `<a:buSzPct val="100000"/><a:buChar char="${bulletCode}"/>`;
            }
            else {
                paragraphPropXml += ` marL="${textObj.options.indentLevel && textObj.options.indentLevel > 0
                    ? bulletMarL + bulletMarL * textObj.options.indentLevel
                    : bulletMarL}" indent="-${bulletMarL}"`;
                strXmlBullet = `<a:buSzPct val="100000"/><a:buChar char="${BULLET_TYPES.DEFAULT}"/>`;
            }
        }
        else if (textObj.options.bullet) {
            paragraphPropXml += ` marL="${textObj.options.indentLevel && textObj.options.indentLevel > 0
                ? bulletMarL + bulletMarL * textObj.options.indentLevel
                : bulletMarL}" indent="-${bulletMarL}"`;
            strXmlBullet = `<a:buSzPct val="100000"/><a:buChar char="${BULLET_TYPES.DEFAULT}"/>`;
        }
        else if (!textObj.options.bullet) {
            // 首行缩进
            if (textObj.options?.firstIndent && textObj.options.firstIndent > 0) {
                paragraphPropXml += ` indent="${textObj.options.firstIndent}" marL="0"`;
            }
            else {
                paragraphPropXml += ' indent="0" marL="0"'; // FIX: ISSUE#589 - specify zero indent and marL or default will be hanging paragraph
            }
            strXmlBullet = '<a:buNone/>';
        }
        // OPTION: tabStops
        if (textObj.options.tabStops && Array.isArray(textObj.options.tabStops)) {
            const tabStopsXml = textObj.options.tabStops
                .map((stop) => `<a:tab pos="${inch2Emu(stop.position || 1)}" algn="${stop.alignment || 'l'}"/>`)
                .join('');
            strXmlTabStops = `<a:tabLst>${tabStopsXml}</a:tabLst>`;
        }
        // B: Close Paragraph-Properties
        // IMPORTANT: strXmlLnSpc, strXmlParaSpc, and strXmlBullet require strict ordering - anything out of order is ignored. (PPT-Online, PPT for Mac)
        paragraphPropXml += `>${strXmlLnSpc}${strXmlParaSpc}${strXmlBullet}${strXmlTabStops}`;
        if (isDefault)
            paragraphPropXml += genXmlTextRunProperties(textObj.options, true);
        paragraphPropXml += `</${tag}>`;
    }
    return paragraphPropXml;
}
/**
 * Generate XML Text Run Properties (`a:rPr`)
 * @param {ObjectOptions|TextPropsOptions} opts - text options
 * @param {boolean} isDefault - whether these are the default text run properties
 * @return {string} XML
 */
function genXmlTextRunProperties(opts, isDefault) {
    let runProps = '';
    const runPropsTag = isDefault ? 'a:defRPr' : 'a:rPr';
    // BEGIN runProperties (ex: `<a:rPr lang="zh-CN" altLang="en-US" sz="1600" b="1" dirty="0">`)
    runProps += `<${runPropsTag} lang="${opts.lang ? opts.lang : 'zh-CN'}"${opts.lang ? ' altLang="en-US"' : ' altLang="en-US"'}`;
    runProps += opts.fontSize ? ` sz="${Math.round(opts.fontSize * 100)}"` : ''; // NOTE: Use round so sizes like '7.5' wont cause corrupt presentations
    runProps += opts?.bold ? ` b="${opts.bold ? '1' : '0'}"` : '';
    runProps += opts?.italic ? ` i="${opts.italic ? '1' : '0'}"` : '';
    runProps += opts?.strike
        ? ` strike="${typeof opts.strike === 'string' ? opts.strike : 'sngStrike'}"`
        : '';
    if (typeof opts.underline === 'object' && opts.underline?.style) {
        runProps += ` u="${opts.underline.style}"`;
    }
    else if (typeof opts.underline === 'string') {
        // DEPRECATED: opts.underline is an object as of v3.5.0
        runProps += ` u="${String(opts.underline)}"`;
    }
    else if (opts.hyperlink) {
        runProps += ' u="sng"';
    }
    if (opts.baseline) {
        runProps += ` baseline="${Math.round(opts.baseline * 50)}"`;
    }
    else if (opts.subscript) {
        runProps += ' baseline="-40000"';
    }
    else if (opts.superscript) {
        runProps += ' baseline="30000"';
    }
    runProps += opts.charSpacing ? ` spc="${Math.round(opts.charSpacing * 100)}" kern="0"` : ''; // IMPORTANT: Also disable kerning; otherwise text won't actually expand
    runProps += ' dirty="0">';
    // Color / Font / Highlight / Outline are children of <a:rPr>, so add them now before closing the runProperties tag
    if (opts.color ||
        opts.fontFace ||
        opts.fontFaceEn ||
        opts.outline ||
        (typeof opts.underline === 'object' && opts.underline.color)) {
        if (opts.outline && typeof opts.outline === 'object') {
            runProps += `<a:ln w="${valToPts(opts.outline.size || 0.75)}">${genXmlColorSelection(opts.outline.color || 'FFFFFF')}</a:ln>`;
        }
        if (opts.color) {
            runProps += genXmlColorSelection({ color: opts.color, transparency: opts.transparency });
        }
        if (opts.highlight) {
            runProps += `<a:highlight>${createColorElement(opts.highlight)}</a:highlight>`;
        }
        if (typeof opts.underline === 'object' && opts.underline.color) {
            runProps += `<a:uFill>${genXmlColorSelection(opts.underline.color)}</a:uFill>`;
        }
        if (opts.glow) {
            runProps += `<a:effectLst>${createGlowElement(opts.glow, DEF_TEXT_GLOW)}</a:effectLst>`;
        }
        // 西文字体（Latin）与东亚/复杂脚本分离配置
        if (opts.fontFaceEn || opts.fontFace) {
            const latinFace = opts.fontFaceEn || opts.fontFace;
            runProps += `<a:latin typeface="${latinFace}" pitchFamily="34" charset="0"/>`;
            if (opts.fontFace) {
                runProps += `<a:ea typeface="${opts.fontFace}" pitchFamily="34" charset="-122"/><a:cs typeface="${opts.fontFace}" pitchFamily="34" charset="-120"/>`;
            }
        }
    }
    // Hyperlink support
    if (opts.hyperlink) {
        if (typeof opts.hyperlink !== 'object') {
            throw new Error("ERROR: text `hyperlink` option should be an object. Ex: `hyperlink:{url:'https://github.com'}` ");
        }
        else if (!opts.hyperlink.url && !opts.hyperlink.slide) {
            throw new Error("ERROR: 'hyperlink requires either `url` or `slide`'");
        }
        else if (opts.hyperlink.url) {
            // runProps += '<a:uFill>'+ genXmlColorSelection('0000FF') +'</a:uFill>'; // Breaks PPT2010! (Issue#74)
            runProps += `<a:hlinkClick r:id="rId${opts.hyperlink._rId}" invalidUrl="" action="" tgtFrame="" tooltip="${opts.hyperlink.tooltip ? encodeXmlEntities(opts.hyperlink.tooltip) : ''}" history="1" highlightClick="0" endSnd="0"${opts.color ? '>' : '/>'}`;
        }
        else if (opts.hyperlink.slide) {
            runProps += `<a:hlinkClick r:id="rId${opts.hyperlink._rId}" action="ppaction://hlinksldjump" tooltip="${opts.hyperlink.tooltip ? encodeXmlEntities(opts.hyperlink.tooltip) : ''}"${opts.color ? '>' : '/>'}`;
        }
        if (opts.color) {
            runProps += ' <a:extLst>';
            runProps += '  <a:ext uri="{A12FA001-AC4F-418D-AE19-62706E023703}">';
            runProps +=
                '   <ahyp:hlinkClr xmlns:ahyp="http://schemas.microsoft.com/office/drawing/2018/hyperlinkcolor" val="tx"/>';
            runProps += '  </a:ext>';
            runProps += ' </a:extLst>';
            runProps += '</a:hlinkClick>';
        }
    }
    // END runProperties
    runProps += `</${runPropsTag}>`;
    return runProps;
}
/**
 * Build textBody text runs [`<a:r></a:r>`] for paragraphs [`<a:p>`]
 * @param {TextProps} textObj - Text object
 * @return {string} XML string
 */
function genXmlTextRun(textObj) {
    // NOTE: Dont create full rPr runProps for empty [lineBreak] runs
    // Why? The size of the lineBreak wont match (eg: below it will be 18px instead of the correct 36px)
    // Do this:
    /*
          <a:p>
              <a:pPr algn="r"/>
              <a:endParaRPr lang="zh-CN" altLang="en-US" sz="3600" dirty="0"/>
          </a:p>
      */
    // NOT this:
    /*
          <a:p>
              <a:pPr algn="r"/>
              <a:r>
                  <a:rPr lang="zh-CN" altLang="en-US" sz="3600" dirty="0">
                      <a:solidFill>
                          <a:schemeClr val="accent5"/>
                      </a:solidFill>
                      <a:latin typeface="Times" pitchFamily="34" charset="0"/>
                      <a:ea typeface="Times" pitchFamily="34" charset="-122"/>
                      <a:cs typeface="Times" pitchFamily="34" charset="-120"/>
                  </a:rPr>
                  <a:t></a:t>
              </a:r>
              <a:endParaRPr lang="zh-CN" altLang="en-US" dirty="0"/>
          </a:p>
      */
    // Return paragraph with text run
    return textObj.text
        ? `<a:r>${genXmlTextRunProperties(textObj.options, false)}<a:t>${encodeXmlEntities(textObj.text)}</a:t></a:r>`
        : '';
}
/**
 * Builds `<a:bodyPr></a:bodyPr>` tag for "genXmlTextBody()"
 * @param {ISlideObject | TableCell} slideObject - various options
 * @return {string} XML string
 */
function genXmlBodyProperties(slideObject) {
    let bodyProperties = '<a:bodyPr';
    if (slideObject &&
        slideObject._type === SLIDE_OBJECT_TYPES.text &&
        slideObject.options._bodyProp) {
        // PPT-2019 EX: <a:bodyPr wrap="square" lIns="1270" tIns="1270" rIns="1270" bIns="1270" rtlCol="0" anchor="ctr"/>
        // A: Enable or disable textwrapping none or square
        bodyProperties += slideObject.options._bodyProp.wrap ? ' wrap="square"' : ' wrap="none"';
        // B: Textbox margins [padding]
        if (slideObject.options._bodyProp.lIns || slideObject.options._bodyProp.lIns === 0) {
            bodyProperties += ` lIns="${slideObject.options._bodyProp.lIns}"`;
        }
        if (slideObject.options._bodyProp.tIns || slideObject.options._bodyProp.tIns === 0) {
            bodyProperties += ` tIns="${slideObject.options._bodyProp.tIns}"`;
        }
        if (slideObject.options._bodyProp.rIns || slideObject.options._bodyProp.rIns === 0) {
            bodyProperties += ` rIns="${slideObject.options._bodyProp.rIns}"`;
        }
        if (slideObject.options._bodyProp.bIns || slideObject.options._bodyProp.bIns === 0) {
            bodyProperties += ` bIns="${slideObject.options._bodyProp.bIns}"`;
        }
        // C: Add rtl after margins
        bodyProperties += ' rtlCol="0"';
        // D: Add anchorPoints
        if (slideObject.options._bodyProp.anchor) {
            bodyProperties += ` anchor="${slideObject.options._bodyProp.anchor}"`;
        } // VALS: [t,ctr,b]
        if (slideObject.options._bodyProp.vert) {
            bodyProperties += ` vert="${slideObject.options._bodyProp.vert}"`;
        } // VALS: [eaVert,horz,mongolianVert,vert,vert270,wordArtVert,wordArtVertRtl]
        // E: Close <a:bodyPr element
        bodyProperties += '>';
        /**
         * F: Text Fit/AutoFit/Shrink option
         * @see: http://officeopenxml.com/drwSp-text-bodyPr-fit.php
         * @see: http://www.datypic.com/sc/ooxml/g-a_EG_TextAutofit.html
         */
        if (slideObject.options.fit) {
            // NOTE: Use of '<a:noAutofit/>' instead of '' causes issues in PPT-2013!
            if (slideObject.options.fit === 'none')
                bodyProperties += '';
            // NOTE: Shrink does not work automatically - PowerPoint calculates the `fontScale` value dynamically upon resize
            // else if (slideObject.options.fit === 'shrink') bodyProperties += '<a:normAutofit fontScale="85000" lnSpcReduction="20000"/>' // MS-PPT > Format shape > Text Options: "Shrink text on overflow"
            else if (slideObject.options.fit === 'shrink')
                bodyProperties += '<a:normAutofit/>';
            else if (slideObject.options.fit === 'resize')
                bodyProperties += '<a:spAutoFit/>';
        }
        //
        // DEPRECATED: below (@deprecated v3.3.0)
        if (slideObject.options.shrinkText)
            bodyProperties += '<a:normAutofit/>'; // MS-PPT > Format shape > Text Options: "Shrink text on overflow"
        /* DEPRECATED: below (@deprecated v3.3.0)
         * MS-PPT > Format shape > Text Options: "Resize shape to fit text" [spAutoFit]
         * NOTE: Use of '<a:noAutofit/>' in lieu of '' below causes issues in PPT-2013
         */
        bodyProperties += slideObject.options._bodyProp.autoFit ? '<a:spAutoFit/>' : '';
        // LAST: Close _bodyProp
        bodyProperties += '</a:bodyPr>';
    }
    else {
        // DEFAULT:
        bodyProperties += ' wrap="square" rtlCol="0">';
        bodyProperties += '</a:bodyPr>';
    }
    // LAST: Return Close _bodyProp
    return slideObject._type === SLIDE_OBJECT_TYPES.tablecell ? '<a:bodyPr/>' : bodyProperties;
}
/**
 * Generate the XML for text and its options (bold, bullet, etc) including text runs (word-level formatting)
 * @param {ISlideObject|TableCell} slideObj - slideObj or tableCell
 * @note PPT text lines [lines followed by line-breaks] are created using <p>-aragraph's
 * @note Bullets are a paragragh-level formatting device
 * @template
 *    <p:txBody>
 *        <a:bodyPr wrap="square" rtlCol="0">
 *            <a:spAutoFit/>
 *        </a:bodyPr>
 *        <a:lstStyle/>
 *        <a:p>
 *            <a:pPr algn="ctr"/>
 *            <a:r>
 *                <a:rPr lang="zh-CN" altLang="en-US" dirty="0" err="1"/>
 *                <a:t>textbox text</a:t>
 *            </a:r>
 *            <a:endParaRPr lang="zh-CN" altLang="en-US" dirty="0"/>
 *        </a:p>
 *    </p:txBody>
 * @returns XML containing the param object's text and formatting
 */
function genXmlTextBody(slideObj) {
    const opts = slideObj.options || {};
    let tmpTextObjects = [];
    const arrTextObjects = [];
    // FIRST: Shapes without text, etc. may be sent here during build, but have no text to render so return an empty string
    if (opts &&
        slideObj._type !== SLIDE_OBJECT_TYPES.tablecell &&
        (typeof slideObj.text === 'undefined' || slideObj.text === null)) {
        return '';
    }
    // STEP 1: Start textBody
    let strSlideXml = slideObj._type === SLIDE_OBJECT_TYPES.tablecell ? '<a:txBody>' : '<p:txBody>';
    // STEP 2: Add bodyProperties
    {
        // A: 'bodyPr'
        strSlideXml += genXmlBodyProperties(slideObj);
        // B: 'lstStyle'
        // NOTE: shape type 'LINE' has different text align needs (a lstStyle.lvl1pPr between bodyPr and p)
        // FIXME: LINE horiz-align doesnt work (text is always to the left inside line) (FYI: the PPT code diff is substantial!)
        if (opts.h === 0 && opts.line && opts.align) {
            strSlideXml += '<a:lstStyle><a:lvl1pPr algn="l"/></a:lstStyle>';
        }
        else if (slideObj._type === 'placeholder') {
            strSlideXml += `<a:lstStyle>${genXmlParagraphProperties(slideObj, true)}</a:lstStyle>`;
        }
        else
            strSlideXml += '<a:lstStyle/>';
    }
    /* STEP 3: Modify slideObj.text to array
          CASES:
          addText( 'string' ) // string
          addText( 'line1\n line2' ) // string with lineBreak
          addText( {text:'word1'} ) // TextProps object
          addText( ['barry','allen'] ) // array of strings
          addText( [{text:'word1'}, {text:'word2'}] ) // TextProps object array
          addText( [{text:'line1\n line2'}, {text:'end word'}] ) // TextProps object array with lineBreak
      */
    if (typeof slideObj.text === 'string' || typeof slideObj.text === 'number') {
        // Handle cases 1,2
        tmpTextObjects.push({ text: slideObj.text.toString(), options: opts || {} });
    }
    else if (slideObj.text &&
        !Array.isArray(slideObj.text) &&
        typeof slideObj.text === 'object' &&
        Object.keys(slideObj.text).includes('text')) {
        // } else if (!Array.isArray(slideObj.text) && slideObj.text!.hasOwnProperty('text')) { // 20210706: replaced with below as ts compiler rejected it
        // Handle case 3
        tmpTextObjects.push({ text: slideObj.text || '', options: slideObj.options || {} });
    }
    else if (Array.isArray(slideObj.text)) {
        // Handle cases 4,5,6
        // NOTE: use cast as text is TextProps[]|TableCell[] and their `options` dont overlap (they share the same TextBaseProps though)
        tmpTextObjects = slideObj.text.map((item) => ({
            text: item.text,
            options: item.options,
        }));
    }
    // STEP 4: Iterate over text objects, set text/options, break into pieces if '\n'/breakLine found
    tmpTextObjects.forEach((itext, idx) => {
        itext.text || (itext.text = '');
        // A: Set options
        itext.options = itext.options || opts || {};
        if (idx === 0 && itext.options && !itext.options.bullet && opts.bullet) {
            itext.options.bullet = opts.bullet;
        }
        // B: Cast to text-object and fix line-breaks (if needed)
        if (typeof itext.text === 'string' || typeof itext.text === 'number') {
            // 1: Convert "\n" or any variation into CRLF
            itext.text = itext.text.toString().replace(/\r*\n/g, CRLF);
        }
        // C: If text string has line-breaks, then create a separate text-object for each (much easier than dealing with split inside a loop below)
        // NOTE: Filter for trailing lineBreak prevents the creation of an empty textObj as the last item
        if (itext.text.includes(CRLF) && !itext.text.endsWith('\n')) {
            itext.text.split(CRLF).forEach((line) => {
                itext.options.breakLine = true;
                arrTextObjects.push({ text: line, options: itext.options });
            });
        }
        else {
            arrTextObjects.push(itext);
        }
    });
    // STEP 5: Group textObj into lines by checking for lineBreak, bullets, alignment change, etc.
    const arrLines = [];
    let arrTexts = [];
    arrTextObjects.forEach((textObj, idx) => {
        // A: Align or Bullet trigger new line
        if (arrTexts.length > 0 && (textObj.options.align || opts.align)) {
            // Only start a new paragraph when align *changes*
            if (textObj.options.align !== arrTextObjects[idx - 1].options.align) {
                arrLines.push(arrTexts);
                arrTexts = [];
            }
        }
        else if (arrTexts.length > 0 && textObj.options.bullet && arrTexts.length > 0) {
            arrLines.push(arrTexts);
            arrTexts = [];
            textObj.options.breakLine = false; // For cases with both `bullet` and `brekaLine` - prevent double lineBreak
        }
        // B: Add this text to current line
        arrTexts.push(textObj);
        // C: BreakLine begins new line **after** adding current text
        if (arrTexts.length > 0 && textObj.options.breakLine) {
            // Avoid starting a para right as loop is exhausted
            if (idx + 1 < arrTextObjects.length) {
                arrLines.push(arrTexts);
                arrTexts = [];
            }
        }
        // D: Flush buffer
        if (idx + 1 === arrTextObjects.length)
            arrLines.push(arrTexts);
    });
    // STEP 6: Loop over each line and create paragraph props, text run, etc.
    arrLines.forEach((line) => {
        let reqsClosingFontSize = false;
        // A: Start paragraph, add paraProps
        strSlideXml += '<a:p>';
        // NOTE: `rtlMode` is like other opts, its propagated up to each text:options, so just check the 1st one
        let paragraphPropXml = `<a:pPr ${line[0].options?.rtlMode ? ' rtl="1" ' : ''}`;
        // B: Start paragraph, loop over lines and add text runs
        line.forEach((textObj, idx) => {
            // A: Set line index
            textObj.options._lineIdx = idx;
            // A.1: Add soft break if not the first run of the line.
            if (idx > 0 && textObj.options.softBreakBefore) {
                strSlideXml += '<a:br/>';
            }
            // B: Inherit pPr-type options from parent shape's `options`
            textObj.options.align = textObj.options.align || opts.align;
            textObj.options.lineSpacing = textObj.options.lineSpacing || opts.lineSpacing;
            textObj.options.lineSpacingMultiple =
                textObj.options.lineSpacingMultiple || opts.lineSpacingMultiple;
            textObj.options.indentLevel = textObj.options.indentLevel || opts.indentLevel;
            textObj.options.paraSpaceBefore = textObj.options.paraSpaceBefore || opts.paraSpaceBefore;
            textObj.options.paraSpaceAfter = textObj.options.paraSpaceAfter || opts.paraSpaceAfter;
            textObj.options.firstIndent = textObj.options.firstIndent || opts.firstIndent;
            paragraphPropXml = genXmlParagraphProperties(textObj, false);
            strSlideXml += paragraphPropXml.replace('<a:pPr></a:pPr>', ''); // IMPORTANT: Empty "pPr" blocks will generate needs-repair/corrupt msg
            // C: Inherit any main options (color, fontSize, etc.)
            // NOTE: We only pass the text.options to genXmlTextRun (not the Slide.options),
            // so the run building function cant just fallback to Slide.color, therefore, we need to do that here before passing options below.
            // FILTER RULE: Hyperlinks should not inherit `color` from main options (let PPT default to local color, eg: blue on MacOS)
            Object.entries(opts)
                .filter(([key, _val]) => !(textObj.options.hyperlink && key === 'color'))
                .forEach(([key, val]) => {
                // if (textObj.options.hyperlink && key === 'color') null
                // NOTE: This loop will pick up unecessary keys (`x`, etc.), but it doesnt hurt anything
                if (key !== 'bullet' && !textObj.options[key])
                    textObj.options[key] = val;
            });
            // D: Add formatted textrun
            if (typeof textObj.text === 'string' &&
                textObj.text.includes('<m:oMath') &&
                textObj.options.isMath) {
                const parsedItems = parseMixedText(textObj.text);
                parsedItems.forEach((item) => {
                    if (item.type === 'text') {
                        // 处理普通文本
                        if (item.content) {
                            const tempTextObj = { ...textObj, text: item.content };
                            strSlideXml += genXmlTextRun(tempTextObj);
                        }
                    }
                    else if (item.type === 'math') {
                        // 处理数学公式，块级
                        const isDisplayMath = item.content.startsWith('<m:oMathPara');
                        // NOTE: A caller may hand us a complete <m:oMathPara> — it already *is* the
                        // display equation, so wrapping it again would leave the closing </a14:m>
                        // unmatched against the outer <m:oMathPara> and break the slide XML.
                        if (textObj.options.mathBlock && !isDisplayMath) {
                            strSlideXml += `<a14:m xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><m:oMathPara><m:oMathParaPr><m:jc m:val="center" /></m:oMathParaPr>${encodeXmlEntities(item.content)}</m:oMathPara></a14:m>`;
                        }
                        else {
                            // 处理数学公式，行内
                            strSlideXml += `<a14:m xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">${encodeXmlEntities(item.content)}</a14:m>`;
                        }
                    }
                });
            }
            else {
                // E: Add formatted textrun (原有逻辑)
                strSlideXml += genXmlTextRun(textObj);
            }
            // E: Flag close fontSize for empty [lineBreak] elements
            if ((!textObj.text && opts.fontSize) || textObj.options.fontSize) {
                reqsClosingFontSize = true;
                opts.fontSize = opts.fontSize || textObj.options.fontSize;
            }
        });
        /* C: Append 'endParaRPr' (when needed) and close current open paragraph
         * NOTE: (ISSUE#20, ISSUE#193): Add 'endParaRPr' with font/size props or PPT default (Arial/18pt en-us) is used making row "too tall"/not honoring options
         */
        if (slideObj._type === SLIDE_OBJECT_TYPES.tablecell && (opts.fontSize || opts.fontFace)) {
            if (opts.fontFace) {
                strSlideXml += `<a:endParaRPr lang="${opts.lang || 'zh-CN'}" altLang="en-US"${opts.fontSize ? ` sz="${Math.round(opts.fontSize * 100)}"` : ''} dirty="0">`;
                strSlideXml += `<a:latin typeface="${opts?.fontFaceEn || opts.fontFace}" charset="0"/>`;
                strSlideXml += `<a:ea typeface="${opts.fontFace}" charset="0"/>`;
                strSlideXml += `<a:cs typeface="${opts.fontFace}" charset="0"/>`;
                strSlideXml += '</a:endParaRPr>';
            }
            else {
                strSlideXml += `<a:endParaRPr lang="${opts.lang || 'zh-CN'}" altLang="en-US"${opts.fontSize ? ` sz="${Math.round(opts.fontSize * 100)}"` : ''} dirty="0"/>`;
            }
        }
        else if (reqsClosingFontSize) {
            // Empty [lineBreak] lines should not contain runProp, however, they need to specify fontSize in `endParaRPr`
            strSlideXml += `<a:endParaRPr lang="${opts.lang || 'zh-CN'}" altLang="en-US"${opts.fontSize ? ` sz="${Math.round(opts.fontSize * 100)}"` : ''} dirty="0"/>`;
        }
        else {
            strSlideXml += `<a:endParaRPr lang="${opts.lang || 'zh-CN'}" altLang="en-US" dirty="0"/>`; // Added 20180101 to address PPT-2007 issues
        }
        // D: End paragraph
        strSlideXml += '</a:p>';
    });
    // STEP 7: Close the textBody
    strSlideXml += slideObj._type === SLIDE_OBJECT_TYPES.tablecell ? '</a:txBody>' : '</p:txBody>';
    // LAST: Return XML
    return strSlideXml;
}
/**
 * Generate an XML Placeholder
 * @param {ISlideObject} placeholderObj
 * @returns XML
 */
function genXmlPlaceholder(placeholderObj) {
    if (!placeholderObj)
        return '';
    const placeholderIdx = placeholderObj.options?._placeholderIdx
        ? placeholderObj.options._placeholderIdx
        : '';
    const placeholderTyp = placeholderObj.options?._placeholderType
        ? placeholderObj.options._placeholderType
        : '';
    const placeholderType = placeholderTyp && PLACEHOLDER_TYPES[placeholderTyp]
        ? PLACEHOLDER_TYPES[placeholderTyp].toString()
        : '';
    return `<p:ph
		${placeholderIdx ? ` idx="${placeholderIdx.toString()}"` : ''}
		${placeholderType && PLACEHOLDER_TYPES[placeholderType] ? ` type="${placeholderType}"` : ''}
		${placeholderObj.text && placeholderObj.text.length > 0 ? ' hasCustomPrompt="1"' : ''}
		/>`;
}
// XML-GEN: First 6 functions create the base /ppt files
/**
 * Generate XML ContentType
 * @param {PresSlide[]} slides - slides
 * @param {SlideLayout[]} slideLayouts - slide layouts
 * @param {PresSlide} masterSlide - master slide
 * @returns XML
 */
function makeXmlContTypes(slides, slideLayouts, masterSlide) {
    let strXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}`;
    strXml += '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">';
    strXml += '<Default Extension="xml" ContentType="application/xml"/>';
    strXml +=
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>';
    strXml += '<Default Extension="jpeg" ContentType="image/jpeg"/>';
    strXml += '<Default Extension="jpg" ContentType="image/jpg"/>';
    strXml += '<Default Extension="svg" ContentType="image/svg+xml"/>';
    // STEP 1: Add standard/any media types used in Presentation
    strXml += '<Default Extension="png" ContentType="image/png"/>';
    strXml += '<Default Extension="gif" ContentType="image/gif"/>';
    strXml += '<Default Extension="m4v" ContentType="video/mp4"/>'; // NOTE: Hard-Code this extension as it wont be created in loop below (as extn !== type)
    strXml += '<Default Extension="mp4" ContentType="video/mp4"/>'; // NOTE: Hard-Code this extension as it wont be created in loop below (as extn !== type)
    slides.forEach((slide) => {
        (slide._relsMedia || []).forEach((rel) => {
            if (rel.type !== 'image' &&
                rel.type !== 'online' &&
                rel.type !== 'chart' &&
                rel.extn !== 'm4v' &&
                !strXml.includes(rel.type)) {
                strXml += `<Default Extension="${rel.extn}" ContentType="${rel.type}"/>`;
            }
        });
    });
    strXml +=
        '<Default Extension="vml" ContentType="application/vnd.openxmlformats-officedocument.vmlDrawing"/>';
    strXml +=
        '<Default Extension="xlsx" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"/>';
    // STEP 2: Add presentation and slide master(s)/slide(s)
    strXml +=
        '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>';
    strXml +=
        '<Override PartName="/ppt/notesMasters/notesMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesMaster+xml"/>';
    // NOTE: 包里只有 slideMaster1.xml（presentation.xml.rels 也只引用 rId1）。
    // 曾经按「页数」生成 slideMaster1..N 的 Override —— 那些部件并不存在，
    // OPC 清单里就会出现「声明了但包里没有」的部件（PowerPoint 会提示修复）。
    strXml +=
        '<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>';
    slides.forEach((slide, idx) => {
        strXml += `<Override PartName="/ppt/slides/slide${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`;
        // Add charts if any
        slide._relsChart.forEach((rel) => {
            strXml += `<Override PartName="${rel.Target}" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`;
        });
    });
    // STEP 3: Core PPT
    strXml +=
        '<Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/>';
    strXml +=
        '<Override PartName="/ppt/viewProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.viewProps+xml"/>';
    strXml +=
        '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>';
    strXml +=
        '<Override PartName="/ppt/tableStyles.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.tableStyles+xml"/>';
    // STEP 4: Add Slide Layouts
    slideLayouts.forEach((layout, idx) => {
        strXml += `<Override PartName="/ppt/slideLayouts/slideLayout${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>`;
        (layout._relsChart || []).forEach((rel) => {
            strXml += ` <Override PartName="${rel.Target}" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`;
        });
    });
    // STEP 5: Add notes slide(s)
    slides.forEach((_slide, idx) => {
        strXml += `<Override PartName="/ppt/notesSlides/notesSlide${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>`;
    });
    // STEP 6: Add rels
    masterSlide._relsChart.forEach((rel) => {
        strXml += ` <Override PartName="${rel.Target}" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`;
    });
    masterSlide._relsMedia.forEach((rel) => {
        if (rel.type !== 'image' &&
            rel.type !== 'online' &&
            rel.type !== 'chart' &&
            rel.extn !== 'm4v' &&
            !strXml.includes(rel.type)) {
            strXml += ` <Default Extension="${rel.extn}" ContentType="${rel.type}"/>`;
        }
    });
    // LAST: Finish XML (Resume core)
    strXml +=
        ' <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>';
    strXml +=
        ' <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>';
    strXml += '</Types>';
    return strXml;
}
/**
 * Creates `_rels/.rels`
 * @returns XML
 */
function makeXmlRootRels() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
		<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
		<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
		<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
		</Relationships>`;
}
/**
 * Creates `docProps/app.xml`
 * @param {PresSlide[]} slides - Presenation Slides
 * @param {string} company - "Company" metadata
 * @returns XML
 */
function makeXmlApp(slides, company) {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
	<TotalTime>0</TotalTime>
	<Words>0</Words>
	<Application>Microsoft Office PowerPoint</Application>
	<PresentationFormat>On-screen Show (16:9)</PresentationFormat>
	<Paragraphs>0</Paragraphs>
	<Slides>${slides.length}</Slides>
	<Notes>${slides.length}</Notes>
	<HiddenSlides>0</HiddenSlides>
	<MMClips>0</MMClips>
	<ScaleCrop>false</ScaleCrop>
	<HeadingPairs>
		<vt:vector size="6" baseType="variant">
			<vt:variant><vt:lpstr>Fonts Used</vt:lpstr></vt:variant>
			<vt:variant><vt:i4>2</vt:i4></vt:variant>
			<vt:variant><vt:lpstr>Theme</vt:lpstr></vt:variant>
			<vt:variant><vt:i4>1</vt:i4></vt:variant>
			<vt:variant><vt:lpstr>Slide Titles</vt:lpstr></vt:variant>
			<vt:variant><vt:i4>${slides.length}</vt:i4></vt:variant>
		</vt:vector>
	</HeadingPairs>
	<TitlesOfParts>
		<vt:vector size="${slides.length + 1 + 2}" baseType="lpstr">
			<vt:lpstr>Arial</vt:lpstr>
			<vt:lpstr>Calibri</vt:lpstr>
			<vt:lpstr>Office Theme</vt:lpstr>
			${slides.map((_slideObj, idx) => `<vt:lpstr>Slide ${idx + 1}</vt:lpstr>`).join('')}
		</vt:vector>
	</TitlesOfParts>
	<Company>${company}</Company>
	<LinksUpToDate>false</LinksUpToDate>
	<SharedDoc>false</SharedDoc>
	<HyperlinksChanged>false</HyperlinksChanged>
	<AppVersion>16.0000</AppVersion>
	</Properties>`;
}
/**
 * Creates `docProps/core.xml`
 * @param {string} title - metadata data
 * @param {string} subject - metadata data
 * @param {string} author - metadata value
 * @param {string} revision - metadata value
 * @returns XML
 */
function makeXmlCore(title, subject, author, revision) {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
	<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
		<dc:title>${encodeXmlEntities(title)}</dc:title>
		<dc:subject>${encodeXmlEntities(subject)}</dc:subject>
		<dc:creator>${encodeXmlEntities(author)}</dc:creator>
		<cp:lastModifiedBy>${encodeXmlEntities(author)}</cp:lastModifiedBy>
		<cp:revision>${revision}</cp:revision>
		<dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().replace(/\.\d\d\dZ/, 'Z')}</dcterms:created>
		<dcterms:modified xsi:type="dcterms:W3CDTF">${new Date().toISOString().replace(/\.\d\d\dZ/, 'Z')}</dcterms:modified>
	</cp:coreProperties>`;
}
/**
 * Creates `ppt/_rels/presentation.xml.rels`
 * @param {PresSlide[]} slides - Presenation Slides
 * @returns XML
 */
function makeXmlPresentationRels(slides) {
    let intRelNum = 1;
    let strXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}`;
    strXml += '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
    strXml +=
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>';
    for (let idx = 1; idx <= slides.length; idx++) {
        strXml += `<Relationship Id="rId${++intRelNum}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${idx}.xml"/>`;
    }
    intRelNum++;
    strXml +=
        `<Relationship Id="rId${intRelNum + 0}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster" Target="notesMasters/notesMaster1.xml"/>` +
            `<Relationship Id="rId${intRelNum + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/presProps" Target="presProps.xml"/>` +
            `<Relationship Id="rId${intRelNum + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/viewProps" Target="viewProps.xml"/>` +
            `<Relationship Id="rId${intRelNum + 3}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>` +
            `<Relationship Id="rId${intRelNum + 4}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/tableStyles" Target="tableStyles.xml"/>` +
            '</Relationships>';
    return strXml;
}
// XML-GEN: Functions that run 1-N times (once for each Slide)
/**
 * 渲染本页的 `<p:timing>`（Phase 4 / GEN-03，D-07）。
 *
 * 本页**没有任何动画配置时返回空串** —— 一个字节都不拼（SC5 / D-08）：
 * 黄金样本（改动前的 `makeXmlSlide()` 输出）必须逐字节不变。
 *
 * 有配置时把收集区里的条目**一次性**交给引擎，渲染成**一棵** `<p:timing>`
 * （D-03 / SC1）；写盘期的降级提示回填进本页的警告列表（口径 4）。
 *
 * @param {PresSlide} slide - the slide object
 * @return {string} `<p:timing>` XML（没有配置时是空串）
 */
function buildSlideTimingXml(slide) {
    const entries = slide._animationEntries;
    if (!entries || entries.length === 0)
        return '';
    let result;
    try {
        result = buildPageAnimationTiming({ _slideObjects: slide._slideObjects || [] }, entries, 'addAnimation');
    }
    catch (error) {
        // WR-01（05-11）：给**动画渲染路径**抛出的错误打一个可判别的标记 ——
        // 让写盘 catch 按**来源**分流，而不是按 catch 的位置分流
        // （catch 仍然包住整页渲染 renderSlideXml()，非动画部分的失败也会落进来）。
        // 原 message 逐字保留，标记只挂在错误对象上。
        throw markAnimationRenderFailure(error);
    }
    if (slide._animationWarnings) {
        // 同一条警告只记一次：`write()` / `writeFile()` / `stream()` 各自都会重新
        // 渲染本页，写盘两次不能让 `getAnimationWarnings()` 翻倍。
        for (const warning of result.warnings) {
            if (slide._animationWarnings.indexOf(warning) === -1) {
                slide._animationWarnings.push(warning);
            }
        }
    }
    return result.xml;
}
/**
 * 渲染一页幻灯片的 XML（**纯渲染**，不做静态校验）。
 *
 * 与 `makeXmlSlide()` 共用同一份拼装逻辑：静态校验只发生在写盘路径上，
 * 页级入口（`slide.validateAnimations()`）要用同一份渲染结果得出结论，
 * 但不能因为这一页有违规就把调用方带崩。
 *
 * @param {PresSlide} slide - the slide object to transform into XML
 * @return {string} XML
 */
function renderSlideXml(slide) {
    // `<p:timing>` 排在 `<p:clrMapOvr>` 之后（ECMA-376 的 CT_Slide 子元素顺序：
    // cSld → clrMapOvr → transition → timing → extLst）；没有动画时是空串。
    const timingXml = buildSlideTimingXml(slide);
    return (`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}` +
        `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ` +
        `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main"` +
        `${slide?.hidden ? ' show="0"' : ''}>${slideObjectToXml(slide)}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>${timingXml}</p:sld>`);
}
/**
 * 动画静态校验（Phase 5 / VLD-01）—— 写盘闸门。
 *
 * **闸门为什么放在 `makeXmlSlide()` 里**：`makeXmlSlide()` 是 `write()` /
 * `writeFile()` / `stream()` 三条写盘路径的**唯一汇合点**（PROJECT.md 硬规则），
 * 校验放在这里，一处覆盖三条路径，不会出现「有的路径校验了、有的路径没校验」。
 *
 * **错误前缀为什么固定成 `write()`**：三条路径对外暴露的写盘 api 是 `write()`
 * （`writeFile()` / `stream()` 只是它的不同出口），异常发生在**写盘阶段**，
 * 所以前缀一律是 `ERROR: write() error: <页码> <原始原因>` —— 静态校验失败如此，
 * 渲染期抛出的引擎异常（`makeXmlSlide()` 里 catch 后改写）也是如此。
 * 引擎内部的 `ERROR: addAnimation() error: …` 只留在 `addAnimation()` 自身。
 *
 * **默认开启**：只有显式 `pptx.options.validateAnimations = false` 才关；开关值从
 * 这一页的 presentation 侧读（`slide._animationValidationEnabled()`），读不到
 * （老页面 / 测试替身）时按**默认开启**处理。
 *
 * **没有 `<p:timing>` 的页不参与校验**：这一页压根没有动画时序，各条规则按
 * 「无适用数据」处理，输出**逐字节不变**。
 */
/** 这一页的页码（拿不到时用 0）。 */
function animationValidationPageNumber(slide) {
    return typeof slide._slideNum === 'number' ? slide._slideNum : 0;
}
/** 渲染失败时给调用方的修复建议（页级 `errors[].fixHint` 与写盘错误共用）。 */
const ANIMATION_RENDER_FAILURE_FIX_HINT = '检查本页动画配置：addAnimation 的目标 ID 必须对应页面上带相同 id 的元素，presetKey / effect 必须能在模板库里解析。';
/** 渲染异常 → 原始原因（去掉引擎内部的 `ERROR: addAnimation() error: ` 前缀）。 */
function animationRenderCause(error) {
    let message = '未知错误';
    if (error instanceof Error) {
        message = error.message;
    }
    else if (typeof error === 'string') {
        message = error;
    }
    return message.replace(/^ERROR: \w+\(\) error: /u, '');
}
/**
 * 动画渲染失败标记（挂在错误对象上，供写盘 catch 按**来源**分流）。
 *
 * 分流依据是「这个错误是不是动画渲染路径抛出来的」，**不是** catch 放在哪里：
 * catch 仍然包住整页渲染（`renderSlideXml()`），形状 / 超链接 / 图表 / 媒体等
 * 非动画部分的失败同样会落进来，不能一律说成「动画时序渲染失败」。
 *
 * 标记只挂在错误对象上，**不改动原 message** —— 原始原因逐字保留。
 */
const ANIMATION_RENDER_FAILURE_FLAG = '__pptxgenAnimationRenderFailure';
/**
 * 给动画渲染路径抛出的错误打标记（原 message 逐字保留），返回同一个错误对象。
 */
function markAnimationRenderFailure(error) {
    // 非 Error 的抛出物走 animationRenderCause() 取原因文本（Error → message，
    // 字符串 → 本身，其它 → 「未知错误」），避免对 unknown 直接 String() 触发
    // @typescript-eslint/no-base-to-string。
    const target = error instanceof Error ? error : new Error(animationRenderCause(error));
    target[ANIMATION_RENDER_FAILURE_FLAG] = true;
    return target;
}
/** 这个错误是不是动画渲染路径抛出来的？ */
function isAnimationRenderFailure(error) {
    return (typeof error === 'object' &&
        error !== null &&
        error[ANIMATION_RENDER_FAILURE_FLAG] === true);
}
/**
 * 渲染失败时的页级报告（**不抛错**，WR-01）。
 *
 * 渲染根本没跑起来时 7 条规则都**没有适用数据**（一律 `na`，不编造违规），
 * 原因写进 `errors`，`ok` 恒为 `false` —— 调用方一眼能分清「校验不通过」
 * 与「根本没渲染出来」。
 *
 * @param {PresSlide} slide 待校验的页
 * @param {string} cause 原始原因（已去掉引擎内部前缀）
 * @return {AnimationValidationReport} 本页的报告
 */
function buildRenderFailureReport(slide, cause) {
    const pageNumber = animationValidationPageNumber(slide);
    const message = `第 ${pageNumber} 页动画时序渲染失败：${cause}`;
    const base = validateAnimationTiming('', buildAnimationValidationContext(slide));
    pushAnimationValidationWarning(slide, `动画静态校验失败：${message}（修复建议：${ANIMATION_RENDER_FAILURE_FIX_HINT}）`);
    return {
        ok: false,
        pageNumber,
        skipped: false,
        skipReason: null,
        rules: base.rules.map((rule) => ({ ...rule, status: 'na', violations: [] })),
        effects: [],
        errors: [{ message, fixHint: ANIMATION_RENDER_FAILURE_FIX_HINT }],
    };
}
/** 同一条警告只记一次（写盘两次不能让 `getAnimationWarnings()` 翻倍）。 */
function pushAnimationValidationWarning(slide, warning) {
    if (!slide._animationWarnings) {
        return;
    }
    if (!slide._animationWarnings.includes(warning)) {
        slide._animationWarnings.push(warning);
    }
}
/** 读校验开关：默认开启；只有显式 false 才关闭；读不到也按默认开启处理。 */
function readAnimationValidationSwitch(slide) {
    const read = slide._animationValidationEnabled;
    if (typeof read !== 'function') {
        return true;
    }
    try {
        return read() !== false;
    }
    catch (_error) {
        return true;
    }
}
/**
 * 把一条动画配置解析成校验上下文里的一项。
 *
 * **当前口径**（05-11 WR-03 更正；旧注释声称「与引擎的方向落下一致」并按
 * 「组合体按 2 段算」计数，两条都已随 Phase 4 退役）：
 *   - **效果名入口** → 注册表 `resolveEffect()`；**无方向落地** —— 方向面已在
 *     Phase 4 物理退役，方向折进效果名本身（`entrance_fly_bottom` 等），
 *     这里不做也不需要任何方向换算；
 *   - **presetKey 入口** → 注册表 `getTemplateByPresetKey()`；
 *   - **段数**：组合体（命中多张模板）已退役 ⇒ 一条实例键恒落 **1 段**。
 *
 * 解析不出来（未知效果名 / 未知 presetKey）时返回 `null` —— **不抛错**。
 */
function resolveAnimationContextEffect(entry) {
    const config = entry.config;
    if (!config) {
        return null;
    }
    try {
        if (typeof config.presetKey === 'string' && config.presetKey.length > 0) {
            getTemplateByPresetKey(config.presetKey); // 未知键在这里抛错
            const meta = getRegistryEntry(config.presetKey);
            if (!meta || !meta.presetClass || typeof meta.presetId !== 'number') {
                return null;
            }
            return {
                presetClass: meta.presetClass,
                presetID: String(meta.presetId),
                trigger: config.trigger || 'click',
                segmentCount: 1,
            };
        }
        if (typeof config.effect === 'string' && config.effect.length > 0) {
            // D-19 路线 A：type 不读、不验、不透传（族恒由注册表的 presetClass 决定）；
            // D-13 / D-17：`extensions` 的未知键在写盘期同样不被读取，方向面已退役（D-11）；
            // 顶层 `direction` 由调用期 validateAnimationConfig() 拒绝（文案不带 error.code）；
            // 嵌套的 `extensions.effectOptions.direction` 已无读取路径，按未知扩展键静默忽略
            // （D-13 / D-17，tests/animation-extended.test.cjs:388-393 已把它固定为预期行为）。
            const resolved = resolveEffect(config.effect, {
                params: config.params,
            });
            const presetKey = resolved.presetKeys[0];
            if (!presetKey) {
                return null;
            }
            const meta = getRegistryEntry(presetKey);
            if (!meta || !meta.presetClass || typeof meta.presetId !== 'number') {
                return null;
            }
            return {
                presetClass: meta.presetClass,
                presetID: String(meta.presetId),
                trigger: config.trigger || 'click',
                segmentCount: resolved.templates.length > 0 ? resolved.templates.length : 1,
            };
        }
    }
    catch (_error) {
        return null;
    }
    return null;
}
/**
 * 把这一页的动画配置解析成校验上下文（ctx）。
 *
 * ctx 是**配置侧**的口径：R6（配置里的 presetClass/presetID 要在模板库里查得到）
 * 和 R7（配置里的效果段数要和页面上渲染出来的段数相等）都拿它和**渲染结果**对照，
 * 所以它必须独立于渲染结果地从配置算出来（否则这两条规则会变成恒真）。
 *
 * 有条目解析不出来时：跳过该条目、记一条 warning（不抛错），并且**整份 ctx 不参与
 * R6/R7**（这两条规则按「无适用数据」处理）—— 拿一份残缺的 ctx 去和渲染结果对照，
 * 只会把正常的页面判成失败。
 */
function buildAnimationValidationContext(slide) {
    const pageNumber = animationValidationPageNumber(slide);
    const entries = slide._animationEntries;
    if (!entries || entries.length === 0) {
        return { pageNumber };
    }
    const effects = [];
    let unresolved = 0;
    for (const entry of entries) {
        const effect = resolveAnimationContextEffect(entry);
        if (effect) {
            effects.push(effect);
        }
        else {
            unresolved += 1;
        }
    }
    if (unresolved > 0) {
        pushAnimationValidationWarning(slide, `动画静态校验：第 ${pageNumber} 页有 ${unresolved} 条动画配置无法解析，已跳过 R6/R7 的模板库与段数对照（其它规则照常校验）。`);
        return { pageNumber };
    }
    return { effects, pageNumber };
}
/**
 * 把校验结论落到本页的警告列表上（**不抛错**）。
 *
 * - 开关关闭 → 报告与警告都写明「已跳过」，绝不报成「通过」；
 * - 这一页没有 `<p:timing>` → 不校验、不报警（输出逐字节不变）；
 * - 全部规则通过 → 写一条「通过」；
 * - 有规则失败 → 逐条写「失败」（规则号 + 描述 + 修复建议）。
 */
function applyAnimationValidation(slide, report, enabled) {
    const pageNumber = animationValidationPageNumber(slide);
    if (!enabled) {
        const skipMessage = `动画静态校验已跳过：第 ${pageNumber} 页（pptx.options.validateAnimations = false）`;
        pushAnimationValidationWarning(slide, skipMessage);
        // WR-02（05-11）：关闸门时 `ok` 不再恒为 true —— 渲染失败必须如实判为不通过。
        // `skipped` 与 `ok` 是**两个独立维度**：
        //   - `skipped` 回答「有没有执行规则」（关闸门 ⇒ 恒为 true）；
        //   - `ok` 回答「有没有渲染失败」（渲染失败 ⇒ 恒为 false）。
        // 关闸门 + 渲染成功 ⇒ ok=true + skipped=true；
        // 关闸门 + 渲染失败 ⇒ ok=false + skipped=true + errors 非空。
        const hasRenderError = report.errors.length > 0;
        return {
            ok: !hasRenderError,
            pageNumber,
            skipped: true,
            skipReason: skipMessage,
            rules: report.rules.map((rule) => ({
                ...rule,
                status: 'na',
                violations: [],
            })),
            effects: [],
            errors: report.errors,
        };
    }
    // 先处理失败，再处理跳过：一份「既失败又标了 skipped」的报告**不能**被跳过分支
    // 静默吞掉 —— 失败必须变成用户看得见的警告。
    if (!report.ok) {
        for (const rule of report.rules) {
            if (rule.status !== 'fail') {
                continue;
            }
            for (const violation of rule.violations) {
                pushAnimationValidationWarning(slide, `动画静态校验失败：第 ${pageNumber} 页 ${rule.rule} ${violation.message}（修复建议：${violation.fixHint}）`);
            }
        }
        return report;
    }
    if (report.skipped) {
        return report;
    }
    pushAnimationValidationWarning(slide, `动画静态校验通过：第 ${pageNumber} 页 ${report.rules.length} 条规则全绿（效果 ${report.effects.length} 个）`);
    return report;
}
/** 拼写盘阶段的错误消息（**所有**违规项都列出来，不截断）。 */
function buildAnimationValidationError(slide, report) {
    const pageNumber = animationValidationPageNumber(slide);
    const items = [];
    for (const rule of report.rules) {
        if (rule.status !== 'fail') {
            continue;
        }
        for (const violation of rule.violations) {
            items.push(`  - ${rule.rule} ${violation.message}（修复建议：${violation.fixHint}）`);
        }
    }
    return `ERROR: write() error: 第 ${pageNumber} 页动画静态校验失败（${items.length} 项）：\n${items.join('\n')}`;
}
/**
 * Generates XML for the slide file (`ppt/slides/slide1.xml`)
 * @param {PresSlide} slide - the slide object to transform into XML
 * @return {string} XML
 */
function makeXmlSlide(slide) {
    const pageNumber = animationValidationPageNumber(slide);
    let slideXml;
    try {
        slideXml = renderSlideXml(slide);
    }
    catch (error) {
        // WR-01（05-11）：整页渲染的 catch **保留原位**，按错误的**来源**分流 ——
        //   - 动画渲染路径（buildSlideTimingXml 打过标记）⇒ 四层全留：
        //     写盘前缀 + 页码 + 「动画时序渲染失败」+ 原始原因；
        //   - 其它来源（超链接 / 形状 / 图表 / 媒体等非动画渲染失败）⇒ 三层：
        //     写盘前缀 + 页码 + 原始原因，**不带**「动画时序渲染失败」那半句。
        // 写盘前缀契约不变（`ERROR: write() error: `），引擎内部的
        // `ERROR: addAnimation() error: ` 前缀只留在 addAnimation() 自身。
        // 原始原因已经写进 message，`ErrorOptions.cause` 需要 ES2022 lib（本仓库 lib 不含）。
        // eslint-disable-next-line preserve-caught-error
        throw new Error(isAnimationRenderFailure(error)
            ? `ERROR: write() error: 第 ${pageNumber} 页动画时序渲染失败：${animationRenderCause(error)}`
            : `ERROR: write() error: 第 ${pageNumber} 页：${animationRenderCause(error)}`);
    }
    // 静态校验闸门：本页 `<p:timing>` 拼好之后校验（理由见上面的注释块）。
    const report = buildSlideValidationReport(slide, slideXml);
    if (!report.ok) {
        throw new Error(buildAnimationValidationError(slide, report));
    }
    return slideXml;
}
/**
 * 单页动画静态校验 —— 公开入口 `slide.validateAnimations()` 的实现。
 *
 * 与写盘闸门走同一条渲染路径（`renderSlideXml`）和同一套规则，
 * 所以「页级结论」与「写盘结论」永远一致（D-15）。
 *
 * 校验不通过**不抛错**：这里只返回报告，由调用方决定怎么处理；
 * 抛错只发生在写盘闸门（`makeXmlSlide`）上。
 *
 * @param {PresSlide} slide 待校验的页
 * @return {AnimationValidationReport} 本页的报告
 */
function validateSlideAnimations(slide) {
    const enabled = readAnimationValidationSwitch(slide);
    let slideXml;
    try {
        slideXml = renderSlideXml(slide);
    }
    catch (error) {
        // WR-01：渲染失败也必须返回报告（原因进 `errors`），绝不把异常抛给调用方。
        return applyAnimationValidation(slide, buildRenderFailureReport(slide, animationRenderCause(error)), enabled);
    }
    return buildSlideValidationReport(slide, slideXml);
}
/**
 * 渲染好的页 XML → 校验报告（写盘闸门与公开入口共用这一条）。
 *
 * @param {PresSlide} slide 所属的页
 * @param {string} slideXml 已经渲染好的页 XML
 * @return {AnimationValidationReport} 本页的报告
 */
function buildSlideValidationReport(slide, slideXml) {
    const report = validateAnimationTiming(slideXml, buildAnimationValidationContext(slide));
    return applyAnimationValidation(slide, report, readAnimationValidationSwitch(slide));
}
/**
 * Get text content of Notes from Slide
 * @param {PresSlide} slide - the slide object to transform into XML
 * @return {string} notes text
 */
function getNotesFromSlide(slide) {
    let notesText = '';
    slide._slideObjects.forEach((data) => {
        if (data._type === SLIDE_OBJECT_TYPES.notes) {
            notesText += data?.text && data.text[0] ? data.text[0].text : '';
        }
    });
    return notesText.replace(/\r*\n/g, CRLF);
}
/**
 * Generate XML for Notes Master (notesMaster1.xml)
 * @returns {string} XML
 */
function makeXmlNotesMaster() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}<p:notesMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id="2" name="Header Placeholder 1"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="hdr" sz="quarter"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="2971800" cy="458788"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr vert="horz" lIns="91440" tIns="45720" rIns="91440" bIns="45720" rtlCol="0"/><a:lstStyle><a:lvl1pPr algn="l"><a:defRPr sz="1200"/></a:lvl1pPr></a:lstStyle><a:p><a:endParaRPr lang="zh-CN" altLang="en-US"/></a:p></p:txBody></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Date Placeholder 2"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="dt" idx="1"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="3884613" y="0"/><a:ext cx="2971800" cy="458788"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr vert="horz" lIns="91440" tIns="45720" rIns="91440" bIns="45720" rtlCol="0"/><a:lstStyle><a:lvl1pPr algn="r"><a:defRPr sz="1200"/></a:lvl1pPr></a:lstStyle><a:p><a:fld id="{5282F153-3F37-0F45-9E97-73ACFA13230C}" type="datetimeFigureOut"><a:rPr lang="zh-CN" altLang="en-US"/><a:t>7/23/19</a:t></a:fld><a:endParaRPr lang="zh-CN" altLang="en-US"/></a:p></p:txBody></p:sp><p:sp><p:nvSpPr><p:cNvPr id="4" name="Slide Image Placeholder 3"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg" idx="2"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="685800" y="1143000"/><a:ext cx="5486400" cy="3086100"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln w="12700"><a:solidFill><a:prstClr val="black"/></a:solidFill></a:ln></p:spPr><p:txBody><a:bodyPr vert="horz" lIns="91440" tIns="45720" rIns="91440" bIns="45720" rtlCol="0" anchor="ctr"/><a:lstStyle/><a:p><a:endParaRPr lang="zh-CN" altLang="en-US"/></a:p></p:txBody></p:sp><p:sp><p:nvSpPr><p:cNvPr id="5" name="Notes Placeholder 4"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" sz="quarter" idx="3"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="685800" y="4400550"/><a:ext cx="5486400" cy="3600450"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr vert="horz" lIns="91440" tIns="45720" rIns="91440" bIns="45720" rtlCol="0"/><a:lstStyle/><a:p><a:pPr lvl="0"/><a:r><a:rPr lang="zh-CN" altLang="en-US"/><a:t>Click to edit Master text styles</a:t></a:r></a:p><a:p><a:pPr lvl="1"/><a:r><a:rPr lang="zh-CN" altLang="en-US"/><a:t>Second level</a:t></a:r></a:p><a:p><a:pPr lvl="2"/><a:r><a:rPr lang="zh-CN" altLang="en-US"/><a:t>Third level</a:t></a:r></a:p><a:p><a:pPr lvl="3"/><a:r><a:rPr lang="zh-CN" altLang="en-US"/><a:t>Fourth level</a:t></a:r></a:p><a:p><a:pPr lvl="4"/><a:r><a:rPr lang="zh-CN" altLang="en-US"/><a:t>Fifth level</a:t></a:r></a:p></p:txBody></p:sp><p:sp><p:nvSpPr><p:cNvPr id="6" name="Footer Placeholder 5"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="ftr" sz="quarter" idx="4"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="0" y="8685213"/><a:ext cx="2971800" cy="458787"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr vert="horz" lIns="91440" tIns="45720" rIns="91440" bIns="45720" rtlCol="0" anchor="b"/><a:lstStyle><a:lvl1pPr algn="l"><a:defRPr sz="1200"/></a:lvl1pPr></a:lstStyle><a:p><a:endParaRPr lang="zh-CN" altLang="en-US"/></a:p></p:txBody></p:sp><p:sp><p:nvSpPr><p:cNvPr id="7" name="Slide Number Placeholder 6"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldNum" sz="quarter" idx="5"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="3884613" y="8685213"/><a:ext cx="2971800" cy="458787"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr vert="horz" lIns="91440" tIns="45720" rIns="91440" bIns="45720" rtlCol="0" anchor="b"/><a:lstStyle><a:lvl1pPr algn="r"><a:defRPr sz="1200"/></a:lvl1pPr></a:lstStyle><a:p><a:fld id="{CE5E9CC1-C706-0F49-92D6-E571CC5EEA8F}" type="slidenum"><a:rPr lang="zh-CN" altLang="en-US"/><a:t>‹#›</a:t></a:fld><a:endParaRPr lang="zh-CN" altLang="en-US"/></a:p></p:txBody></p:sp></p:spTree><p:extLst><p:ext uri="{BB962C8B-B14F-4D97-AF65-F5344CB8AC3E}"><p14:creationId xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" val="1024086991"/></p:ext></p:extLst></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:notesStyle><a:lvl1pPr marL="0" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl1pPr><a:lvl2pPr marL="457200" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl2pPr><a:lvl3pPr marL="914400" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl3pPr><a:lvl4pPr marL="1371600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl4pPr><a:lvl5pPr marL="1828800" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl5pPr><a:lvl6pPr marL="2286000" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl6pPr><a:lvl7pPr marL="2743200" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl7pPr><a:lvl8pPr marL="3200400" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl8pPr><a:lvl9pPr marL="3657600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl9pPr></p:notesStyle></p:notesMaster>`;
}
/**
 * Creates Notes Slide (`ppt/notesSlides/notesSlide1.xml`)
 * @param {PresSlide} slide - the slide object to transform into XML
 * @return {string} XML
 */
function makeXmlNotesSlide(slide) {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}<p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image Placeholder 1"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes Placeholder 2"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="zh-CN" altLang="en-US" dirty="0"/><a:t>${encodeXmlEntities(getNotesFromSlide(slide))}</a:t></a:r><a:endParaRPr lang="zh-CN" altLang="en-US" dirty="0"/></a:p></p:txBody></p:sp><p:sp><p:nvSpPr><p:cNvPr id="4" name="Slide Number Placeholder 3"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldNum" sz="quarter" idx="10"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:fld id="${SLDNUMFLDID}" type="slidenum"><a:rPr lang="zh-CN" altLang="en-US"/><a:t>${slide._slideNum}</a:t></a:fld><a:endParaRPr lang="zh-CN" altLang="en-US"/></a:p></p:txBody></p:sp></p:spTree><p:extLst><p:ext uri="{BB962C8B-B14F-4D97-AF65-F5344CB8AC3E}"><p14:creationId xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" val="1024086991"/></p:ext></p:extLst></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>`;
}
/**
 * Generates the XML layout resource from a layout object
 * @param {SlideLayout} layout - slide layout (master)
 * @return {string} XML
 */
function makeXmlLayout(layout) {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
		<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" preserve="1">
		${slideObjectToXml(layout)}
		<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
}
/**
 * Creates Slide Master 1 (`ppt/slideMasters/slideMaster1.xml`)
 * @param {PresSlide} slide - slide object that represents master slide layout
 * @param {SlideLayout[]} layouts - slide layouts
 * @return {string} XML
 */
function makeXmlMaster(slide, layouts) {
    // NOTE: Pass layouts as static rels because they are not referenced any time
    const layoutDefs = layouts.map((_layoutDef, idx) => `<p:sldLayoutId id="${LAYOUT_IDX_SERIES_BASE + idx}" r:id="rId${slide._rels.length + idx + 1}"/>`);
    let strXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}`;
    strXml +=
        '<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">';
    strXml += slideObjectToXml(slide);
    strXml +=
        '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>';
    strXml += `<p:sldLayoutIdLst>${layoutDefs.join('')}</p:sldLayoutIdLst>`;
    strXml += '<p:hf sldNum="0" hdr="0" ftr="0" dt="0"/>';
    strXml +=
        '<p:txStyles>' +
            ' <p:titleStyle>' +
            '  <a:lvl1pPr algn="ctr" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPct val="0"/></a:spcBef><a:buNone/><a:defRPr sz="4400" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mj-lt"/><a:ea typeface="+mj-ea"/><a:cs typeface="+mj-cs"/></a:defRPr></a:lvl1pPr>' +
            ' </p:titleStyle>' +
            ' <p:bodyStyle>' +
            '  <a:lvl1pPr marL="342900" indent="-342900" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPct val="20000"/></a:spcBef><a:buFont typeface="Arial" pitchFamily="34" charset="0"/><a:buChar char="•"/><a:defRPr sz="3200" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl1pPr>' +
            '  <a:lvl2pPr marL="742950" indent="-285750" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPct val="20000"/></a:spcBef><a:buFont typeface="Arial" pitchFamily="34" charset="0"/><a:buChar char="–"/><a:defRPr sz="2800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl2pPr>' +
            '  <a:lvl3pPr marL="1143000" indent="-228600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPct val="20000"/></a:spcBef><a:buFont typeface="Arial" pitchFamily="34" charset="0"/><a:buChar char="•"/><a:defRPr sz="2400" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl3pPr>' +
            '  <a:lvl4pPr marL="1600200" indent="-228600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPct val="20000"/></a:spcBef><a:buFont typeface="Arial" pitchFamily="34" charset="0"/><a:buChar char="–"/><a:defRPr sz="2000" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl4pPr>' +
            '  <a:lvl5pPr marL="2057400" indent="-228600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPct val="20000"/></a:spcBef><a:buFont typeface="Arial" pitchFamily="34" charset="0"/><a:buChar char="»"/><a:defRPr sz="2000" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl5pPr>' +
            '  <a:lvl6pPr marL="2514600" indent="-228600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPct val="20000"/></a:spcBef><a:buFont typeface="Arial" pitchFamily="34" charset="0"/><a:buChar char="•"/><a:defRPr sz="2000" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl6pPr>' +
            '  <a:lvl7pPr marL="2971800" indent="-228600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPct val="20000"/></a:spcBef><a:buFont typeface="Arial" pitchFamily="34" charset="0"/><a:buChar char="•"/><a:defRPr sz="2000" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl7pPr>' +
            '  <a:lvl8pPr marL="3429000" indent="-228600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPct val="20000"/></a:spcBef><a:buFont typeface="Arial" pitchFamily="34" charset="0"/><a:buChar char="•"/><a:defRPr sz="2000" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl8pPr>' +
            '  <a:lvl9pPr marL="3886200" indent="-228600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:spcBef><a:spcPct val="20000"/></a:spcBef><a:buFont typeface="Arial" pitchFamily="34" charset="0"/><a:buChar char="•"/><a:defRPr sz="2000" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl9pPr>' +
            ' </p:bodyStyle>' +
            ' <p:otherStyle>' +
            '  <a:defPPr><a:defRPr lang="zh-CN" altLang="en-US"/></a:defPPr>' +
            '  <a:lvl1pPr marL="0" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl1pPr>' +
            '  <a:lvl2pPr marL="457200" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl2pPr>' +
            '  <a:lvl3pPr marL="914400" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl3pPr>' +
            '  <a:lvl4pPr marL="1371600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl4pPr>' +
            '  <a:lvl5pPr marL="1828800" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl5pPr>' +
            '  <a:lvl6pPr marL="2286000" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl6pPr>' +
            '  <a:lvl7pPr marL="2743200" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl7pPr>' +
            '  <a:lvl8pPr marL="3200400" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl8pPr>' +
            '  <a:lvl9pPr marL="3657600" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl9pPr>' +
            ' </p:otherStyle>' +
            '</p:txStyles>';
    strXml += '</p:sldMaster>';
    return strXml;
}
/**
 * Generates XML string for a slide layout relation file
 * @param {number} layoutNumber - 1-indexed number of a layout that relations are generated for
 * @param {SlideLayout[]} slideLayouts - Slide Layouts
 * @return {string} XML
 */
function makeXmlSlideLayoutRel(layoutNumber, slideLayouts) {
    return slideObjectRelationsToXml(slideLayouts[layoutNumber - 1], [
        {
            target: '../slideMasters/slideMaster1.xml',
            type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster',
        },
    ]);
}
/**
 * Creates `ppt/_rels/slide*.xml.rels`
 * @param {PresSlide[]} slides
 * @param {SlideLayout[]} slideLayouts - Slide Layout(s)
 * @param {number} `slideNumber` 1-indexed number of a layout that relations are generated for
 * @return {string} XML
 */
function makeXmlSlideRel(slides, slideLayouts, slideNumber) {
    return slideObjectRelationsToXml(slides[slideNumber - 1], [
        {
            target: `../slideLayouts/slideLayout${getLayoutIdxForSlide(slides, slideLayouts, slideNumber)}.xml`,
            type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout',
        },
        {
            target: `../notesSlides/notesSlide${slideNumber}.xml`,
            type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide',
        },
    ]);
}
/**
 * Generates XML string for a slide relation file.
 * @param {number} slideNumber - 1-indexed number of a layout that relations are generated for
 * @return {string} XML
 */
function makeXmlNotesSlideRel(slideNumber) {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
		<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
			<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster" Target="../notesMasters/notesMaster1.xml"/>
			<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="../slides/slide${slideNumber}.xml"/>
		</Relationships>`;
}
/**
 * Creates `ppt/slideMasters/_rels/slideMaster1.xml.rels`
 * @param {PresSlide} masterSlide - Slide object
 * @param {SlideLayout[]} slideLayouts - Slide Layouts
 * @return {string} XML
 */
function makeXmlMasterRel(masterSlide, slideLayouts) {
    const defaultRels = slideLayouts.map((_layoutDef, idx) => ({
        target: `../slideLayouts/slideLayout${idx + 1}.xml`,
        type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout',
    }));
    defaultRels.push({
        target: '../theme/theme1.xml',
        type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme',
    });
    return slideObjectRelationsToXml(masterSlide, defaultRels);
}
/**
 * Creates `ppt/notesMasters/_rels/notesMaster1.xml.rels`
 * @return {string} XML
 */
function makeXmlNotesMasterRel() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
		<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
		</Relationships>`;
}
/**
 * For the passed slide number, resolves name of a layout that is used for.
 * @param {PresSlide[]} slides - srray of slides
 * @param {SlideLayout[]} slideLayouts - array of slideLayouts
 * @param {number} slideNumber
 * @return {number} slide number
 */
function getLayoutIdxForSlide(slides, slideLayouts, slideNumber) {
    for (let i = 0; i < slideLayouts.length; i++) {
        if (slideLayouts[i]._name === slides[slideNumber - 1]._slideLayout._name) {
            return i + 1;
        }
    }
    // IMPORTANT: Return 1 (for `slideLayout1.xml`) when no def is found
    // So all objects are in Layout1 and every slide that references it uses this layout.
    return 1;
}
// XML-GEN: Last 5 functions create root /ppt files
/**
 * Creates `ppt/theme/theme1.xml`
 * @return {string} XML
 */
function makeXmlTheme(pres) {
    const majorFont = pres.theme?.headFontFace
        ? `<a:latin typeface="${pres.theme?.headFontFace}"/>`
        : '<a:latin typeface="Calibri Light" panose="020F0302020204030204"/>';
    const minorFont = pres.theme?.bodyFontFace
        ? `<a:latin typeface="${pres.theme?.bodyFontFace}"/>`
        : '<a:latin typeface="Calibri" panose="020F0502020204030204"/>';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Office Theme"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="Office"><a:majorFont>${majorFont}<a:ea typeface=""/><a:cs typeface=""/><a:font script="Jpan" typeface="游ゴシック Light"/><a:font script="Hang" typeface="맑은 고딕"/><a:font script="Hans" typeface="等线 Light"/><a:font script="Hant" typeface="新細明體"/><a:font script="Arab" typeface="Times New Roman"/><a:font script="Hebr" typeface="Times New Roman"/><a:font script="Thai" typeface="Angsana New"/><a:font script="Ethi" typeface="Nyala"/><a:font script="Beng" typeface="Vrinda"/><a:font script="Gujr" typeface="Shruti"/><a:font script="Khmr" typeface="MoolBoran"/><a:font script="Knda" typeface="Tunga"/><a:font script="Guru" typeface="Raavi"/><a:font script="Cans" typeface="Euphemia"/><a:font script="Cher" typeface="Plantagenet Cherokee"/><a:font script="Yiii" typeface="Microsoft Yi Baiti"/><a:font script="Tibt" typeface="Microsoft Himalaya"/><a:font script="Thaa" typeface="MV Boli"/><a:font script="Deva" typeface="Mangal"/><a:font script="Telu" typeface="Gautami"/><a:font script="Taml" typeface="Latha"/><a:font script="Syrc" typeface="Estrangelo Edessa"/><a:font script="Orya" typeface="Kalinga"/><a:font script="Mlym" typeface="Kartika"/><a:font script="Laoo" typeface="DokChampa"/><a:font script="Sinh" typeface="Iskoola Pota"/><a:font script="Mong" typeface="Mongolian Baiti"/><a:font script="Viet" typeface="Times New Roman"/><a:font script="Uigh" typeface="Microsoft Uighur"/><a:font script="Geor" typeface="Sylfaen"/><a:font script="Armn" typeface="Arial"/><a:font script="Bugi" typeface="Leelawadee UI"/><a:font script="Bopo" typeface="Microsoft JhengHei"/><a:font script="Java" typeface="Javanese Text"/><a:font script="Lisu" typeface="Segoe UI"/><a:font script="Mymr" typeface="Myanmar Text"/><a:font script="Nkoo" typeface="Ebrima"/><a:font script="Olck" typeface="Nirmala UI"/><a:font script="Osma" typeface="Ebrima"/><a:font script="Phag" typeface="Phagspa"/><a:font script="Syrn" typeface="Estrangelo Edessa"/><a:font script="Syrj" typeface="Estrangelo Edessa"/><a:font script="Syre" typeface="Estrangelo Edessa"/><a:font script="Sora" typeface="Nirmala UI"/><a:font script="Tale" typeface="Microsoft Tai Le"/><a:font script="Talu" typeface="Microsoft New Tai Lue"/><a:font script="Tfng" typeface="Ebrima"/></a:majorFont><a:minorFont>${minorFont}<a:ea typeface=""/><a:cs typeface=""/><a:font script="Jpan" typeface="游ゴシック"/><a:font script="Hang" typeface="맑은 고딕"/><a:font script="Hans" typeface="等线"/><a:font script="Hant" typeface="新細明體"/><a:font script="Arab" typeface="Arial"/><a:font script="Hebr" typeface="Arial"/><a:font script="Thai" typeface="Cordia New"/><a:font script="Ethi" typeface="Nyala"/><a:font script="Beng" typeface="Vrinda"/><a:font script="Gujr" typeface="Shruti"/><a:font script="Khmr" typeface="DaunPenh"/><a:font script="Knda" typeface="Tunga"/><a:font script="Guru" typeface="Raavi"/><a:font script="Cans" typeface="Euphemia"/><a:font script="Cher" typeface="Plantagenet Cherokee"/><a:font script="Yiii" typeface="Microsoft Yi Baiti"/><a:font script="Tibt" typeface="Microsoft Himalaya"/><a:font script="Thaa" typeface="MV Boli"/><a:font script="Deva" typeface="Mangal"/><a:font script="Telu" typeface="Gautami"/><a:font script="Taml" typeface="Latha"/><a:font script="Syrc" typeface="Estrangelo Edessa"/><a:font script="Orya" typeface="Kalinga"/><a:font script="Mlym" typeface="Kartika"/><a:font script="Laoo" typeface="DokChampa"/><a:font script="Sinh" typeface="Iskoola Pota"/><a:font script="Mong" typeface="Mongolian Baiti"/><a:font script="Viet" typeface="Arial"/><a:font script="Uigh" typeface="Microsoft Uighur"/><a:font script="Geor" typeface="Sylfaen"/><a:font script="Armn" typeface="Arial"/><a:font script="Bugi" typeface="Leelawadee UI"/><a:font script="Bopo" typeface="Microsoft JhengHei"/><a:font script="Java" typeface="Javanese Text"/><a:font script="Lisu" typeface="Segoe UI"/><a:font script="Mymr" typeface="Myanmar Text"/><a:font script="Nkoo" typeface="Ebrima"/><a:font script="Olck" typeface="Nirmala UI"/><a:font script="Osma" typeface="Ebrima"/><a:font script="Phag" typeface="Phagspa"/><a:font script="Syrn" typeface="Estrangelo Edessa"/><a:font script="Syrj" typeface="Estrangelo Edessa"/><a:font script="Syre" typeface="Estrangelo Edessa"/><a:font script="Sora" typeface="Nirmala UI"/><a:font script="Tale" typeface="Microsoft Tai Le"/><a:font script="Talu" typeface="Microsoft New Tai Lue"/><a:font script="Tfng" typeface="Ebrima"/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:lumMod val="110000"/><a:satMod val="105000"/><a:tint val="67000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:lumMod val="105000"/><a:satMod val="103000"/><a:tint val="73000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:lumMod val="105000"/><a:satMod val="109000"/><a:tint val="81000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:satMod val="103000"/><a:lumMod val="102000"/><a:tint val="94000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:satMod val="110000"/><a:lumMod val="100000"/><a:shade val="100000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:lumMod val="99000"/><a:satMod val="120000"/><a:shade val="78000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln><a:ln w="12700" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln><a:ln w="19050" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst><a:outerShdw blurRad="57150" dist="19050" dir="5400000" algn="ctr" rotWithShape="0"><a:srgbClr val="000000"><a:alpha val="63000"/></a:srgbClr></a:outerShdw></a:effectLst></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:tint val="95000"/><a:satMod val="170000"/></a:schemeClr></a:solidFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:tint val="93000"/><a:satMod val="150000"/><a:shade val="98000"/><a:lumMod val="102000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:tint val="98000"/><a:satMod val="130000"/><a:shade val="90000"/><a:lumMod val="103000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:shade val="63000"/><a:satMod val="120000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/><a:extLst><a:ext uri="{05A4C25C-085E-4340-85A3-A5531E510DB2}"><thm15:themeFamily xmlns:thm15="http://schemas.microsoft.com/office/thememl/2012/main" name="Office Theme" id="{62F939B6-93AF-4DB8-9C6B-D6C7DFDC589F}" vid="{4A3C46E8-61CC-4603-A589-7422A47A8E4A}"/></a:ext></a:extLst></a:theme>`;
}
/**
 * Create presentation file (`ppt/presentation.xml`)
 * @see https://docs.microsoft.com/en-us/office/open-xml/structure-of-a-presentationml-document
 * @see http://www.datypic.com/sc/ooxml/t-p_CT_Presentation.html
 * @param {IPresentationProps} pres - presentation
 * @return {string} XML
 */
function makeXmlPresentation(pres) {
    let strXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}` +
        '<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
        `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" ${pres.rtlMode ? 'rtl="1"' : ''} saveSubsetFonts="1" autoCompressPictures="0">`;
    // STEP 1: Add slide master (SPEC: tag 1 under <presentation>)
    strXml += '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>';
    // STEP 2: Add all Slides (SPEC: tag 3 under <presentation>)
    strXml += '<p:sldIdLst>';
    pres.slides.forEach((slide) => (strXml += `<p:sldId id="${slide._slideId}" r:id="rId${slide._rId}"/>`));
    strXml += '</p:sldIdLst>';
    // STEP 3: Add Notes Master (SPEC: tag 2 under <presentation>)
    // (NOTE: length+2 is from `presentation.xml.rels` func (since we have to match this rId, we just use same logic))
    // IMPORTANT: In this order (matches PPT2019) PPT will give corruption message on open!
    // IMPORTANT: Placing this before `<p:sldIdLst>` causes warning in modern powerpoint!
    // IMPORTANT: Presentations open without warning Without this line, however, the pres isnt preview in Finder anymore or viewable in iOS!
    strXml += `<p:notesMasterIdLst><p:notesMasterId r:id="rId${pres.slides.length + 2}"/></p:notesMasterIdLst>`;
    // STEP 4: Add sizes
    strXml += `<p:sldSz cx="${pres.presLayout.width}" cy="${pres.presLayout.height}"/>`;
    strXml += `<p:notesSz cx="${pres.presLayout.height}" cy="${pres.presLayout.width}"/>`;
    // STEP 5: Add text styles
    strXml += '<p:defaultTextStyle>';
    for (let idy = 1; idy < 10; idy++) {
        strXml +=
            `<a:lvl${idy}pPr marL="${(idy - 1) * 457200}" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1">` +
                '<a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/>' +
                `</a:defRPr></a:lvl${idy}pPr>`;
    }
    strXml += '</p:defaultTextStyle>';
    // STEP 6: Add Sections (if any)
    if (pres.sections && pres.sections.length > 0) {
        strXml += '<p:extLst><p:ext uri="{521415D9-36F7-43E2-AB2F-B90AF26B5E84}">';
        strXml +=
            '<p14:sectionLst xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main">';
        pres.sections.forEach((sect) => {
            strXml += `<p14:section name="${encodeXmlEntities(sect.title)}" id="{${getUuid('xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx')}}"><p14:sldIdLst>`;
            sect._slides.forEach((slide) => (strXml += `<p14:sldId id="${slide._slideId}"/>`));
            strXml += '</p14:sldIdLst></p14:section>';
        });
        strXml += '</p14:sectionLst></p:ext>';
        strXml +=
            '<p:ext uri="{EFAFB233-063F-42B5-8137-9DF3F51BA10A}"><p15:sldGuideLst xmlns:p15="http://schemas.microsoft.com/office/powerpoint/2012/main"/></p:ext>';
        strXml += '</p:extLst>';
    }
    // Done
    strXml += '</p:presentation>';
    return strXml;
}
/**
 * Create `ppt/presProps.xml`
 * @return {string} XML
 */
function makeXmlPresProps() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}<p:presentationPr xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>`;
}
/**
 * Create `ppt/tableStyles.xml`
 * @see: http://openxmldeveloper.org/discussions/formats/f/13/p/2398/8107.aspx
 * @return {string} XML
 */
function makeXmlTableStyles() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}<a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>`;
}
/**
 * Creates `ppt/viewProps.xml`
 * @return {string} XML
 */
function makeXmlViewProps() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}<p:viewPr xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:normalViewPr horzBarState="maximized"><p:restoredLeft sz="15611"/><p:restoredTop sz="94610"/></p:normalViewPr><p:slideViewPr><p:cSldViewPr snapToGrid="0" snapToObjects="1"><p:cViewPr varScale="1"><p:scale><a:sx n="136" d="100"/><a:sy n="136" d="100"/></p:scale><p:origin x="216" y="312"/></p:cViewPr><p:guideLst/></p:cSldViewPr></p:slideViewPr><p:notesTextViewPr><p:cViewPr><p:scale><a:sx n="1" d="1"/><a:sy n="1" d="1"/></p:scale><p:origin x="0" y="0"/></p:cViewPr></p:notesTextViewPr><p:gridSpacing cx="76200" cy="76200"/></p:viewPr>`;
}

/**
 * PptxGenJS: Slide Class
 */
class Slide {
    constructor(params) {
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
    set bkgd(value) {
        this._bkgd = value;
        if (!this._background?.color) {
            this._background || (this._background = {});
            if (typeof value === 'string')
                this._background.color = value;
        }
    }
    get bkgd() {
        return this._bkgd;
    }
    set background(props) {
        this._background = props;
        // Add background (image data/path must be captured before `exportPresentation()` is called)
        if (props)
            addBackgroundDefinition(props, this);
    }
    get background() {
        return this._background;
    }
    set color(value) {
        this._color = value;
    }
    get color() {
        return this._color;
    }
    set hidden(value) {
        this._hidden = value;
    }
    get hidden() {
        return this._hidden;
    }
    /**
     * 自定义 ID，供后端实现动画使用
     * @type {string}
     */
    set id(value) {
        this._id = value;
    }
    get id() {
        return this._id;
    }
    /**
     * @type {SlideNumberProps}
     */
    set slideNumber(value) {
        // NOTE: Slide Numbers: In order for Slide Numbers to function they need to be in all 3 files: master/layout/slide
        this._slideNumberProps = value;
        this._setSlideNum(value);
    }
    get slideNumber() {
        return this._slideNumberProps;
    }
    get newAutoPagedSlides() {
        return this._newAutoPagedSlides;
    }
    /**
     * Add chart to Slide
     * @param {CHART_NAME|IChartMulti[]} type - chart type
     * @param {object[]} data - data object
     * @param {IChartOpts} options - chart options
     * @return {Slide} this Slide
     */
    addChart(type, data, options) {
        // FUTURE: TODO-VERSION-4: Remove first arg - only take data and opts, with "type" required on opts
        // Set `_type` on IChartOptsLib as its what is used as object is passed around
        const optionsWithType = options || {};
        optionsWithType._type = type;
        addChartDefinition(this, type, data, options);
        return this;
    }
    /**
     * Add image to Slide
     * @param {ImageProps} options - image options
     * @return {Slide} this Slide
     */
    addImage(options) {
        addImageDefinition(this, options);
        return this;
    }
    /**
     * Add media (audio/video) to Slide
     * @param {MediaProps} options - media options
     * @return {Slide} this Slide
     */
    addMedia(options) {
        addMediaDefinition(this, options);
        return this;
    }
    /**
     * Add speaker notes to Slide
     * @docs https://gitbrent.github.io/PptxGenJS/docs/speaker-notes.html
     * @param {string} notes - notes to add to slide
     * @return {Slide} this Slide
     */
    addNotes(notes) {
        addNotesDefinition(this, notes);
        return this;
    }
    /**
     * Add shape to Slide
     * @param {SHAPE_NAME} shapeName - shape name
     * @param {ShapeProps} options - shape options
     * @return {Slide} this Slide
     */
    addShape(shapeName, options) {
        // NOTE: As of v3.1.0, <script> users are passing the old shape object from the shapes file (orig to the project)
        // But React/TypeScript users are passing the shapeName from an enum, which is a simple string, so lets cast
        // <script./> => `pptx.shapes.RECTANGLE` [string] "rect" ... shapeName['name'] = 'rect'
        // TypeScript => `pptxgen.shapes.RECTANGLE` [string] "rect" ... shapeName = 'rect'
        // let shapeNameDecode = typeof shapeName === 'object' && shapeName['name'] ? shapeName['name'] : shapeName
        addShapeDefinition(this, shapeName, options);
        return this;
    }
    /**
     * Add table to Slide
     * @param {TableRow[]} tableRows - table rows
     * @param {TableProps} options - table options
     * @return {Slide} this Slide
     */
    addTable(tableRows, options) {
        // FUTURE: we pass `this` - we dont need to pass layouts - they can be read from this!
        this._newAutoPagedSlides = addTableDefinition(this, tableRows, options, this._slideLayout, this._presLayout, this.addSlide, this.getSlide);
        return this;
    }
    /**
     * Add text to Slide
     * @param {string|TextProps[]} text - text string or complex object
     * @param {TextPropsOptions} options - text options
     * @return {Slide} this Slide
     */
    addText(text, options) {
        const textParam = typeof text === 'string' || typeof text === 'number' ? [{ text, options }] : text;
        addTextDefinition(this, textParam, options, false);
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
    addAnimation(elId, config) {
        assertAnimationTargetId(elId, 'addAnimation');
        // 校验用「未拆分」的条目：引擎对配置数组的错误文案（第 N 项不是对象）要原样保留。
        // 宿主是**占位**的 —— 真正的 elId → spid 解析推迟到写盘（D-05）。
        const pending = { elId, config: config };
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
    genXmlAnimation(elId, config) {
        // 收集区里同 elId 覆盖、不同 elId 追加（口径决定）。
        const entries = splitAnimationEntries(elId, config);
        const prospective = replaceAnimationEntries(this._animationEntries, elId, entries);
        // 先校验、后产出（GEN-01）：校验用「未拆分」的条目（保留引擎对配置数组的原文错误），
        // 且**只校验本次调用自己的条目** —— 目标 ID → spid 按真实页面解析（旧入口的既有
        // 口径：本调用给的目标必须当下就在页面上）。收集区里更早的条目不再重复解析，
        // 否则一条被 addAnimation 合法延迟解析的目标会牵连到无关的后续调用（REVIEW WR-03）。
        const pending = { elId, config: config };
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
    getAnimationWarnings() {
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
    validateAnimations() {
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
    validateAnimationEntries(entries, api, checkFill, host) {
        preparePageEffects(host, entries, api);
        if (!checkFill)
            return;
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
function assertAnimationTargetId(elId, api) {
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
function assertAnimationFill(config, api) {
    const fill = config.fill;
    if (fill === undefined || fill === null)
        return;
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
function splitAnimationEntries(elId, config) {
    const list = Array.isArray(config) ? config : [config];
    const entries = [];
    for (const item of list) {
        const own = item && typeof item === 'object' ? item.elId : undefined;
        const target = typeof own === 'string' && own.length > 0 ? own : elId;
        entries.push({ elId: target, config: item });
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
function replaceAnimationEntries(entries, elId, replacement) {
    const targets = new Set([elId]);
    for (const entry of replacement)
        targets.add(entry.elId);
    const next = [];
    let replaced = false;
    for (const item of entries) {
        if (targets.has(item.elId)) {
            if (!replaced) {
                for (const entry of replacement)
                    next.push(entry);
                replaced = true;
            }
            continue;
        }
        next.push(item);
    }
    if (!replaced) {
        for (const entry of replacement)
            next.push(entry);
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
function stubSlideObjects(entries) {
    const ids = [];
    for (const entry of entries) {
        if (typeof entry.elId === 'string' && entry.elId.length > 0 && ids.indexOf(entry.elId) === -1) {
            ids.push(entry.elId);
        }
    }
    return ids.map((id) => ({ _type: 'text', options: { id } }));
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
function animationRenderHost(host, entries) {
    const real = (host && host._slideObjects) || [];
    const present = [];
    for (const obj of real) {
        const id = obj && obj.options ? obj.options.id : undefined;
        if (typeof id === 'string' && id.length > 0)
            present.push(id);
    }
    const missing = [];
    const seen = [];
    for (const entry of entries) {
        const id = entry.elId;
        if (typeof id === 'string' &&
            id.length > 0 &&
            present.indexOf(id) === -1 &&
            seen.indexOf(id) === -1) {
            seen.push(id);
            missing.push(entry);
        }
    }
    if (missing.length === 0)
        return host;
    return { _slideObjects: real.concat(stubSlideObjects(missing)) };
}

/**
 * PptxGenJS: Chart Generation
 */
/**
 * Based on passed data, creates Excel Worksheet that is used as a data source for a chart.
 * @param {ISlideRelChart} chartObject - chart object
 * @param {JSZip} zip - file that the resulting XLSX should be added to
 * @return {Promise} promise of generating the XLSX file
 */
async function createExcelWorksheet(chartObject, zip) {
    const { data } = chartObject;
    return await new Promise((resolve, reject) => {
        const zipExcel = new JSZip__default["default"]();
        const intBubbleCols = (data.length - 1) * 2 + 1; // 1 for "X-Values", then 2 for every Y-Axis
        const IS_MULTI_CAT_AXES = data[0]?.labels?.length > 1;
        // A: Add folders
        zipExcel.folder('_rels');
        zipExcel.folder('docProps');
        zipExcel.folder('xl/_rels');
        zipExcel.folder('xl/tables');
        zipExcel.folder('xl/theme');
        zipExcel.folder('xl/worksheets');
        zipExcel.folder('xl/worksheets/_rels');
        // B: Add core contents
        {
            zipExcel.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
                '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
                '  <Default Extension="xml" ContentType="application/xml"/>' +
                '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
                '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
                '  <Override PartName="/xl/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' +
                '  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
                '  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>' +
                '  <Override PartName="/xl/tables/table1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>' +
                '  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
                '  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
                '</Types>\n');
            zipExcel.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
                '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
                '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
                '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
                '</Relationships>\n');
            zipExcel.file('docProps/app.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
                '<Application>Microsoft Macintosh Excel</Application>' +
                '<DocSecurity>0</DocSecurity>' +
                '<ScaleCrop>false</ScaleCrop>' +
                '<HeadingPairs><vt:vector size="2" baseType="variant"><vt:variant><vt:lpstr>Worksheets</vt:lpstr></vt:variant><vt:variant><vt:i4>1</vt:i4></vt:variant></vt:vector></HeadingPairs>' +
                '<TitlesOfParts><vt:vector size="1" baseType="lpstr"><vt:lpstr>Sheet1</vt:lpstr></vt:vector></TitlesOfParts>' +
                '<Company></Company><LinksUpToDate>false</LinksUpToDate><SharedDoc>false</SharedDoc><HyperlinksChanged>false</HyperlinksChanged><AppVersion>16.0300</AppVersion>' +
                '</Properties>\n');
            zipExcel.file('docProps/core.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">` +
                `<dc:creator>PptxGenJS</dc:creator>` +
                `<cp:lastModifiedBy>PptxGenJS</cp:lastModifiedBy>` +
                `<dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString()}</dcterms:created>` +
                `<dcterms:modified xsi:type="dcterms:W3CDTF">${new Date().toISOString()}</dcterms:modified>` +
                `</cp:coreProperties>`);
            zipExcel.file('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
                '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
                '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>' +
                '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
                '<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>' +
                '</Relationships>');
            zipExcel.file('xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="0" formatCode="General"/></numFmts><fonts count="4"><font><sz val="9"/><color indexed="8"/><name val="Geneva"/></font><font><sz val="9"/><color indexed="8"/><name val="Geneva"/></font><font><sz val="10"/><color indexed="8"/><name val="Geneva"/></font><font><sz val="18"/><color indexed="8"/>' +
                '<name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><dxfs count="0"/><tableStyles count="0"/><colors><indexedColors><rgbColor rgb="ff000000"/><rgbColor rgb="ffffffff"/><rgbColor rgb="ffff0000"/><rgbColor rgb="ff00ff00"/><rgbColor rgb="ff0000ff"/>' +
                '<rgbColor rgb="ffffff00"/><rgbColor rgb="ffff00ff"/><rgbColor rgb="ff00ffff"/><rgbColor rgb="ff000000"/><rgbColor rgb="ffffffff"/><rgbColor rgb="ff878787"/><rgbColor rgb="fff9f9f9"/></indexedColors></colors></styleSheet>\n');
            zipExcel.file('xl/theme/theme1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Office Theme"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri Light" panose="020F0302020204030204"/><a:ea typeface=""/><a:cs typeface=""/><a:font script="Jpan" typeface="Yu Gothic Light"/><a:font script="Hang" typeface="맑은 고딕"/><a:font script="Hans" typeface="DengXian Light"/><a:font script="Hant" typeface="新細明體"/><a:font script="Arab" typeface="Times New Roman"/><a:font script="Hebr" typeface="Times New Roman"/><a:font script="Thai" typeface="Tahoma"/><a:font script="Ethi" typeface="Nyala"/><a:font script="Beng" typeface="Vrinda"/><a:font script="Gujr" typeface="Shruti"/><a:font script="Khmr" typeface="MoolBoran"/><a:font script="Knda" typeface="Tunga"/><a:font script="Guru" typeface="Raavi"/><a:font script="Cans" typeface="Euphemia"/><a:font script="Cher" typeface="Plantagenet Cherokee"/><a:font script="Yiii" typeface="Microsoft Yi Baiti"/><a:font script="Tibt" typeface="Microsoft Himalaya"/><a:font script="Thaa" typeface="MV Boli"/><a:font script="Deva" typeface="Mangal"/><a:font script="Telu" typeface="Gautami"/><a:font script="Taml" typeface="Latha"/><a:font script="Syrc" typeface="Estrangelo Edessa"/><a:font script="Orya" typeface="Kalinga"/><a:font script="Mlym" typeface="Kartika"/><a:font script="Laoo" typeface="DokChampa"/><a:font script="Sinh" typeface="Iskoola Pota"/><a:font script="Mong" typeface="Mongolian Baiti"/><a:font script="Viet" typeface="Times New Roman"/><a:font script="Uigh" typeface="Microsoft Uighur"/><a:font script="Geor" typeface="Sylfaen"/></a:majorFont><a:minorFont><a:latin typeface="Calibri" panose="020F0502020204030204"/><a:ea typeface=""/><a:cs typeface=""/><a:font script="Jpan" typeface="Yu Gothic"/><a:font script="Hang" typeface="맑은 고딕"/><a:font script="Hans" typeface="DengXian"/><a:font script="Hant" typeface="新細明體"/><a:font script="Arab" typeface="Arial"/><a:font script="Hebr" typeface="Arial"/><a:font script="Thai" typeface="Tahoma"/><a:font script="Ethi" typeface="Nyala"/><a:font script="Beng" typeface="Vrinda"/><a:font script="Gujr" typeface="Shruti"/><a:font script="Khmr" typeface="DaunPenh"/><a:font script="Knda" typeface="Tunga"/><a:font script="Guru" typeface="Raavi"/><a:font script="Cans" typeface="Euphemia"/><a:font script="Cher" typeface="Plantagenet Cherokee"/><a:font script="Yiii" typeface="Microsoft Yi Baiti"/><a:font script="Tibt" typeface="Microsoft Himalaya"/><a:font script="Thaa" typeface="MV Boli"/><a:font script="Deva" typeface="Mangal"/><a:font script="Telu" typeface="Gautami"/><a:font script="Taml" typeface="Latha"/><a:font script="Syrc" typeface="Estrangelo Edessa"/><a:font script="Orya" typeface="Kalinga"/><a:font script="Mlym" typeface="Kartika"/><a:font script="Laoo" typeface="DokChampa"/><a:font script="Sinh" typeface="Iskoola Pota"/><a:font script="Mong" typeface="Mongolian Baiti"/><a:font script="Viet" typeface="Arial"/><a:font script="Uigh" typeface="Microsoft Uighur"/><a:font script="Geor" typeface="Sylfaen"/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:lumMod val="110000"/><a:satMod val="105000"/><a:tint val="67000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:lumMod val="105000"/><a:satMod val="103000"/><a:tint val="73000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:lumMod val="105000"/><a:satMod val="109000"/><a:tint val="81000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:satMod val="103000"/><a:lumMod val="102000"/><a:tint val="94000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:satMod val="110000"/><a:lumMod val="100000"/><a:shade val="100000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:lumMod val="99000"/><a:satMod val="120000"/><a:shade val="78000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln><a:ln w="12700" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln><a:ln w="19050" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst><a:outerShdw blurRad="57150" dist="19050" dir="5400000" algn="ctr" rotWithShape="0"><a:srgbClr val="000000"><a:alpha val="63000"/></a:srgbClr></a:outerShdw></a:effectLst></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"><a:tint val="95000"/><a:satMod val="170000"/></a:schemeClr></a:solidFill><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="phClr"><a:tint val="93000"/><a:satMod val="150000"/><a:shade val="98000"/><a:lumMod val="102000"/></a:schemeClr></a:gs><a:gs pos="50000"><a:schemeClr val="phClr"><a:tint val="98000"/><a:satMod val="130000"/><a:shade val="90000"/><a:lumMod val="103000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="phClr"><a:shade val="63000"/><a:satMod val="120000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/><a:extLst><a:ext uri="{05A4C25C-085E-4340-85A3-A5531E510DB2}"><thm15:themeFamily xmlns:thm15="http://schemas.microsoft.com/office/thememl/2012/main" name="Office Theme" id="{62F939B6-93AF-4DB8-9C6B-D6C7DFDC589F}" vid="{4A3C46E8-61CC-4603-A589-7422A47A8E4A}"/></a:ext></a:extLst></a:theme>');
            zipExcel.file('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
                '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="x15" xmlns:x15="http://schemas.microsoft.com/office/spreadsheetml/2010/11/main">' +
                '<fileVersion appName="xl" lastEdited="7" lowestEdited="6" rupBuild="10507"/>' +
                '<workbookPr/>' +
                '<bookViews><workbookView xWindow="0" yWindow="500" windowWidth="20960" windowHeight="15960"/></bookViews>' +
                '<sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>' +
                '<calcPr calcId="0" concurrentCalc="0"/>' +
                '</workbook>\n');
            zipExcel.file('xl/worksheets/_rels/sheet1.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
                '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/table" Target="../tables/table1.xml"/>' +
                '</Relationships>\n');
        }
        // sharedStrings.xml
        {
            // A: Start XML
            let strSharedStrings = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
            if (chartObject.opts._type === CHART_TYPE.BUBBLE ||
                chartObject.opts._type === CHART_TYPE.BUBBLE3D) {
                strSharedStrings += `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${intBubbleCols}" uniqueCount="${intBubbleCols}">`;
            }
            else if (chartObject.opts._type === CHART_TYPE.SCATTER) {
                strSharedStrings += `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${data.length}" uniqueCount="${data.length}">`;
            }
            else if (IS_MULTI_CAT_AXES) {
                let totCount = data.length;
                for (const arrLabel of data[0].labels) {
                    totCount += arrLabel.filter((label) => label !== '').length;
                }
                strSharedStrings += `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${totCount}" uniqueCount="${totCount}">`;
                strSharedStrings += '<si><t/></si>';
            }
            else {
                // series names + all labels of one series + number of label groups (data.labels.length) of one series (i.e. how many times the blank string is used)
                const totCount = data.length + data[0].labels.length * data[0].labels[0].length + data[0].labels.length;
                // series names + labels of one series + blank string (same for all label groups)
                const unqCount = data.length + data[0].labels.length * data[0].labels[0].length + 1;
                // start `sst`
                strSharedStrings += `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${totCount}" uniqueCount="${unqCount}">`;
                // B: Add 'blank' for A1, B1, ..., of every label group inside data[n].labels
                strSharedStrings += '<si><t xml:space="preserve"></t></si>';
            }
            // C: Add `name`/Series
            if (chartObject.opts._type === CHART_TYPE.BUBBLE ||
                chartObject.opts._type === CHART_TYPE.BUBBLE3D) {
                data.forEach((objData, idx) => {
                    if (idx === 0)
                        strSharedStrings += '<si><t>X-Axis</t></si>';
                    else {
                        strSharedStrings += `<si><t>${encodeXmlEntities(objData.name || `Y-Axis${idx}`)}</t></si>`;
                        strSharedStrings += `<si><t>${encodeXmlEntities(`Size${idx}`)}</t></si>`;
                    }
                });
            }
            else {
                data.forEach((objData) => {
                    strSharedStrings += `<si><t>${encodeXmlEntities((objData.name || ' ').replace('X-Axis', 'X-Values'))}</t></si>`;
                });
            }
            // D: Add `labels`/Categories
            if (chartObject.opts._type !== CHART_TYPE.BUBBLE &&
                chartObject.opts._type !== CHART_TYPE.BUBBLE3D &&
                chartObject.opts._type !== CHART_TYPE.SCATTER) {
                // Use forEach backwards & check for '' to support multi-cat axes
                data[0].labels
                    .slice()
                    .reverse()
                    .forEach((labelsGroup) => {
                    labelsGroup
                        .filter((label) => label && label !== '')
                        .forEach((label) => {
                        strSharedStrings += `<si><t>${encodeXmlEntities(label)}</t></si>`;
                    });
                });
            }
            // DONE:
            strSharedStrings += '</sst>\n';
            zipExcel.file('xl/sharedStrings.xml', strSharedStrings);
        }
        // tables/table1.xml
        {
            let strTableXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
            if (chartObject.opts._type === CHART_TYPE.BUBBLE ||
                chartObject.opts._type === CHART_TYPE.BUBBLE3D) {
                strTableXml += `<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="1" name="Table1" displayName="Table1" ref="A1:${getExcelColName(intBubbleCols)}${intBubbleCols}" totalsRowShown="0">`;
                strTableXml += `<tableColumns count="${intBubbleCols}">`;
                let idxColLtr = 1;
                data.forEach((obj, idx) => {
                    if (idx === 0) {
                        strTableXml += `<tableColumn id="${idx + 1}" name="X-Values"/>`;
                    }
                    else {
                        strTableXml += `<tableColumn id="${idx + idxColLtr}" name="${obj.name}"/>`;
                        idxColLtr++;
                        strTableXml += `<tableColumn id="${idx + idxColLtr}" name="Size${idx}"/>`;
                    }
                });
            }
            else if (chartObject.opts._type === CHART_TYPE.SCATTER) {
                strTableXml += `<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="1" name="Table1" displayName="Table1" ref="A1:${getExcelColName(data.length)}${data[0].values.length + 1}" totalsRowShown="0">`;
                strTableXml += `<tableColumns count="${data.length}">`;
                data.forEach((_obj, idx) => {
                    strTableXml += `<tableColumn id="${idx + 1}" name="${idx === 0 ? 'X-Values' : 'Y-Value '}${idx}"/>`;
                });
            }
            else {
                strTableXml += `<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="1" name="Table1" displayName="Table1" ref="A1:${getExcelColName(data.length + data[0].labels.length)}${data[0].labels[0].length + 1}'" totalsRowShown="0">`;
                strTableXml += `<tableColumns count="${data.length + data[0].labels.length}">`;
                data[0].labels.forEach((_labelsGroup, idx) => {
                    strTableXml += `<tableColumn id="${idx + 1}" name="Column${idx + 1}"/>`;
                });
                data.forEach((obj, idx) => {
                    strTableXml += `<tableColumn id="${idx + data[0].labels.length + 1}" name="${encodeXmlEntities(obj.name)}"/>`;
                });
            }
            strTableXml += '</tableColumns>';
            strTableXml +=
                '<tableStyleInfo showFirstColumn="0" showLastColumn="0" showRowStripes="1" showColumnStripes="0"/>';
            strTableXml += '</table>';
            zipExcel.file('xl/tables/table1.xml', strTableXml);
        }
        // worksheets/sheet1.xml
        {
            let strSheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
            strSheetXml +=
                '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="x14ac" xmlns:x14ac="http://schemas.microsoft.com/office/spreadsheetml/2009/9/ac">';
            if (chartObject.opts._type === CHART_TYPE.BUBBLE ||
                chartObject.opts._type === CHART_TYPE.BUBBLE3D) {
                strSheetXml += `<dimension ref="A1:${getExcelColName(intBubbleCols)}${data[0].values.length + 1}"/>`;
            }
            else if (chartObject.opts._type === CHART_TYPE.SCATTER) {
                strSheetXml += `<dimension ref="A1:${getExcelColName(data.length)}${data[0].values.length + 1}"/>`;
            }
            else {
                strSheetXml += `<dimension ref="A1:${getExcelColName(data.length + 1)}${data[0].values.length + 1}"/>`;
            }
            strSheetXml +=
                '<sheetViews><sheetView tabSelected="1" workbookViewId="0"><selection activeCell="B1" sqref="B1"/></sheetView></sheetViews>';
            strSheetXml += '<sheetFormatPr baseColWidth="10" defaultRowHeight="16"/>';
            if (chartObject.opts._type === CHART_TYPE.BUBBLE ||
                chartObject.opts._type === CHART_TYPE.BUBBLE3D) {
                // UNUSED: strSheetXml += `<cols><col min="1" max="${data.length}" width="11" customWidth="1" /></cols>`
                /* EX: INPUT: `data`
                        [
                            { name:'X-Axis'  , values:[10,11,12,13,14,15,16,17,18,19,20] },
                            { name:'Y-Axis 1', values:[ 1, 6, 7, 8, 9], sizes:[ 4, 5, 6, 7, 8] },
                            { name:'Y-Axis 2', values:[33,32,42,53,63], sizes:[11,12,13,14,15] }
                        ];
                        */
                /* EX: OUTPUT: bubbleChart Worksheet:
                            -|----A-----|------B-----|------C-----|------D-----|------E-----|
                            1| X-Values | Y-Values 1 | Y-Sizes 1  | Y-Values 2 | Y-Sizes 2  |
                            2|    11    |     22     |      4     |     33     |      8     |
                            -|----------|------------|------------|------------|------------|
                        */
                strSheetXml += '<sheetData>';
                // A: Create header row first (NOTE: Start at index=1 as headers cols start with 'B')
                strSheetXml += `<row r="1" spans="1:${intBubbleCols}">`;
                strSheetXml += '<c r="A1" t="s"><v>0</v></c>';
                for (let idx = 1; idx < intBubbleCols; idx++) {
                    strSheetXml += `<c r="${getExcelColName(idx + 1)}1" t="s"><v>${idx}</v></c>`; // NOTE: add `t="s"` for label cols!
                }
                strSheetXml += '</row>';
                // B: Add row for each X-Axis value (Y-Axis* value is optional)
                data[0].values.forEach((val, idx) => {
                    // Leading col is reserved for the 'X-Axis' value, so hard-code it, then loop over col values
                    strSheetXml += `<row r="${idx + 2}" spans="1:${intBubbleCols}">`;
                    strSheetXml += `<c r="A${idx + 2}"><v>${val}</v></c>`;
                    // Add Y-Axis 1->N (idy=0 = Xaxis)
                    let idxColLtr = 2;
                    for (let idy = 1; idy < data.length; idy++) {
                        // y-value
                        strSheetXml += `<c r="${getExcelColName(idxColLtr)}${idx + 2}"><v>${data[idy].values[idx] || ''}</v></c>`;
                        idxColLtr++;
                        // y-size
                        strSheetXml += `<c r="${getExcelColName(idxColLtr)}${idx + 2}"><v>${data[idy].sizes[idx] || ''}</v></c>`;
                        idxColLtr++;
                    }
                    strSheetXml += '</row>';
                });
            }
            else if (chartObject.opts._type === CHART_TYPE.SCATTER) {
                /* UNUSED:
                            strSheetXml += '<cols>'
                            strSheetXml += '<col min="1" max="' + data.length + '" width="11" customWidth="1" />'
                            //data.forEach((obj,idx)=>{ strSheetXml += '<col min="'+(idx+1)+'" max="'+(idx+1)+'" width="11" customWidth="1" />' });
                            strSheetXml += '</cols>'
                        */
                /* EX: INPUT: `data`
                            [
                                { name:'X-AxisA', values:[ 1, 2, 3, 4, 5] },
                                { name:'Y-AxisB', values:[ 2,22,42,52,62] },
                                { name:'Y-AxisC', values:[ 3,33,43,53,63] }
                            ];
                        */
                /* EX: OUTPUT: sheet1.xml:
                            -|----A----|----B----|----C----|
                            1| X-AxisA | Y-AxisB | Y-AxisC |
                            2|    1    |    2    |    3    |
                            -|---------|---------|---------|
                        */
                strSheetXml += '<sheetData>';
                // A: Create header row first (every `name` row provided)
                strSheetXml += `<row r="1" spans="1:${data.length}">`;
                for (let idx = 0; idx < data.length; idx++) {
                    strSheetXml += `<c r="${getExcelColName(idx + 1)}1" t="s"><v>${idx}</v></c>`; // NOTE: add `t="s"` for label cols!
                }
                strSheetXml += '</row>';
                // B: Add row for each X-Axis value (Y-Axis* value is optional)
                for (let idx = 0; idx < data[0].values.length; idx++) {
                    const val = data[0].values[idx];
                    strSheetXml += `<row r="${idx + 2}" spans="1:${data.length}">`;
                    strSheetXml += `<c r="A${idx + 2}"><v>${val}</v></c>`;
                    for (let idy = 1; idy < data.length; idy++) {
                        strSheetXml += `<c r="${getExcelColName(idy + 1)}${idx + 2}"><v>${data[idy].values[idx] || data[idy].values[idx] === 0 ? data[idy].values[idx] : ''}</v></c>`;
                    }
                    strSheetXml += '</row>';
                }
            }
            else {
                // strSheetXml += '<cols><col min="1" max="1" width="11" customWidth="1" /></cols>'
                strSheetXml += '<sheetData>';
                /* EX: INPUT: `data`
                            [
                                { name:'Red', labels:['Jan..May-17'], values:[11,13,14,15,16] },
                                { name:'Amb', labels:['Jan..May-17'], values:[22, 6, 7, 8, 9] },
                                { name:'Grn', labels:['Jan..May-17'], values:[33,32,42,53,63] }
                            ];
                        */
                /* EX: OUTPUT: lineChart Worksheet:
                            -|---A---|--B--|--C--|--D--|
                            1|       | Red | Amb | Grn |
                            2|Jan-17 |   11|   22|   33|
                            3|Feb-17 |   55|   43|   70|
                            4|Mar-17 |   56|  143|   99|
                            5|Apr-17 |   65|    3|  120|
                            6|May-17 |   75|   93|  170|
                            -|-------|-----|-----|-----|
                        */
                if (!IS_MULTI_CAT_AXES) {
                    // A: Create header row first
                    strSheetXml += `<row r="1" spans="1:${data.length + data[0].labels.length}">`;
                    data[0].labels.forEach((_labelsGroup, idx) => {
                        strSheetXml += `<c r="${getExcelColName(idx + 1)}1" t="s"><v>0</v></c>`;
                    });
                    for (let idx = 0; idx < data.length; idx++) {
                        strSheetXml += `<c r="${getExcelColName(idx + 1 + data[0].labels.length)}1" t="s"><v>${idx + 1}</v></c>`; // NOTE: use `t="s"` for label cols!
                    }
                    strSheetXml += '</row>';
                    // B: Add data row(s) for each category
                    data[0].labels[0].forEach((_cat, idx) => {
                        strSheetXml += `<row r="${idx + 2}" spans="1:${data.length + data[0].labels.length}">`;
                        // Leading cols are reserved for the label groups
                        for (let idx2 = data[0].labels.length - 1; idx2 >= 0; idx2--) {
                            strSheetXml += `<c r="${getExcelColName(data[0].labels.length - idx2)}${idx + 2}" t="s">`;
                            strSheetXml += `<v>${data.length + idx + 1}</v>`;
                            strSheetXml += '</c>';
                        }
                        for (let idy = 0; idy < data.length; idy++) {
                            strSheetXml += `<c r="${getExcelColName(data[0].labels.length + idy + 1)}${idx + 2}"><v>${data[idy].values[idx] || ''}</v></c>`;
                        }
                        strSheetXml += '</row>';
                    });
                }
                else {
                    // A: create header row
                    strSheetXml += `<row r="1" spans="1:${data.length + data[0].labels.length}">`;
                    for (let idx = 0; idx < data[0].labels.length; idx++) {
                        strSheetXml += `<c r="${getExcelColName(idx + 1)}1" t="s"><v>0</v></c>`;
                    }
                    for (let idx = data[0].labels.length - 1; idx < data.length + data[0].labels.length - 1; idx++) {
                        strSheetXml += `<c r="${getExcelColName(idx + data[0].labels.length)}1" t="s"><v>${idx}</v></c>`; // NOTE: use `t="s"` for label cols!
                    }
                    strSheetXml += '</row>';
                    // FIXME: 20220524 (v3.11.0)
                    /**
                     * @example INPUT
                     * const LABELS = [
                     *   ["Gear", "Berg", "Motr", "Swch", "Plug", "Cord", "Pump", "Leak", "Seal"],
                     *   ["Mech", "", "", "Elec", "", "", "Hydr", "", ""],
                     * ];
                     * const arrDataRegions = [
                     *   { name: "West", labels: LABELS, values: [11, 8, 3, 0, 11, 3, 0, 0, 0] },
                     *   { name: "Ctrl", labels: LABELS, values: [0, 11, 6, 19, 12, 5, 0, 0, 0] },
                     *   { name: "East", labels: LABELS, values: [0, 3, 2, 0, 0, 0, 4, 3, 1] },
                     * ];
                     */
                    /**
                     * @example OUTPUT EXCEL SHEET
                     * |/|---A--|---B--|---C--|---D--|---E--|
                     * |1|      |      | West | Ctrl | East |
                     * |2| Mech | Gear |  ##  |  ##  |  ##  |
                     * |3|      | Brng |  ##  |  ##  |  ##  |
                     * |4|      | Motr |  ##  |  ##  |  ##  |
                     * |5| Elec | Swch |  ##  |  ##  |  ##  |
                     * |6|      | Plug |  ##  |  ##  |  ##  |
                     * |7|      | Cord |  ##  |  ##  |  ##  |
                     * |8| Hydr | Pump |  ##  |  ##  |  ##  |
                     * |9|      | Leak |  ##  |  ##  |  ##  |
                     *|10|      | Seal |  ##  |  ##  |  ##  |
                     */
                    /**
                     * @example OUTPUT EXCEL SHEET XML
                     * <row r="1" spans="1:5">
                     *   <c r="A1" t="s"><v>0</v></c>
                     *   <c r="B1" t="s"><v>0</v></c>
                     *   <c r="C1" t="s"><v>1</v></c>
                     *   <c r="D1" t="s"><v>2</v></c>
                     *   <c r="E1" t="s"><v>3</v></c>
                     * </row>
                     * <row r="2" spans="1:5">
                     *   <c r="A2" t="s"><v>4</v></c>
                     *   <c r="B2" t="s"><v>7</v></c>
                     *   <c r="C2"      ><v>###</v></c>
                     * </row>
                     * <row r="3" spans="1:5">
                     *   <c r="A3" />
                     *   <c r="B3" t="s"><v>8</v></c>
                     *   <c r="C3"      ><v>###</v></c>
                     * </row>
                     */
                    /**
                     * @example SHARED-STRINGS
                     * 1=West, 2=Ctrl, 3=East, 4=Mech, 5=Elec, 6=Mydr, 7=Gear, 8=Brng, [...], 15=Seal
                     */
                    // B: Add data row(s) for each category
                    /**
                     * const LABELS = [
                     *   ["Gear", "Berg", "Motr", "Swch", "Plug", "Cord", "Pump", "Leak", "Seal"],
                     *   ["Mech",     "",     "", "Elec",     "",     "", "Hydr",     "",     ""],
                     *   ["2010",     "",     "",     "",     "",     "",     "",     "",     ""],
                     * ];
                     */
                    const TOT_SER = data.length;
                    const TOT_CAT = data[0].labels[0].length;
                    const TOT_LVL = data[0].labels.length;
                    // Iterate across labels/cats as these are the <row>'s
                    for (let idx = 0; idx < TOT_CAT; idx++) {
                        // A: start row
                        strSheetXml += `<row r="${idx + 2}" spans="1:${TOT_SER + TOT_LVL}">`;
                        // WIP: FIXME:
                        // B: add a col for each label/cat
                        let totLabels = TOT_SER;
                        const revLabelGroups = data[0].labels.slice().reverse();
                        for (const [idy, labelsGroup] of revLabelGroups.entries()) {
                            /**
                             * const LABELS_REVERSED = [
                             *   ["Mech",     "",     "", "Elec",     "",     "", "Hydr",     "",     ""],
                             *   ["Gear", "Berg", "Motr", "Swch", "Plug", "Cord", "Pump", "Leak", "Seal"],
                             * ];
                             */
                            const colLabel = labelsGroup[idx];
                            if (colLabel) {
                                const totGrpLbls = idy === 0
                                    ? 1
                                    : revLabelGroups[idy - 1].filter((label) => label && label !== '').length; // get unique label so we can add to get proper shared-string #
                                totLabels += totGrpLbls;
                                strSheetXml += `<c r="${getExcelColName(idx + 1 + idy)}${idx + 2}" t="s"><v>${totLabels}</v></c>`;
                            }
                        }
                        // WIP: FIXME:
                        // C: add a col for each data value
                        for (let idy = 0; idy < TOT_SER; idy++) {
                            strSheetXml += `<c r="${getExcelColName(TOT_LVL + idy + 1)}${idx + 2}"><v>${data[idy].values[idx] || 0}</v></c>`;
                        }
                        // D: Done
                        strSheetXml += '</row>';
                    }
                    // void(strSheetXml) // WIP: CHECK:
                    // void(`---CHECK ABOVE---------------------`)
                }
            }
            strSheetXml += '</sheetData>';
            /* FIXME: support multi-level
                  if (IS_MULTI_CAT_AXES) {
                      strSheetXml += '<mergeCells count="3">'
                      strSheetXml += ' <mergeCell ref="A2:A4"/>'
                      strSheetXml += ' <mergeCell ref="A10:A12"/>'
                      strSheetXml += ' <mergeCell ref="A5:A9"/>'
                      strSheetXml += '</mergeCells>'
                  }
                  */
            strSheetXml +=
                '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>';
            // Link the `table1.xml` file to define an actual Table in Excel
            // NOTE: This only works with scatter charts - all others give a "cannot find linked file" error
            // ....: Since we dont need the table anyway (chart data can be edited/range selected, etc.), just dont use this
            // ....: Leaving this so nobody foolishly attempts to add this in the future
            // strSheetXml += '<tableParts count="1"><tablePart r:id="rId1"/></tableParts>'
            strSheetXml += '</worksheet>\n';
            zipExcel.file('xl/worksheets/sheet1.xml', strSheetXml);
        }
        // C: Add XLSX to PPTX export
        zipExcel
            .generateAsync({ type: 'base64' })
            .then((content) => {
            // 1: Create the embedded Excel worksheet with labels and data
            zip.file(`ppt/embeddings/Microsoft_Excel_Worksheet${chartObject.globalId}.xlsx`, content, {
                base64: true,
            });
            // 2: Create the chart.xml and rel files
            zip.file(`ppt/charts/_rels/${chartObject.fileName}.rels`, '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
                `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/package" Target="../embeddings/Microsoft_Excel_Worksheet${chartObject.globalId}.xlsx"/>` +
                '</Relationships>');
            zip.file(`ppt/charts/${chartObject.fileName}`, makeXmlCharts(chartObject));
            // 3: Done
            resolve('');
        })
            .catch((strErr) => {
            reject(strErr);
        });
    });
}
/**
 * Main entry point method for create charts
 * @see: http://www.datypic.com/sc/ooxml/s-dml-chart.xsd.html
 * @param {ISlideRelChart} rel - chart object
 * @return {string} XML
 */
function makeXmlCharts(rel) {
    let strXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    let usesSecondaryValAxis = false;
    // STEP 1: Create chart
    {
        // CHARTSPACE: BEGIN vvv
        strXml +=
            '<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">';
        strXml += '<c:date1904 val="0"/>'; // ppt defaults to 1904 dates, excel to 1900
        strXml += `<c:roundedCorners val="${rel.opts.chartArea.roundedCorners ? '1' : '0'}"/>`;
        strXml += '<c:chart>';
        // OPTION: Title
        if (rel.opts.showTitle) {
            strXml += genXmlTitle({
                title: rel.opts.title || 'Chart Title',
                color: rel.opts.titleColor,
                fontFace: rel.opts.titleFontFace,
                fontSize: rel.opts.titleFontSize || DEF_FONT_TITLE_SIZE,
                titleAlign: rel.opts.titleAlign,
                titleBold: rel.opts.titleBold,
                titlePos: rel.opts.titlePos,
                titleRotate: rel.opts.titleRotate,
            }, rel.opts.x, rel.opts.y);
            strXml += '<c:autoTitleDeleted val="0"/>';
        }
        else {
            // NOTE: Add autoTitleDeleted tag in else to prevent default creation of chart title even when showTitle is set to false
            strXml += '<c:autoTitleDeleted val="1"/>';
        }
        /** Add 3D view tag
         * @see: https://c-rex.net/projects/samples/ooxml/e1/Part4/OOXML_P4_DOCX_perspective_topic_ID0E6BUQB.html
         */
        if (rel.opts._type === CHART_TYPE.BAR3D) {
            strXml += `<c:view3D><c:rotX val="${rel.opts.v3DRotX}"/><c:rotY val="${rel.opts.v3DRotY}"/><c:rAngAx val="${!rel.opts.v3DRAngAx ? 0 : 1}"/><c:perspective val="${rel.opts.v3DPerspective}"/></c:view3D>`;
        }
        strXml += '<c:plotArea>';
        // IMPORTANT: Dont specify layout to enable auto-fit: PPT does a great job maximizing space with all 4 TRBL locations
        if (rel.opts.layout) {
            strXml += '<c:layout>';
            strXml += ' <c:manualLayout>';
            strXml += '  <c:layoutTarget val="inner" />';
            strXml += '  <c:xMode val="edge" />';
            strXml += '  <c:yMode val="edge" />';
            strXml += `  <c:x val="${rel.opts.layout.x || 0}" />`;
            strXml += `  <c:y val="${rel.opts.layout.y || 0}" />`;
            strXml += `  <c:w val="${rel.opts.layout.w || 1}" />`;
            strXml += `  <c:h val="${rel.opts.layout.h || 1}" />`;
            strXml += ' </c:manualLayout>';
            strXml += '</c:layout>';
        }
        else {
            strXml += '<c:layout/>';
        }
    }
    // A: Create Chart XML -----------------------------------------------------------
    if (Array.isArray(rel.opts._type)) {
        rel.opts._type.forEach((type) => {
            // TODO: FIXME: theres `options` on chart rels??
            const options = { ...rel.opts, ...type.options };
            // let options: IChartOptsLib = { type: type.type, }
            const valAxisId = options.secondaryValAxis ? AXIS_ID_VALUE_SECONDARY : AXIS_ID_VALUE_PRIMARY;
            const catAxisId = options.secondaryCatAxis
                ? AXIS_ID_CATEGORY_SECONDARY
                : AXIS_ID_CATEGORY_PRIMARY;
            usesSecondaryValAxis || (usesSecondaryValAxis = options.secondaryValAxis);
            strXml += makeChartType(type.type, type.data, options, valAxisId, catAxisId);
        });
    }
    else {
        strXml += makeChartType(rel.opts._type, rel.data, rel.opts, AXIS_ID_VALUE_PRIMARY, AXIS_ID_CATEGORY_PRIMARY);
    }
    // B: Axes -----------------------------------------------------------
    if (rel.opts._type !== CHART_TYPE.PIE && rel.opts._type !== CHART_TYPE.DOUGHNUT) {
        // Param check
        if (rel.opts.valAxes && rel.opts.valAxes.length > 1 && !usesSecondaryValAxis) {
            throw new Error('Secondary axis must be used by one of the multiple charts');
        }
        if (rel.opts.catAxes) {
            if (!rel.opts.valAxes || rel.opts.valAxes.length !== rel.opts.catAxes.length) {
                throw new Error('There must be the same number of value and category axes.');
            }
            strXml += makeCatAxis({ ...rel.opts, ...rel.opts.catAxes[0] }, AXIS_ID_CATEGORY_PRIMARY, AXIS_ID_VALUE_PRIMARY);
        }
        else {
            strXml += makeCatAxis(rel.opts, AXIS_ID_CATEGORY_PRIMARY, AXIS_ID_VALUE_PRIMARY);
        }
        if (rel.opts.valAxes) {
            strXml += makeValAxis({ ...rel.opts, ...rel.opts.valAxes[0] }, AXIS_ID_VALUE_PRIMARY);
            if (rel.opts.valAxes[1]) {
                strXml += makeValAxis({ ...rel.opts, ...rel.opts.valAxes[1] }, AXIS_ID_VALUE_SECONDARY);
            }
        }
        else {
            strXml += makeValAxis(rel.opts, AXIS_ID_VALUE_PRIMARY);
            // Add series axis for 3D bar
            if (rel.opts._type === CHART_TYPE.BAR3D) {
                strXml += makeSerAxis(rel.opts, AXIS_ID_SERIES_PRIMARY, AXIS_ID_VALUE_PRIMARY);
            }
        }
        // Combo Charts: Add secondary axes after all vals
        if (rel.opts?.catAxes && rel.opts?.catAxes[1]) {
            strXml += makeCatAxis({ ...rel.opts, ...rel.opts.catAxes[1] }, AXIS_ID_CATEGORY_SECONDARY, AXIS_ID_VALUE_SECONDARY);
        }
    }
    // C: Chart Properties and plotArea Options: Border, Data Table, Fill, Legend
    {
        // NOTE: DataTable goes between '</c:valAx>' and '<c:spPr>'
        if (rel.opts.showDataTable) {
            strXml += '<c:dTable>';
            strXml += `  <c:showHorzBorder val="${!rel.opts.showDataTableHorzBorder ? 0 : 1}"/>`;
            strXml += `  <c:showVertBorder val="${!rel.opts.showDataTableVertBorder ? 0 : 1}"/>`;
            strXml += `  <c:showOutline    val="${!rel.opts.showDataTableOutline ? 0 : 1}"/>`;
            strXml += `  <c:showKeys       val="${!rel.opts.showDataTableKeys ? 0 : 1}"/>`;
            strXml += '  <c:spPr>';
            strXml += '    <a:noFill/>';
            strXml +=
                '    <a:ln w="9525" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="tx1"><a:lumMod val="15000"/><a:lumOff val="85000"/></a:schemeClr></a:solidFill><a:round/></a:ln>';
            strXml += '    <a:effectLst/>';
            strXml += '  </c:spPr>';
            strXml += '  <c:txPr>';
            strXml +=
                '   <a:bodyPr rot="0" spcFirstLastPara="1" vertOverflow="ellipsis" vert="horz" wrap="square" anchor="ctr" anchorCtr="1"/>';
            strXml += '   <a:lstStyle/>';
            strXml += '   <a:p>';
            strXml += '     <a:pPr rtl="0">';
            strXml += `       <a:defRPr sz="${Math.round((rel.opts.dataTableFontSize || DEF_FONT_SIZE) * 100)}" b="0" i="0" u="none" strike="noStrike" kern="1200" baseline="0">`;
            strXml +=
                '         <a:solidFill><a:schemeClr val="tx1"><a:lumMod val="65000"/><a:lumOff val="35000"/></a:schemeClr></a:solidFill>';
            strXml += '         <a:latin typeface="+mn-lt"/>';
            strXml += '         <a:ea typeface="+mn-ea"/>';
            strXml += '         <a:cs typeface="+mn-cs"/>';
            strXml += '       </a:defRPr>';
            strXml += '     </a:pPr>';
            strXml += '    <a:endParaRPr lang="zh-CN" altLang="en-US"/>';
            strXml += '   </a:p>';
            strXml += ' </c:txPr>';
            strXml += '</c:dTable>';
        }
        strXml += '  <c:spPr>';
        // OPTION: Fill
        strXml += rel.opts.plotArea.fill?.color
            ? genXmlColorSelection(rel.opts.plotArea.fill)
            : '<a:noFill/>';
        // OPTION: Border
        strXml += rel.opts.plotArea.border
            ? `<a:ln w="${valToPts(rel.opts.plotArea.border.pt)}" cap="flat">${genXmlColorSelection(rel.opts.plotArea.border.color)}</a:ln>`
            : '<a:ln><a:noFill/></a:ln>';
        // Close shapeProp/plotArea before Legend
        strXml += '    <a:effectLst/>';
        strXml += '  </c:spPr>';
        strXml += '</c:plotArea>';
        // OPTION: Legend
        // IMPORTANT: Dont specify layout to enable auto-fit: PPT does a great job maximizing space with all 4 TRBL locations
        if (rel.opts.showLegend) {
            strXml += '<c:legend>';
            strXml += `<c:legendPos val="${rel.opts.legendPos}"/>`;
            // strXml += '<c:layout/>'
            strXml += '<c:overlay val="0"/>';
            if (rel.opts.legendFontFace || rel.opts.legendFontSize || rel.opts.legendColor) {
                strXml += '<c:txPr>';
                strXml += '  <a:bodyPr/>';
                strXml += '  <a:lstStyle/>';
                strXml += '  <a:p>';
                strXml += '    <a:pPr>';
                strXml += rel.opts.legendFontSize
                    ? `<a:defRPr sz="${Math.round(Number(rel.opts.legendFontSize) * 100)}">`
                    : '<a:defRPr>';
                if (rel.opts.legendColor)
                    strXml += genXmlColorSelection(rel.opts.legendColor);
                if (rel.opts.legendFontFace) {
                    strXml += `<a:latin typeface="${rel.opts.legendFontFace}"/>`;
                }
                if (rel.opts.legendFontFace) {
                    strXml += `<a:cs    typeface="${rel.opts.legendFontFace}"/>`;
                }
                strXml += '      </a:defRPr>';
                strXml += '    </a:pPr>';
                strXml += '    <a:endParaRPr lang="zh-CN" altLang="en-US"/>';
                strXml += '  </a:p>';
                strXml += '</c:txPr>';
            }
            strXml += '</c:legend>';
        }
    }
    strXml += '  <c:plotVisOnly val="1"/>';
    strXml += `  <c:dispBlanksAs val="${rel.opts.displayBlanksAs}"/>`;
    if (rel.opts._type === CHART_TYPE.SCATTER)
        strXml += '<c:showDLblsOverMax val="1"/>';
    strXml += '</c:chart>';
    // D: CHARTSPACE SHAPE PROPS
    strXml += '<c:spPr>';
    strXml += rel.opts.chartArea.fill?.color
        ? genXmlColorSelection(rel.opts.chartArea.fill)
        : '<a:noFill/>';
    strXml += rel.opts.chartArea.border
        ? `<a:ln w="${valToPts(rel.opts.chartArea.border.pt)}" cap="flat">${genXmlColorSelection(rel.opts.chartArea.border.color)}</a:ln>`
        : '<a:ln><a:noFill/></a:ln>';
    strXml += '  <a:effectLst/>';
    strXml += '</c:spPr>';
    // E: DATA (Add relID)
    strXml += '<c:externalData r:id="rId1"><c:autoUpdate val="0"/></c:externalData>';
    // LAST: chartSpace end
    strXml += '</c:chartSpace>';
    return strXml;
}
/**
 * Create XML string for any given chart type
 * @param {CHART_NAME} chartType chart type name
 * @param {IOptsChartData[]} data chart data
 * @param {IChartOptsLib} opts chart options
 * @param {string} valAxisId chart val axis id
 * @param {string} catAxisId chart cat axis id
 * @param {boolean} isMultiTypeChart is this a mutli-type chart?
 * @example 'bubble' returns <c:bubbleChart></c>
 * @example '<c:lineChart>'
 * @return {string} XML chart
 */
function makeChartType(chartType, data, opts, valAxisId, catAxisId, _isMultiTypeChart) {
    // NOTE: "Chart Range" (as shown in "select Chart Area dialog") is calculated.
    // ....: Ensure each X/Y Axis/Col has same row height (esp. applicable to XY Scatter where X can often be larger than Y's)
    let colorIndex = -1; // Maintain the color index by region
    let idxColLtr = 1;
    let optsChartData = null;
    let strXml = '';
    switch (chartType) {
        case CHART_TYPE.AREA:
        case CHART_TYPE.BAR:
        case CHART_TYPE.BAR3D:
        case CHART_TYPE.LINE:
        case CHART_TYPE.RADAR:
            // 1: Start Chart
            strXml += `<c:${chartType}Chart>`;
            if (chartType === CHART_TYPE.AREA && opts.barGrouping === 'stacked') {
                strXml += `<c:grouping val="${opts.barGrouping}"/>`;
            }
            if (chartType === CHART_TYPE.BAR || chartType === CHART_TYPE.BAR3D) {
                strXml += `<c:barDir val="${opts.barDir}"/>`;
                strXml += `<c:grouping val="${opts.barGrouping || 'clustered'}"/>`;
            }
            if (chartType === CHART_TYPE.RADAR) {
                strXml += `<c:radarStyle val="${opts.radarStyle}"/>`;
            }
            strXml += '<c:varyColors val="0"/>';
            // 2: "Series" block for every data row
            /* EX1:
                      data: [
                       {
                         name: 'Region 1',
                         labels: [['April', 'May', 'June', 'July']],
                         values: [17, 26, 53, 96]
                       },
                       {
                         name: 'Region 2',
                         labels: [['April', 'May', 'June', 'July']],
                         values: [55, 43, 70, 58]
                       }
                      ]
                  */
            /* EX2:
                      data: [
                       {
                         name: 'Region 1',
                         labels: [
                             ['April', 'May', 'June', 'April', 'May', 'June'],
                             ['2020',     '',     '', '2021',     '',     '']
                         ],
                         values: [17, 26, 53, 96, 40, 33]
                       },
                       {
                         name: 'Region 2',
                         labels: [
                             ['April', 'May', 'June', 'April', 'May', 'June'],
                             ['2020',     '',     '', '2021',     '',     '']
                         ],
                         values: [55, 43, 70, 58, 78, 63]
                       }
                      ]
                   */
            data.forEach((obj) => {
                colorIndex++;
                strXml += '<c:ser>';
                strXml += `  <c:idx val="${obj._dataIndex}"/><c:order val="${obj._dataIndex}"/>`;
                strXml += '  <c:tx>';
                strXml += '    <c:strRef>';
                strXml += `      <c:f>Sheet1!$${getExcelColName(obj._dataIndex + obj.labels.length + 1)}$1</c:f>`;
                strXml += `      <c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${encodeXmlEntities(obj.name)}</c:v></c:pt></c:strCache>`;
                strXml += '    </c:strRef>';
                strXml += '  </c:tx>';
                // Fill and Border
                // TODO: CURRENT: Pull#727
                // TODO: let seriesColor = obj.color ? obj.color : opts.chartColors ? opts.chartColors[colorIndex % opts.chartColors.length] : null
                const seriesColor = opts.chartColors
                    ? opts.chartColors[colorIndex % opts.chartColors.length]
                    : null;
                strXml += '  <c:spPr>';
                if (seriesColor === 'transparent') {
                    strXml += '<a:noFill/>';
                }
                else if (opts.chartColorsOpacity) {
                    strXml += `<a:solidFill>${createColorElement(seriesColor, `<a:alpha val="${Math.round(opts.chartColorsOpacity * 1000)}"/>`)}</a:solidFill>`;
                }
                else {
                    strXml += `<a:solidFill>${createColorElement(seriesColor)}</a:solidFill>`;
                }
                if (chartType === CHART_TYPE.LINE || chartType === CHART_TYPE.RADAR) {
                    if (opts.lineSize === 0) {
                        strXml += '<a:ln><a:noFill/></a:ln>';
                    }
                    else {
                        strXml += `<a:ln w="${valToPts(opts.lineSize)}" cap="${createLineCap(opts.lineCap)}"><a:solidFill>${createColorElement(seriesColor)}</a:solidFill>`;
                        strXml += `<a:prstDash val="${opts.lineDash || 'solid'}"/><a:round/></a:ln>`;
                    }
                }
                else if (opts.dataBorder) {
                    strXml += `<a:ln w="${valToPts(opts.dataBorder.pt)}" cap="${createLineCap(opts.lineCap)}"><a:solidFill>${createColorElement(opts.dataBorder.color)}</a:solidFill><a:prstDash val="solid"/><a:round/></a:ln>`;
                }
                strXml += createShadowElement(opts.shadow, DEF_SHAPE_SHADOW);
                strXml += '  </c:spPr>';
                strXml += '  <c:invertIfNegative val="0"/>';
                // Data Labels per series
                // NOTE: [20190117] Adding these to RADAR chart causes unrecoverable corruption!
                if (chartType !== CHART_TYPE.RADAR) {
                    strXml += '<c:dLbls>';
                    strXml += `<c:numFmt formatCode="${encodeXmlEntities(opts.dataLabelFormatCode) || 'General'}" sourceLinked="0"/>`;
                    if (opts.dataLabelBkgrdColors) {
                        strXml += `<c:spPr><a:solidFill>${createColorElement(seriesColor)}</a:solidFill></c:spPr>`;
                    }
                    strXml += '<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr>';
                    strXml += `<a:defRPr b="${opts.dataLabelFontBold ? 1 : 0}" i="${opts.dataLabelFontItalic ? 1 : 0}" strike="noStrike" sz="${Math.round((opts.dataLabelFontSize || DEF_FONT_SIZE) * 100)}" u="none">`;
                    strXml += `<a:solidFill>${createColorElement(opts.dataLabelColor || DEF_FONT_COLOR)}</a:solidFill>`;
                    strXml += `<a:latin typeface="${opts.dataLabelFontFace || 'Arial'}"/>`;
                    strXml += '</a:defRPr></a:pPr></a:p></c:txPr>';
                    if (opts.dataLabelPosition)
                        strXml += `<c:dLblPos val="${opts.dataLabelPosition}"/>`;
                    strXml += '<c:showLegendKey val="0"/>';
                    strXml += `<c:showVal val="${opts.showValue ? '1' : '0'}"/>`;
                    strXml += `<c:showCatName val="0"/><c:showSerName val="${opts.showSerName ? '1' : '0'}"/><c:showPercent val="0"/><c:showBubbleSize val="0"/>`;
                    strXml += `<c:showLeaderLines val="${opts.showLeaderLines ? '1' : '0'}"/>`;
                    strXml += '</c:dLbls>';
                }
                // 'c:marker' tag: `lineDataSymbol`
                if (chartType === CHART_TYPE.LINE || chartType === CHART_TYPE.RADAR) {
                    strXml += '<c:marker>';
                    strXml += `  <c:symbol val="${opts.lineDataSymbol}"/>`;
                    if (opts.lineDataSymbolSize)
                        strXml += `<c:size val="${opts.lineDataSymbolSize}"/>`; // Defaults to "auto" otherwise (but this is usually too small, so there is a default)
                    strXml += '  <c:spPr>';
                    strXml += `    <a:solidFill>${createColorElement(opts.chartColors[obj._dataIndex + 1 > opts.chartColors.length ? Math.floor(Math.random() * opts.chartColors.length) : obj._dataIndex])}</a:solidFill>`;
                    strXml += `    <a:ln w="${opts.lineDataSymbolLineSize}" cap="flat"><a:solidFill>${createColorElement(opts.lineDataSymbolLineColor || seriesColor)}</a:solidFill><a:prstDash val="solid"/><a:round/></a:ln>`;
                    strXml += '    <a:effectLst/>';
                    strXml += '  </c:spPr>';
                    strXml += '</c:marker>';
                }
                // Allow users with a single data set to pass their own array of colors (check for this using != ours)
                // Color chart bars various colors when >1 color
                // NOTE: `<c:dPt>` created with various colors will change PPT legend by design so each dataPt/color is an legend item!
                if ((chartType === CHART_TYPE.BAR || chartType === CHART_TYPE.BAR3D) &&
                    data.length === 1 &&
                    ((opts.chartColors &&
                        opts.chartColors !== BARCHART_COLORS &&
                        opts.chartColors.length > 1) ||
                        opts.invertedColors?.length)) {
                    // Series Data Point colors
                    obj.values.forEach((value, index) => {
                        const arrColors = value < 0
                            ? opts.invertedColors || opts.chartColors || BARCHART_COLORS
                            : opts.chartColors || [];
                        strXml += '  <c:dPt>';
                        strXml += `    <c:idx val="${index}"/>`;
                        strXml += '      <c:invertIfNegative val="0"/>';
                        strXml += '    <c:bubble3D val="0"/>';
                        strXml += '    <c:spPr>';
                        if (opts.lineSize === 0) {
                            strXml += '<a:ln><a:noFill/></a:ln>';
                        }
                        else if (chartType === CHART_TYPE.BAR) {
                            strXml += '<a:solidFill>';
                            strXml += `  <a:srgbClr val="${arrColors[index % arrColors.length]}"/>`;
                            strXml += '</a:solidFill>';
                        }
                        else {
                            strXml += '<a:ln>';
                            strXml += '  <a:solidFill>';
                            strXml += `   <a:srgbClr val="${arrColors[index % arrColors.length]}"/>`;
                            strXml += '  </a:solidFill>';
                            strXml += '</a:ln>';
                        }
                        strXml += createShadowElement(opts.shadow, DEF_SHAPE_SHADOW);
                        strXml += '    </c:spPr>';
                        strXml += '  </c:dPt>';
                    });
                }
                // 2: "Categories"
                {
                    strXml += '<c:cat>';
                    if (opts.catLabelFormatCode) {
                        // Use 'numRef' as catLabelFormatCode implies that we are expecting numbers here
                        strXml += '  <c:numRef>';
                        strXml += `    <c:f>Sheet1!$A$2:$A$${obj.labels[0].length + 1}</c:f>`;
                        strXml += '    <c:numCache>';
                        strXml += `      <c:formatCode>${opts.catLabelFormatCode || 'General'}</c:formatCode>`;
                        strXml += `      <c:ptCount val="${obj.labels[0].length}"/>`;
                        obj.labels[0].forEach((label, idx) => (strXml += `<c:pt idx="${idx}"><c:v>${encodeXmlEntities(label)}</c:v></c:pt>`));
                        strXml += '    </c:numCache>';
                        strXml += '  </c:numRef>';
                    }
                    else {
                        strXml += '  <c:multiLvlStrRef>';
                        strXml += `    <c:f>Sheet1!$A$2:$${getExcelColName(obj.labels.length)}$${obj.labels[0].length + 1}</c:f>`;
                        strXml += '    <c:multiLvlStrCache>';
                        strXml += `      <c:ptCount val="${obj.labels[0].length}"/>`;
                        obj.labels.forEach((labelsGroup) => {
                            strXml += '<c:lvl>';
                            labelsGroup.forEach((label, idx) => (strXml += `<c:pt idx="${idx}"><c:v>${encodeXmlEntities(label)}</c:v></c:pt>`));
                            strXml += '</c:lvl>';
                        });
                        strXml += '    </c:multiLvlStrCache>';
                        strXml += '  </c:multiLvlStrRef>';
                    }
                    strXml += '</c:cat>';
                }
                // 3: "Values"
                {
                    strXml += '<c:val>';
                    strXml += '  <c:numRef>';
                    strXml += `<c:f>Sheet1!$${getExcelColName(obj._dataIndex + obj.labels.length + 1)}$2:$${getExcelColName(obj._dataIndex + obj.labels.length + 1)}$${obj.labels[0].length + 1}</c:f>`;
                    strXml += '    <c:numCache>';
                    strXml += `      <c:formatCode>${opts.valLabelFormatCode || opts.dataTableFormatCode || 'General'}</c:formatCode>`;
                    strXml += `      <c:ptCount val="${obj.labels[0].length}"/>`;
                    obj.values.forEach((value, idx) => (strXml += `<c:pt idx="${idx}"><c:v>${value || value === 0 ? value : ''}</c:v></c:pt>`));
                    strXml += '    </c:numCache>';
                    strXml += '  </c:numRef>';
                    strXml += '</c:val>';
                }
                // Option: `smooth`
                if (chartType === CHART_TYPE.LINE) {
                    strXml += `<c:smooth val="${opts.lineSmooth ? '1' : '0'}"/>`;
                }
                // 4: Close "SERIES"
                strXml += '</c:ser>';
            });
            // 3: "Data Labels"
            {
                strXml += '  <c:dLbls>';
                strXml += `    <c:numFmt formatCode="${encodeXmlEntities(opts.dataLabelFormatCode) || 'General'}" sourceLinked="0"/>`;
                strXml += '    <c:txPr>';
                strXml += '      <a:bodyPr/>';
                strXml += '      <a:lstStyle/>';
                strXml += '      <a:p><a:pPr>';
                strXml += `        <a:defRPr b="${opts.dataLabelFontBold ? 1 : 0}" i="${opts.dataLabelFontItalic ? 1 : 0}" strike="noStrike" sz="${Math.round((opts.dataLabelFontSize || DEF_FONT_SIZE) * 100)}" u="none">`;
                strXml += `          <a:solidFill>${createColorElement(opts.dataLabelColor || DEF_FONT_COLOR)}</a:solidFill>`;
                strXml += `          <a:latin typeface="${opts.dataLabelFontFace || 'Arial'}"/>`;
                strXml += '        </a:defRPr>';
                strXml += '      </a:pPr></a:p>';
                strXml += '    </c:txPr>';
                if (opts.dataLabelPosition)
                    strXml += ` <c:dLblPos val="${opts.dataLabelPosition}"/>`;
                strXml += '    <c:showLegendKey val="0"/>';
                strXml += `    <c:showVal val="${opts.showValue ? '1' : '0'}"/>`;
                strXml += '    <c:showCatName val="0"/>';
                strXml += `    <c:showSerName val="${opts.showSerName ? '1' : '0'}"/>`;
                strXml += '    <c:showPercent val="0"/>';
                strXml += '    <c:showBubbleSize val="0"/>';
                strXml += `    <c:showLeaderLines val="${opts.showLeaderLines ? '1' : '0'}"/>`;
                strXml += '  </c:dLbls>';
            }
            // 4: Add more chart options (gapWidth, line Marker, etc.)
            if (chartType === CHART_TYPE.BAR) {
                strXml += `  <c:gapWidth val="${opts.barGapWidthPct}"/>`;
                strXml += `  <c:overlap val="${(opts.barGrouping || '').includes('tacked') ? 100 : opts.barOverlapPct ? opts.barOverlapPct : 0}"/>`;
            }
            else if (chartType === CHART_TYPE.BAR3D) {
                strXml += `  <c:gapWidth val="${opts.barGapWidthPct}"/>`;
                strXml += `  <c:gapDepth val="${opts.barGapDepthPct}"/>`;
                strXml += `  <c:shape val="${opts.bar3DShape}"/>`;
            }
            else if (chartType === CHART_TYPE.LINE) {
                strXml += '  <c:marker val="1"/>';
            }
            // 5: Add axisId (NOTE: order matters! (category comes first))
            strXml += `<c:axId val="${catAxisId}"/><c:axId val="${valAxisId}"/><c:axId val="${AXIS_ID_SERIES_PRIMARY}"/>`;
            // 6: Close Chart tag
            strXml += `</c:${chartType}Chart>`;
            // end switch
            break;
        case CHART_TYPE.SCATTER:
            /*
                      `data` = [
                          { name:'X-Axis',    values:[1,2,3,4,5,6,7,8,9,10,11,12] },
                          { name:'Y-Value 1', values:[13, 20, 21, 25] },
                          { name:'Y-Value 2', values:[ 1,  2,  5,  9] }
                      ];
                  */
            // 1: Start Chart
            strXml += `<c:${chartType}Chart>`;
            strXml += '<c:scatterStyle val="lineMarker"/>';
            strXml += '<c:varyColors val="0"/>';
            // 2: Series: (One for each Y-Axis)
            colorIndex = -1;
            data
                .filter((_obj, idx) => idx > 0)
                .forEach((obj, idx) => {
                colorIndex++;
                strXml += '<c:ser>';
                strXml += `  <c:idx val="${idx}"/>`;
                strXml += `  <c:order val="${idx}"/>`;
                strXml += '  <c:tx>';
                strXml += '    <c:strRef>';
                strXml += `      <c:f>Sheet1!$${getExcelColName(idx + 2)}$1</c:f>`;
                strXml += `      <c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${encodeXmlEntities(obj.name)}</c:v></c:pt></c:strCache>`;
                strXml += '    </c:strRef>';
                strXml += '  </c:tx>';
                // 'c:spPr': Fill, Border, Line, LineStyle (dash, etc.), Shadow
                strXml += '  <c:spPr>';
                {
                    const tmpSerColor = opts.chartColors[colorIndex % opts.chartColors.length];
                    if (tmpSerColor === 'transparent') {
                        strXml += '<a:noFill/>';
                    }
                    else if (opts.chartColorsOpacity) {
                        strXml += `<a:solidFill>${createColorElement(tmpSerColor, `<a:alpha val="${Math.round(opts.chartColorsOpacity * 1000).toString()}"/>`)}</a:solidFill>`;
                    }
                    else {
                        strXml += `<a:solidFill>${createColorElement(tmpSerColor)}</a:solidFill>`;
                    }
                    if (opts.lineSize === 0) {
                        strXml += '<a:ln><a:noFill/></a:ln>';
                    }
                    else {
                        strXml += `<a:ln w="${valToPts(opts.lineSize)}" cap="${createLineCap(opts.lineCap)}"><a:solidFill>${createColorElement(tmpSerColor)}</a:solidFill>`;
                        strXml += `<a:prstDash val="${opts.lineDash || 'solid'}"/><a:round/></a:ln>`;
                    }
                    // Shadow
                    strXml += createShadowElement(opts.shadow, DEF_SHAPE_SHADOW);
                }
                strXml += '  </c:spPr>';
                // 'c:marker' tag: `lineDataSymbol`
                {
                    strXml += '<c:marker>';
                    strXml += `  <c:symbol val="${opts.lineDataSymbol}"/>`;
                    if (opts.lineDataSymbolSize) {
                        // Defaults to "auto" otherwise (but this is usually too small, so there is a default)
                        strXml += `<c:size val="${opts.lineDataSymbolSize}"/>`;
                    }
                    strXml += '<c:spPr>';
                    strXml += `<a:solidFill>${createColorElement(opts.chartColors[idx + 1 > opts.chartColors.length ? Math.floor(Math.random() * opts.chartColors.length) : idx])}</a:solidFill>`;
                    strXml += `<a:ln w="${opts.lineDataSymbolLineSize}" cap="flat"><a:solidFill>${createColorElement(opts.lineDataSymbolLineColor || opts.chartColors[colorIndex % opts.chartColors.length])}</a:solidFill><a:prstDash val="solid"/><a:round/></a:ln>`;
                    strXml += '<a:effectLst/>';
                    strXml += '</c:spPr>';
                    strXml += '</c:marker>';
                }
                // Option: scatter data point labels
                if (opts.showLabel) {
                    const chartUuid = getUuid('-xxxx-xxxx-xxxx-xxxxxxxxxxxx');
                    if (obj.labels[0] &&
                        (opts.dataLabelFormatScatter === 'custom' ||
                            opts.dataLabelFormatScatter === 'customXY')) {
                        strXml += '<c:dLbls>';
                        obj.labels[0].forEach((label, idx) => {
                            if (opts.dataLabelFormatScatter === 'custom' ||
                                opts.dataLabelFormatScatter === 'customXY') {
                                strXml += '  <c:dLbl>';
                                strXml += `    <c:idx val="${idx}"/>`;
                                strXml += '    <c:tx>';
                                strXml += '      <c:rich>';
                                strXml += '            <a:bodyPr>';
                                strXml += '                <a:spAutoFit/>';
                                strXml += '            </a:bodyPr>';
                                strXml += '            <a:lstStyle/>';
                                strXml += '            <a:p>';
                                strXml += '                <a:pPr>';
                                strXml += '                    <a:defRPr/>';
                                strXml += '                </a:pPr>';
                                strXml += '              <a:r>';
                                strXml += `                    <a:rPr lang="${opts.lang || 'en-US'}" dirty="0"/>`;
                                strXml += `                    <a:t>${encodeXmlEntities(label)}</a:t>`;
                                strXml += '              </a:r>';
                                // Apply XY values at end of custom label
                                // Do not apply the values if the label was empty or just spaces
                                // This allows for selective labelling where required
                                if (opts.dataLabelFormatScatter === 'customXY' && !/^ *$/.test(label)) {
                                    strXml += '              <a:r>';
                                    strXml += `                  <a:rPr lang="${opts.lang || 'en-US'}" baseline="0" dirty="0"/>`;
                                    strXml += '                  <a:t> (</a:t>';
                                    strXml += '              </a:r>';
                                    strXml += `              <a:fld id="{${getUuid('xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx')}}" type="XVALUE">`;
                                    strXml += `                  <a:rPr lang="${opts.lang || 'en-US'}" baseline="0"/>`;
                                    strXml += '                  <a:pPr>';
                                    strXml += '                      <a:defRPr/>';
                                    strXml += '                  </a:pPr>';
                                    strXml += `                  <a:t>[${encodeXmlEntities(obj.name)}</a:t>`;
                                    strXml += '              </a:fld>';
                                    strXml += '              <a:r>';
                                    strXml += `                  <a:rPr lang="${opts.lang || 'en-US'}" baseline="0" dirty="0"/>`;
                                    strXml += '                  <a:t>, </a:t>';
                                    strXml += '              </a:r>';
                                    strXml += `              <a:fld id="{${getUuid('xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx')}}" type="YVALUE">`;
                                    strXml += `                  <a:rPr lang="${opts.lang || 'en-US'}" baseline="0"/>`;
                                    strXml += '                  <a:pPr>';
                                    strXml += '                      <a:defRPr/>';
                                    strXml += '                  </a:pPr>';
                                    strXml += `                  <a:t>[${encodeXmlEntities(obj.name)}]</a:t>`;
                                    strXml += '              </a:fld>';
                                    strXml += '              <a:r>';
                                    strXml += `                  <a:rPr lang="${opts.lang || 'en-US'}" baseline="0" dirty="0"/>`;
                                    strXml += '                  <a:t>)</a:t>';
                                    strXml += '              </a:r>';
                                    strXml += `              <a:endParaRPr lang="${opts.lang || 'en-US'}" dirty="0"/>`;
                                }
                                strXml += '            </a:p>';
                                strXml += '      </c:rich>';
                                strXml += '    </c:tx>';
                                strXml += '    <c:spPr>';
                                strXml += '        <a:noFill/>';
                                strXml += '        <a:ln>';
                                strXml += '            <a:noFill/>';
                                strXml += '        </a:ln>';
                                strXml += '        <a:effectLst/>';
                                strXml += '    </c:spPr>';
                                if (opts.dataLabelPosition) {
                                    strXml += ` <c:dLblPos val="${opts.dataLabelPosition}"/>`;
                                }
                                strXml += '    <c:showLegendKey val="0"/>';
                                strXml += '    <c:showVal val="0"/>';
                                strXml += '    <c:showCatName val="0"/>';
                                strXml += '    <c:showSerName val="0"/>';
                                strXml += '    <c:showPercent val="0"/>';
                                strXml += '    <c:showBubbleSize val="0"/>';
                                strXml += '       <c:showLeaderLines val="1"/>';
                                strXml += '    <c:extLst>';
                                strXml +=
                                    '      <c:ext uri="{CE6537A1-D6FC-4f65-9D91-7224C49458BB}" xmlns:c15="http://schemas.microsoft.com/office/drawing/2012/chart"/>';
                                strXml +=
                                    '      <c:ext uri="{C3380CC4-5D6E-409C-BE32-E72D297353CC}" xmlns:c16="http://schemas.microsoft.com/office/drawing/2014/chart">';
                                strXml += `            <c16:uniqueId val="{${'00000000'.substring(0, 8 - (idx + 1).toString().length).toString()}${idx + 1}${chartUuid}}"/>`;
                                strXml += '      </c:ext>';
                                strXml += '        </c:extLst>';
                                strXml += '</c:dLbl>';
                            }
                        });
                        strXml += '</c:dLbls>';
                    }
                    if (opts.dataLabelFormatScatter === 'XY') {
                        strXml += '<c:dLbls>';
                        strXml += '    <c:spPr>';
                        strXml += '        <a:noFill/>';
                        strXml += '        <a:ln>';
                        strXml += '            <a:noFill/>';
                        strXml += '        </a:ln>';
                        strXml += '          <a:effectLst/>';
                        strXml += '    </c:spPr>';
                        strXml += '    <c:txPr>';
                        strXml += '        <a:bodyPr>';
                        strXml += '            <a:spAutoFit/>';
                        strXml += '        </a:bodyPr>';
                        strXml += '        <a:lstStyle/>';
                        strXml += '        <a:p>';
                        strXml += '            <a:pPr>';
                        strXml += '                <a:defRPr/>';
                        strXml += '            </a:pPr>';
                        strXml += '            <a:endParaRPr lang="zh-CN" altLang="en-US"/>';
                        strXml += '        </a:p>';
                        strXml += '    </c:txPr>';
                        if (opts.dataLabelPosition) {
                            strXml += ` <c:dLblPos val="${opts.dataLabelPosition}"/>`;
                        }
                        strXml += '    <c:showLegendKey val="0"/>';
                        strXml += ` <c:showVal val="${opts.showLabel ? '1' : '0'}"/>`;
                        strXml += ` <c:showCatName val="${opts.showLabel ? '1' : '0'}"/>`;
                        strXml += ` <c:showSerName val="${opts.showSerName ? '1' : '0'}"/>`;
                        strXml += '    <c:showPercent val="0"/>';
                        strXml += '    <c:showBubbleSize val="0"/>';
                        strXml += '    <c:extLst>';
                        strXml +=
                            '        <c:ext uri="{CE6537A1-D6FC-4f65-9D91-7224C49458BB}" xmlns:c15="http://schemas.microsoft.com/office/drawing/2012/chart">';
                        strXml += '            <c15:showLeaderLines val="1"/>';
                        strXml += '        </c:ext>';
                        strXml += '    </c:extLst>';
                        strXml += '</c:dLbls>';
                    }
                }
                // Color bar chart bars various colors
                // Allow users with a single data set to pass their own array of colors (check for this using != ours)
                if (data.length === 1 && opts.chartColors !== BARCHART_COLORS) {
                    // Series Data Point colors
                    obj.values.forEach((value, index) => {
                        const arrColors = value < 0
                            ? opts.invertedColors || opts.chartColors || BARCHART_COLORS
                            : opts.chartColors || [];
                        strXml += '  <c:dPt>';
                        strXml += `    <c:idx val="${index}"/>`;
                        strXml += '      <c:invertIfNegative val="0"/>';
                        strXml += '    <c:bubble3D val="0"/>';
                        strXml += '    <c:spPr>';
                        if (opts.lineSize === 0) {
                            strXml += '<a:ln><a:noFill/></a:ln>';
                        }
                        else {
                            strXml += '<a:solidFill>';
                            strXml += ` <a:srgbClr val="${arrColors[index % arrColors.length]}"/>`;
                            strXml += '</a:solidFill>';
                        }
                        strXml += createShadowElement(opts.shadow, DEF_SHAPE_SHADOW);
                        strXml += '    </c:spPr>';
                        strXml += '  </c:dPt>';
                    });
                }
                // 3: "Values": Scatter Chart has 2: `xVal` and `yVal`
                {
                    // X-Axis is always the same
                    strXml += '<c:xVal>';
                    strXml += '  <c:numRef>';
                    strXml += `    <c:f>Sheet1!$A$2:$A$${data[0].values.length + 1}</c:f>`;
                    strXml += '    <c:numCache>';
                    strXml += '      <c:formatCode>General</c:formatCode>';
                    strXml += `      <c:ptCount val="${data[0].values.length}"/>`;
                    data[0].values.forEach((value, idx) => {
                        strXml += `<c:pt idx="${idx}"><c:v>${value || value === 0 ? value : ''}</c:v></c:pt>`;
                    });
                    strXml += '    </c:numCache>';
                    strXml += '  </c:numRef>';
                    strXml += '</c:xVal>';
                    // Y-Axis vals are this object's `values`
                    strXml += '<c:yVal>';
                    strXml += '  <c:numRef>';
                    strXml += `    <c:f>Sheet1!$${getExcelColName(idx + 2)}$2:$${getExcelColName(idx + 2)}$${data[0].values.length + 1}</c:f>`;
                    strXml += '    <c:numCache>';
                    strXml += '      <c:formatCode>General</c:formatCode>';
                    // NOTE: Use pt count and iterate over data[0] (X-Axis) as user can have more values than data (eg: timeline where only first few months are populated)
                    strXml += `      <c:ptCount val="${data[0].values.length}"/>`;
                    data[0].values.forEach((_value, idx) => {
                        strXml += `<c:pt idx="${idx}"><c:v>${obj.values[idx] || obj.values[idx] === 0 ? obj.values[idx] : ''}</c:v></c:pt>`;
                    });
                    strXml += '    </c:numCache>';
                    strXml += '  </c:numRef>';
                    strXml += '</c:yVal>';
                }
                // Option: `smooth`
                strXml += `<c:smooth val="${opts.lineSmooth ? '1' : '0'}"/>`;
                // 4: Close "SERIES"
                strXml += '</c:ser>';
            });
            // 3: Data Labels
            {
                strXml += '  <c:dLbls>';
                strXml += `    <c:numFmt formatCode="${encodeXmlEntities(opts.dataLabelFormatCode) || 'General'}" sourceLinked="0"/>`;
                strXml += '    <c:txPr>';
                strXml += '      <a:bodyPr/>';
                strXml += '      <a:lstStyle/>';
                strXml += '      <a:p><a:pPr>';
                strXml += `        <a:defRPr b="${opts.dataLabelFontBold ? '1' : '0'}" i="${opts.dataLabelFontItalic ? '1' : '0'}" strike="noStrike" sz="${Math.round((opts.dataLabelFontSize || DEF_FONT_SIZE) * 100)}" u="none">`;
                strXml += `          <a:solidFill>${createColorElement(opts.dataLabelColor || DEF_FONT_COLOR)}</a:solidFill>`;
                strXml += `          <a:latin typeface="${opts.dataLabelFontFace || 'Arial'}"/>`;
                strXml += '        </a:defRPr>';
                strXml += '      </a:pPr></a:p>';
                strXml += '    </c:txPr>';
                if (opts.dataLabelPosition)
                    strXml += ` <c:dLblPos val="${opts.dataLabelPosition}"/>`;
                strXml += '    <c:showLegendKey val="0"/>';
                strXml += `    <c:showVal val="${opts.showValue ? '1' : '0'}"/>`;
                strXml += '    <c:showCatName val="0"/>';
                strXml += `    <c:showSerName val="${opts.showSerName ? '1' : '0'}"/>`;
                strXml += '    <c:showPercent val="0"/>';
                strXml += '    <c:showBubbleSize val="0"/>';
                strXml += '  </c:dLbls>';
            }
            // 4: Add axis Id (NOTE: order matters! - category comes first)
            strXml += `<c:axId val="${catAxisId}"/><c:axId val="${valAxisId}"/>`;
            // 5: Close Chart tag
            strXml += `</c:${chartType}Chart>`;
            // end switch
            break;
        case CHART_TYPE.BUBBLE:
        case CHART_TYPE.BUBBLE3D:
            /*
                      `data` = [
                          { name:'X-Axis',     values:[1,2,3,4,5,6,7,8,9,10,11,12] },
                          { name:'Y-Values 1', values:[13, 20, 21, 25], sizes:[10, 5, 20, 15] },
                          { name:'Y-Values 2', values:[ 1,  2,  5,  9], sizes:[ 5, 3,  9,  3] }
                      ];
                  */
            // 1: Start Chart
            strXml += '<c:bubbleChart>';
            strXml += '<c:varyColors val="0"/>';
            // 2: Series: (One for each Y-Axis)
            colorIndex = -1;
            data
                .filter((_obj, idx) => idx > 0)
                .forEach((obj, idx) => {
                colorIndex++;
                strXml += '<c:ser>';
                strXml += `  <c:idx val="${idx}"/>`;
                strXml += `  <c:order val="${idx}"/>`;
                // A: `<c:tx>`
                strXml += '  <c:tx>';
                strXml += '    <c:strRef>';
                strXml += `      <c:f>Sheet1!$${getExcelColName(idxColLtr + 1)}$1</c:f>`;
                strXml += `      <c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${encodeXmlEntities(obj.name)}</c:v></c:pt></c:strCache>`;
                strXml += '    </c:strRef>';
                strXml += '  </c:tx>';
                // B: '<c:spPr>': Fill, Border, Line, LineStyle (dash, etc.), Shadow
                {
                    strXml += '<c:spPr>';
                    const tmpSerColor = opts.chartColors[colorIndex % opts.chartColors.length];
                    if (tmpSerColor === 'transparent') {
                        strXml += '<a:noFill/>';
                    }
                    else if (opts.chartColorsOpacity) {
                        strXml += `<a:solidFill>${createColorElement(tmpSerColor, `<a:alpha val="${Math.round(opts.chartColorsOpacity * 1000).toString()}"/>`)}</a:solidFill>`;
                    }
                    else {
                        strXml += `<a:solidFill>${createColorElement(tmpSerColor)}</a:solidFill>`;
                    }
                    if (opts.lineSize === 0) {
                        strXml += '<a:ln><a:noFill/></a:ln>';
                    }
                    else if (opts.dataBorder) {
                        strXml += `<a:ln w="${valToPts(opts.dataBorder.pt)}" cap="flat"><a:solidFill>${createColorElement(opts.dataBorder.color)}</a:solidFill><a:prstDash val="solid"/><a:round/></a:ln>`;
                    }
                    else {
                        strXml += `<a:ln w="${valToPts(opts.lineSize)}" cap="flat"><a:solidFill>${createColorElement(tmpSerColor)}</a:solidFill>`;
                        strXml += `<a:prstDash val="${opts.lineDash || 'solid'}"/><a:round/></a:ln>`;
                    }
                    // Shadow
                    strXml += createShadowElement(opts.shadow, DEF_SHAPE_SHADOW);
                    strXml += '</c:spPr>';
                }
                // C: '<c:dLbls>' "Data Labels"
                // Let it be defaulted for now
                // D: '<c:xVal>'/'<c:yVal>' "Values": Scatter Chart has 2: `xVal` and `yVal`
                {
                    // X-Axis is always the same
                    strXml += '<c:xVal>';
                    strXml += '  <c:numRef>';
                    strXml += `    <c:f>Sheet1!$A$2:$A$${data[0].values.length + 1}</c:f>`;
                    strXml += '    <c:numCache>';
                    strXml += '      <c:formatCode>General</c:formatCode>';
                    strXml += `      <c:ptCount val="${data[0].values.length}"/>`;
                    data[0].values.forEach((value, idx) => {
                        strXml += `<c:pt idx="${idx}"><c:v>${value || value === 0 ? value : ''}</c:v></c:pt>`;
                    });
                    strXml += '    </c:numCache>';
                    strXml += '  </c:numRef>';
                    strXml += '</c:xVal>';
                    // Y-Axis vals are this object's `values`
                    strXml += '<c:yVal>';
                    strXml += '  <c:numRef>';
                    strXml += `<c:f>Sheet1!$${getExcelColName(idxColLtr + 1)}$2:$${getExcelColName(idxColLtr + 1)}$${data[0].values.length + 1}</c:f>`;
                    idxColLtr++;
                    strXml += '    <c:numCache>';
                    strXml += '      <c:formatCode>General</c:formatCode>';
                    // NOTE: Use pt count and iterate over data[0] (X-Axis) as user can have more values than data (eg: timeline where only first few months are populated)
                    strXml += `      <c:ptCount val="${data[0].values.length}"/>`;
                    data[0].values.forEach((_value, idx) => {
                        strXml += `<c:pt idx="${idx}"><c:v>${obj.values[idx] || obj.values[idx] === 0 ? obj.values[idx] : ''}</c:v></c:pt>`;
                    });
                    strXml += '    </c:numCache>';
                    strXml += '  </c:numRef>';
                    strXml += '</c:yVal>';
                }
                // E: '<c:bubbleSize>'
                strXml += '  <c:bubbleSize>';
                strXml += '    <c:numRef>';
                strXml += `<c:f>Sheet1!$${getExcelColName(idxColLtr + 1)}$2:$${getExcelColName(idxColLtr + 1)}$${obj.sizes.length + 1}</c:f>`;
                idxColLtr++;
                strXml += '      <c:numCache>';
                strXml += '        <c:formatCode>General</c:formatCode>';
                strXml += `           <c:ptCount val="${obj.sizes.length}"/>`;
                obj.sizes.forEach((value, idx) => {
                    strXml += `<c:pt idx="${idx}"><c:v>${value || ''}</c:v></c:pt>`;
                });
                strXml += '      </c:numCache>';
                strXml += '    </c:numRef>';
                strXml += '  </c:bubbleSize>';
                strXml += `  <c:bubble3D val="${chartType === CHART_TYPE.BUBBLE3D ? '1' : '0'}"/>`;
                // F: Close "SERIES"
                strXml += '</c:ser>';
            });
            // 3: Data Labels
            {
                strXml += '<c:dLbls>';
                strXml += `<c:numFmt formatCode="${encodeXmlEntities(opts.dataLabelFormatCode) || 'General'}" sourceLinked="0"/>`;
                strXml += '<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr>';
                strXml += `<a:defRPr b="${opts.dataLabelFontBold ? 1 : 0}" i="${opts.dataLabelFontItalic ? 1 : 0}" strike="noStrike" sz="${Math.round(Math.round(opts.dataLabelFontSize || DEF_FONT_SIZE) * 100)}" u="none">`;
                strXml += `<a:solidFill>${createColorElement(opts.dataLabelColor || DEF_FONT_COLOR)}</a:solidFill>`;
                strXml += `<a:latin typeface="${opts.dataLabelFontFace || 'Arial'}"/>`;
                strXml += '</a:defRPr></a:pPr></a:p></c:txPr>';
                if (opts.dataLabelPosition)
                    strXml += `<c:dLblPos val="${opts.dataLabelPosition}"/>`;
                strXml += '<c:showLegendKey val="0"/>';
                strXml += `<c:showVal val="${opts.showValue ? '1' : '0'}"/>`;
                strXml += `<c:showCatName val="0"/><c:showSerName val="${opts.showSerName ? '1' : '0'}"/><c:showPercent val="0"/><c:showBubbleSize val="0"/>`;
                strXml += '<c:extLst>';
                strXml +=
                    '  <c:ext uri="{CE6537A1-D6FC-4f65-9D91-7224C49458BB}" xmlns:c15="http://schemas.microsoft.com/office/drawing/2012/chart">';
                strXml += `    <c15:showLeaderLines val="${opts.showLeaderLines ? '1' : '0'}"/>`;
                strXml += '  </c:ext>';
                strXml += '</c:extLst>';
                strXml += '</c:dLbls>';
            }
            // 4: Bubble options
            // strXml += '  <c:bubbleScale val="100"/>';
            // strXml += '  <c:showNegBubbles val="0"/>';
            // Commented out to let it default to PPT until we create options
            // 5: AxisId (NOTE: order matters! (category comes first))
            strXml += `<c:axId val="${catAxisId}"/><c:axId val="${valAxisId}"/>`;
            // 6: Close Chart tag
            strXml += '</c:bubbleChart>';
            // end switch
            break;
        case CHART_TYPE.DOUGHNUT:
        case CHART_TYPE.PIE:
            // Use the same let name so code blocks from barChart are interchangeable
            optsChartData = data[0];
            /* EX:
                      data: [
                       {
                         name: 'Project Status',
                         labels: ['Red', 'Amber', 'Green', 'Unknown'],
                         values: [10, 20, 38, 2]
                       }
                      ]
                  */
            // 1: Start Chart
            strXml += `<c:${chartType}Chart>`;
            strXml += '  <c:varyColors val="1"/>';
            strXml += '<c:ser>';
            strXml += '  <c:idx val="0"/>';
            strXml += '  <c:order val="0"/>';
            strXml += '  <c:tx>';
            strXml += '    <c:strRef>';
            strXml += '      <c:f>Sheet1!$B$1</c:f>';
            strXml += '      <c:strCache>';
            strXml += '        <c:ptCount val="1"/>';
            strXml += `        <c:pt idx="0"><c:v>${encodeXmlEntities(optsChartData.name)}</c:v></c:pt>`;
            strXml += '      </c:strCache>';
            strXml += '    </c:strRef>';
            strXml += '  </c:tx>';
            strXml += '  <c:spPr>';
            strXml += '    <a:solidFill><a:schemeClr val="accent1"/></a:solidFill>';
            strXml +=
                '    <a:ln w="9525" cap="flat"><a:solidFill><a:srgbClr val="F9F9F9"/></a:solidFill><a:prstDash val="solid"/><a:round/></a:ln>';
            if (opts.dataNoEffects) {
                strXml += '<a:effectLst/>';
            }
            else {
                strXml += createShadowElement(opts.shadow, DEF_SHAPE_SHADOW);
            }
            strXml += '  </c:spPr>';
            // strXml += '<c:explosion val="0"/>'
            // 2: "Data Point" block for every data row
            optsChartData.labels[0].forEach((_label, idx) => {
                strXml += '<c:dPt>';
                strXml += ` <c:idx val="${idx}"/>`;
                strXml += ' <c:bubble3D val="0"/>';
                strXml += ' <c:spPr>';
                strXml += `<a:solidFill>${createColorElement(opts.chartColors[idx + 1 > opts.chartColors.length
                    ? Math.floor(Math.random() * opts.chartColors.length)
                    : idx])}</a:solidFill>`;
                if (opts.dataBorder) {
                    strXml += `<a:ln w="${valToPts(opts.dataBorder.pt)}" cap="flat"><a:solidFill>${createColorElement(opts.dataBorder.color)}</a:solidFill><a:prstDash val="solid"/><a:round/></a:ln>`;
                }
                strXml += createShadowElement(opts.shadow, DEF_SHAPE_SHADOW);
                strXml += '  </c:spPr>';
                strXml += '</c:dPt>';
            });
            // 3: "Data Label" block for every data Label
            strXml += '<c:dLbls>';
            optsChartData.labels[0].forEach((_label, idx) => {
                strXml += '<c:dLbl>';
                strXml += ` <c:idx val="${idx}"/>`;
                strXml += `  <c:numFmt formatCode="${encodeXmlEntities(opts.dataLabelFormatCode) || 'General'}" sourceLinked="0"/>`;
                strXml += '  <c:spPr/><c:txPr>';
                strXml += '   <a:bodyPr/><a:lstStyle/>';
                strXml += '   <a:p><a:pPr>';
                strXml += `   <a:defRPr sz="${Math.round((opts.dataLabelFontSize || DEF_FONT_SIZE) * 100)}" b="${opts.dataLabelFontBold ? 1 : 0}" i="${opts.dataLabelFontItalic ? 1 : 0}" u="none" strike="noStrike">`;
                strXml += `    <a:solidFill>${createColorElement(opts.dataLabelColor || DEF_FONT_COLOR)}</a:solidFill>`;
                strXml += `    <a:latin typeface="${opts.dataLabelFontFace || 'Arial'}"/>`;
                strXml += '   </a:defRPr>';
                strXml += '      </a:pPr></a:p>';
                strXml += '    </c:txPr>';
                if (chartType === CHART_TYPE.PIE && opts.dataLabelPosition) {
                    strXml += `<c:dLblPos val="${opts.dataLabelPosition}"/>`;
                }
                strXml += '    <c:showLegendKey val="0"/>';
                strXml += `    <c:showVal val="${opts.showValue ? '1' : '0'}"/>`;
                strXml += `    <c:showCatName val="${opts.showLabel ? '1' : '0'}"/>`;
                strXml += `    <c:showSerName val="${opts.showSerName ? '1' : '0'}"/>`;
                strXml += `    <c:showPercent val="${opts.showPercent ? '1' : '0'}"/>`;
                strXml += '    <c:showBubbleSize val="0"/>';
                strXml += '  </c:dLbl>';
            });
            strXml += ` <c:numFmt formatCode="${encodeXmlEntities(opts.dataLabelFormatCode) || 'General'}" sourceLinked="0"/>`;
            strXml += '    <c:txPr>';
            strXml += '      <a:bodyPr/>';
            strXml += '      <a:lstStyle/>';
            strXml += '      <a:p>';
            strXml += '        <a:pPr>';
            strXml += `          <a:defRPr sz="1800" b="${opts.dataLabelFontBold ? '1' : '0'}" i="${opts.dataLabelFontItalic ? '1' : '0'}" u="none" strike="noStrike">`;
            strXml +=
                '            <a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:latin typeface="Arial"/>';
            strXml += '          </a:defRPr>';
            strXml += '        </a:pPr>';
            strXml += '      </a:p>';
            strXml += '    </c:txPr>';
            strXml += chartType === CHART_TYPE.PIE ? '<c:dLblPos val="ctr"/>' : '';
            strXml += '    <c:showLegendKey val="0"/>';
            strXml += '    <c:showVal val="0"/>';
            strXml += '    <c:showCatName val="1"/>';
            strXml += '    <c:showSerName val="0"/>';
            strXml += '    <c:showPercent val="1"/>';
            strXml += '    <c:showBubbleSize val="0"/>';
            strXml += ` <c:showLeaderLines val="${opts.showLeaderLines ? '1' : '0'}"/>`;
            strXml += '</c:dLbls>';
            // 2: "Categories"
            strXml += '<c:cat>';
            strXml += '  <c:strRef>';
            strXml += `    <c:f>Sheet1!$A$2:$A$${optsChartData.labels[0].length + 1}</c:f>`;
            strXml += '    <c:strCache>';
            strXml += `         <c:ptCount val="${optsChartData.labels[0].length}"/>`;
            optsChartData.labels[0].forEach((label, idx) => {
                strXml += `<c:pt idx="${idx}"><c:v>${encodeXmlEntities(label)}</c:v></c:pt>`;
            });
            strXml += '    </c:strCache>';
            strXml += '  </c:strRef>';
            strXml += '</c:cat>';
            // 3: Create vals
            strXml += '  <c:val>';
            strXml += '    <c:numRef>';
            strXml += `      <c:f>Sheet1!$B$2:$B$${optsChartData.labels[0].length + 1}</c:f>`;
            strXml += '      <c:numCache>';
            strXml += `           <c:ptCount val="${optsChartData.labels[0].length}"/>`;
            optsChartData.values.forEach((value, idx) => {
                strXml += `<c:pt idx="${idx}"><c:v>${value || value === 0 ? value : ''}</c:v></c:pt>`;
            });
            strXml += '      </c:numCache>';
            strXml += '    </c:numRef>';
            strXml += '  </c:val>';
            // 4: Close "SERIES"
            strXml += '  </c:ser>';
            strXml += `  <c:firstSliceAng val="${opts.firstSliceAng ? Math.round(opts.firstSliceAng) : 0}"/>`;
            if (chartType === CHART_TYPE.DOUGHNUT) {
                strXml += `<c:holeSize val="${typeof opts.holeSize === 'number' ? opts.holeSize : '50'}"/>`;
            }
            strXml += `</c:${chartType}Chart>`;
            // Done with Doughnut/Pie
            break;
        default:
            strXml += '';
            break;
    }
    return strXml;
}
/**
 * Create Category axis
 * @param {IChartOptsLib} opts - chart options
 * @param {string} axisId - value
 * @param {string} valAxisId - value
 * @return {string} XML
 */
function makeCatAxis(opts, axisId, valAxisId) {
    let strXml = '';
    // Build cat axis tag
    // NOTE: Scatter and Bubble chart need two Val axises as they display numbers on x axis
    if (opts._type === CHART_TYPE.SCATTER ||
        opts._type === CHART_TYPE.BUBBLE ||
        opts._type === CHART_TYPE.BUBBLE3D) {
        strXml += '<c:valAx>';
    }
    else {
        strXml += `<c:${opts.catLabelFormatCode ? 'dateAx' : 'catAx'}>`;
    }
    strXml += `  <c:axId val="${axisId}"/>`;
    strXml += '  <c:scaling>';
    strXml += `<c:orientation val="${opts.catAxisOrientation || (opts.barDir === 'col' ? 'minMax' : 'minMax')}"/>`;
    if (opts.catAxisMaxVal || opts.catAxisMaxVal === 0) {
        strXml += `<c:max val="${opts.catAxisMaxVal}"/>`;
    }
    if (opts.catAxisMinVal || opts.catAxisMinVal === 0) {
        strXml += `<c:min val="${opts.catAxisMinVal}"/>`;
    }
    strXml += '</c:scaling>';
    strXml += `  <c:delete val="${opts.catAxisHidden ? '1' : '0'}"/>`;
    strXml += `  <c:axPos val="${opts.barDir === 'col' ? 'b' : 'l'}"/>`;
    strXml += opts.catGridLine.style !== 'none' ? createGridLineElement(opts.catGridLine) : '';
    // '<c:title>' comes between '</c:majorGridlines>' and '<c:numFmt>'
    if (opts.showCatAxisTitle) {
        strXml += genXmlTitle({
            color: opts.catAxisTitleColor,
            fontFace: opts.catAxisTitleFontFace,
            fontSize: opts.catAxisTitleFontSize,
            titleRotate: opts.catAxisTitleRotate,
            title: opts.catAxisTitle || 'Axis Title',
        });
    }
    // NOTE: Adding Val Axis Formatting if scatter or bubble charts
    if (opts._type === CHART_TYPE.SCATTER ||
        opts._type === CHART_TYPE.BUBBLE ||
        opts._type === CHART_TYPE.BUBBLE3D) {
        strXml += `  <c:numFmt formatCode="${opts.valAxisLabelFormatCode ? encodeXmlEntities(opts.valAxisLabelFormatCode) : 'General'}" sourceLinked="1"/>`;
    }
    else {
        strXml += `  <c:numFmt formatCode="${encodeXmlEntities(opts.catLabelFormatCode) || 'General'}" sourceLinked="1"/>`;
    }
    if (opts._type === CHART_TYPE.SCATTER) {
        strXml += '  <c:majorTickMark val="none"/>';
        strXml += '  <c:minorTickMark val="none"/>';
        strXml += '  <c:tickLblPos val="nextTo"/>';
    }
    else {
        strXml += `  <c:majorTickMark val="${opts.catAxisMajorTickMark || 'out'}"/>`;
        strXml += `  <c:minorTickMark val="${opts.catAxisMinorTickMark || 'none'}"/>`;
        strXml += `  <c:tickLblPos val="${opts.catAxisLabelPos || (opts.barDir === 'col' ? 'low' : 'nextTo')}"/>`;
    }
    strXml += '  <c:spPr>';
    strXml += `    <a:ln w="${opts.catAxisLineSize ? valToPts(opts.catAxisLineSize) : ONEPT}" cap="flat">`;
    strXml += !opts.catAxisLineShow
        ? '<a:noFill/>'
        : `<a:solidFill>${createColorElement(opts.catAxisLineColor || DEF_CHART_GRIDLINE.color)}</a:solidFill>`;
    strXml += `      <a:prstDash val="${opts.catAxisLineStyle || 'solid'}"/>`;
    strXml += '      <a:round/>';
    strXml += '    </a:ln>';
    strXml += '  </c:spPr>';
    strXml += '  <c:txPr>';
    if (opts.catAxisLabelRotate) {
        strXml += `<a:bodyPr rot="${convertRotationDegrees(opts.catAxisLabelRotate)}"/>`;
    }
    else {
        // NOTE: don't specify "`rot=0" - that way the object will be auto behavior
        strXml += '<a:bodyPr/>';
    }
    strXml += '    <a:lstStyle/>';
    strXml += '    <a:p>';
    strXml += '    <a:pPr>';
    strXml += `      <a:defRPr sz="${Math.round((opts.catAxisLabelFontSize || DEF_FONT_SIZE) * 100)}" b="${opts.catAxisLabelFontBold ? 1 : 0}" i="${opts.catAxisLabelFontItalic ? 1 : 0}" u="none" strike="noStrike">`;
    strXml += `      <a:solidFill>${createColorElement(opts.catAxisLabelColor || DEF_FONT_COLOR)}</a:solidFill>`;
    strXml += `      <a:latin typeface="${opts.catAxisLabelFontFace || 'Arial'}"/>`;
    strXml += '   </a:defRPr>';
    strXml += '  </a:pPr>';
    strXml += `  <a:endParaRPr lang="${opts.lang || 'en-US'}"/>`;
    strXml += '  </a:p>';
    strXml += ' </c:txPr>';
    strXml += ` <c:crossAx val="${valAxisId}"/>`;
    strXml += ` <c:${typeof opts.valAxisCrossesAt === 'number' ? 'crossesAt' : 'crosses'} val="${opts.valAxisCrossesAt || 'autoZero'}"/>`;
    strXml += ' <c:auto val="1"/>';
    strXml += ' <c:lblAlgn val="ctr"/>';
    strXml += ` <c:noMultiLvlLbl val="${opts.catAxisMultiLevelLabels ? 0 : 1}"/>`;
    if (opts.catAxisLabelFrequency) {
        strXml += ` <c:tickLblSkip val="${opts.catAxisLabelFrequency}"/>`;
    }
    // Issue#149: PPT will auto-adjust these as needed after calcing the date bounds, so we only include them when specified by user
    // Allow major and minor units to be set for double value axis charts
    if (opts.catLabelFormatCode ||
        opts._type === CHART_TYPE.SCATTER ||
        opts._type === CHART_TYPE.BUBBLE ||
        opts._type === CHART_TYPE.BUBBLE3D) {
        if (opts.catLabelFormatCode) {
            ['catAxisBaseTimeUnit', 'catAxisMajorTimeUnit', 'catAxisMinorTimeUnit'].forEach((opt) => {
                // Validate input as poorly chosen/garbage options will cause chart corruption and it wont render at all!
                if (opts[opt] &&
                    (typeof opts[opt] !== 'string' ||
                        !['days', 'months', 'years'].includes(opts[opt].toLowerCase()))) {
                    console.warn(`"${opt}" must be one of: 'days','months','years' !`);
                    opts[opt] = null;
                }
            });
            if (opts.catAxisBaseTimeUnit) {
                strXml += `<c:baseTimeUnit val="${opts.catAxisBaseTimeUnit.toLowerCase()}"/>`;
            }
            if (opts.catAxisMajorTimeUnit) {
                strXml += `<c:majorTimeUnit val="${opts.catAxisMajorTimeUnit.toLowerCase()}"/>`;
            }
            if (opts.catAxisMinorTimeUnit) {
                strXml += `<c:minorTimeUnit val="${opts.catAxisMinorTimeUnit.toLowerCase()}"/>`;
            }
        }
        if (opts.catAxisMajorUnit)
            strXml += `<c:majorUnit val="${opts.catAxisMajorUnit}"/>`;
        if (opts.catAxisMinorUnit)
            strXml += `<c:minorUnit val="${opts.catAxisMinorUnit}"/>`;
    }
    // Close cat axis tag
    // NOTE: Added closing tag of val or cat axis based on chart type
    if (opts._type === CHART_TYPE.SCATTER ||
        opts._type === CHART_TYPE.BUBBLE ||
        opts._type === CHART_TYPE.BUBBLE3D) {
        strXml += '</c:valAx>';
    }
    else {
        strXml += `</c:${opts.catLabelFormatCode ? 'dateAx' : 'catAx'}>`;
    }
    return strXml;
}
/**
 * Create Value Axis (Used by `bar3D`)
 * @param {IChartOptsLib} opts - chart options
 * @param {string} valAxisId - value
 * @return {string} XML
 */
function makeValAxis(opts, valAxisId) {
    let axisPos = valAxisId === AXIS_ID_VALUE_PRIMARY
        ? opts.barDir === 'col'
            ? 'l'
            : 'b'
        : opts.barDir !== 'col'
            ? 'r'
            : 't';
    if (valAxisId === AXIS_ID_VALUE_SECONDARY)
        axisPos = 'r'; // default behavior for PPT is showing 2nd val axis on right (primary axis on left)
    const crossAxId = valAxisId === AXIS_ID_VALUE_PRIMARY ? AXIS_ID_CATEGORY_PRIMARY : AXIS_ID_CATEGORY_SECONDARY;
    let strXml = '';
    strXml += '<c:valAx>';
    strXml += `  <c:axId val="${valAxisId}"/>`;
    strXml += '  <c:scaling>';
    if (opts.valAxisLogScaleBase)
        strXml += `<c:logBase val="${opts.valAxisLogScaleBase}"/>`;
    strXml += `<c:orientation val="${opts.valAxisOrientation || (opts.barDir === 'col' ? 'minMax' : 'minMax')}"/>`;
    if (opts.valAxisMaxVal || opts.valAxisMaxVal === 0) {
        strXml += `<c:max val="${opts.valAxisMaxVal}"/>`;
    }
    if (opts.valAxisMinVal || opts.valAxisMinVal === 0) {
        strXml += `<c:min val="${opts.valAxisMinVal}"/>`;
    }
    strXml += '  </c:scaling>';
    strXml += `  <c:delete val="${opts.valAxisHidden ? 1 : 0}"/>`;
    strXml += `  <c:axPos val="${axisPos}"/>`;
    if (opts.valGridLine.style !== 'none')
        strXml += createGridLineElement(opts.valGridLine);
    // '<c:title>' comes between '</c:majorGridlines>' and '<c:numFmt>'
    if (opts.showValAxisTitle) {
        strXml += genXmlTitle({
            color: opts.valAxisTitleColor,
            fontFace: opts.valAxisTitleFontFace,
            fontSize: opts.valAxisTitleFontSize,
            titleRotate: opts.valAxisTitleRotate,
            title: opts.valAxisTitle || 'Axis Title',
        });
    }
    strXml += `<c:numFmt formatCode="${opts.valAxisLabelFormatCode ? encodeXmlEntities(opts.valAxisLabelFormatCode) : 'General'}" sourceLinked="0"/>`;
    if (opts._type === CHART_TYPE.SCATTER) {
        strXml += '  <c:majorTickMark val="none"/>';
        strXml += '  <c:minorTickMark val="none"/>';
        strXml += '  <c:tickLblPos val="nextTo"/>';
    }
    else {
        strXml += ` <c:majorTickMark val="${opts.valAxisMajorTickMark || 'out'}"/>`;
        strXml += ` <c:minorTickMark val="${opts.valAxisMinorTickMark || 'none'}"/>`;
        strXml += ` <c:tickLblPos val="${opts.valAxisLabelPos || (opts.barDir === 'col' ? 'nextTo' : 'low')}"/>`;
    }
    strXml += ' <c:spPr>';
    strXml += `   <a:ln w="${opts.valAxisLineSize ? valToPts(opts.valAxisLineSize) : ONEPT}" cap="flat">`;
    strXml += !opts.valAxisLineShow
        ? '<a:noFill/>'
        : `<a:solidFill>${createColorElement(opts.valAxisLineColor || DEF_CHART_GRIDLINE.color)}</a:solidFill>`;
    strXml += `     <a:prstDash val="${opts.valAxisLineStyle || 'solid'}"/>`;
    strXml += '     <a:round/>';
    strXml += '   </a:ln>';
    strXml += ' </c:spPr>';
    strXml += ' <c:txPr>';
    strXml += `  <a:bodyPr${opts.valAxisLabelRotate ? ` rot="${convertRotationDegrees(opts.valAxisLabelRotate).toString()}"` : ''}/>`; // don't specify rot 0 so we get the auto behavior
    strXml += '  <a:lstStyle/>';
    strXml += '  <a:p>';
    strXml += '    <a:pPr>';
    strXml += `      <a:defRPr sz="${Math.round((opts.valAxisLabelFontSize || DEF_FONT_SIZE) * 100)}" b="${opts.valAxisLabelFontBold ? 1 : 0}" i="${opts.valAxisLabelFontItalic ? 1 : 0}" u="none" strike="noStrike">`;
    strXml += `        <a:solidFill>${createColorElement(opts.valAxisLabelColor || DEF_FONT_COLOR)}</a:solidFill>`;
    strXml += `        <a:latin typeface="${opts.valAxisLabelFontFace || 'Arial'}"/>`;
    strXml += '      </a:defRPr>';
    strXml += '    </a:pPr>';
    strXml += `  <a:endParaRPr lang="${opts.lang || 'en-US'}"/>`;
    strXml += '  </a:p>';
    strXml += ' </c:txPr>';
    strXml += ` <c:crossAx val="${crossAxId}"/>`;
    if (typeof opts.catAxisCrossesAt === 'number') {
        strXml += ` <c:crossesAt val="${opts.catAxisCrossesAt}"/>`;
    }
    else if (typeof opts.catAxisCrossesAt === 'string') {
        strXml += ` <c:crosses val="${opts.catAxisCrossesAt}"/>`;
    }
    else {
        const isRight = axisPos === 'r' || axisPos === 't';
        const crosses = isRight ? 'max' : 'autoZero';
        strXml += ` <c:crosses val="${crosses}"/>`;
    }
    strXml += ` <c:crossBetween val="${opts._type === CHART_TYPE.SCATTER ||
        !!(Array.isArray(opts._type) &&
            opts._type.filter((type) => type.type === CHART_TYPE.AREA).length > 0)
        ? 'midCat'
        : 'between'}"/>`;
    if (opts.valAxisMajorUnit)
        strXml += ` <c:majorUnit val="${opts.valAxisMajorUnit}"/>`;
    if (opts.valAxisDisplayUnit) {
        strXml += `<c:dispUnits><c:builtInUnit val="${opts.valAxisDisplayUnit}"/>${opts.valAxisDisplayUnitLabel ? '<c:dispUnitsLbl/>' : ''}</c:dispUnits>`;
    }
    strXml += '</c:valAx>';
    return strXml;
}
/**
 * Create Series Axis (Used by `bar3D`)
 * @param {IChartOptsLib} opts - chart options
 * @param {string} axisId - axis ID
 * @param {string} valAxisId - value
 * @return {string} XML
 */
function makeSerAxis(opts, axisId, valAxisId) {
    let strXml = '';
    // Build ser axis tag
    strXml += '<c:serAx>';
    strXml += `  <c:axId val="${axisId}"/>`;
    strXml += `  <c:scaling><c:orientation val="${opts.serAxisOrientation || (opts.barDir === 'col' ? 'minMax' : 'minMax')}"/></c:scaling>`;
    strXml += `  <c:delete val="${opts.serAxisHidden ? '1' : '0'}"/>`;
    strXml += `  <c:axPos val="${opts.barDir === 'col' ? 'b' : 'l'}"/>`;
    strXml += opts.serGridLine.style !== 'none' ? createGridLineElement(opts.serGridLine) : '';
    // '<c:title>' comes between '</c:majorGridlines>' and '<c:numFmt>'
    if (opts.showSerAxisTitle) {
        strXml += genXmlTitle({
            color: opts.serAxisTitleColor,
            fontFace: opts.serAxisTitleFontFace,
            fontSize: opts.serAxisTitleFontSize,
            titleRotate: opts.serAxisTitleRotate,
            title: opts.serAxisTitle || 'Axis Title',
        });
    }
    strXml += `  <c:numFmt formatCode="${encodeXmlEntities(opts.serLabelFormatCode) || 'General'}" sourceLinked="0"/>`;
    strXml += '  <c:majorTickMark val="out"/>';
    strXml += '  <c:minorTickMark val="none"/>';
    strXml += `  <c:tickLblPos val="${opts.serAxisLabelPos || opts.barDir === 'col' ? 'low' : 'nextTo'}"/>`;
    strXml += '  <c:spPr>';
    strXml += '    <a:ln w="12700" cap="flat">';
    strXml += !opts.serAxisLineShow
        ? '<a:noFill/>'
        : `<a:solidFill>${createColorElement(opts.serAxisLineColor || DEF_CHART_GRIDLINE.color)}</a:solidFill>`;
    strXml += '      <a:prstDash val="solid"/>';
    strXml += '      <a:round/>';
    strXml += '    </a:ln>';
    strXml += '  </c:spPr>';
    strXml += '  <c:txPr>';
    strXml += '    <a:bodyPr/>'; // don't specify rot 0 so we get the auto behavior
    strXml += '    <a:lstStyle/>';
    strXml += '    <a:p>';
    strXml += '    <a:pPr>';
    strXml += `    <a:defRPr sz="${Math.round((opts.serAxisLabelFontSize || DEF_FONT_SIZE) * 100)}" b="${opts.serAxisLabelFontBold ? '1' : '0'}" i="${opts.serAxisLabelFontItalic ? '1' : '0'}" u="none" strike="noStrike">`;
    strXml += `      <a:solidFill>${createColorElement(opts.serAxisLabelColor || DEF_FONT_COLOR)}</a:solidFill>`;
    strXml += `      <a:latin typeface="${opts.serAxisLabelFontFace || 'Arial'}"/>`;
    strXml += '   </a:defRPr>';
    strXml += '  </a:pPr>';
    strXml += `  <a:endParaRPr lang="${opts.lang || 'en-US'}"/>`;
    strXml += '  </a:p>';
    strXml += ' </c:txPr>';
    strXml += ` <c:crossAx val="${valAxisId}"/>`;
    strXml += ' <c:crosses val="autoZero"/>';
    if (opts.serAxisLabelFrequency) {
        strXml += ` <c:tickLblSkip val="${opts.serAxisLabelFrequency}"/>`;
    }
    // Issue#149: PPT will auto-adjust these as needed after calcing the date bounds, so we only include them when specified by user
    if (opts.serLabelFormatCode) {
        ['serAxisBaseTimeUnit', 'serAxisMajorTimeUnit', 'serAxisMinorTimeUnit'].forEach((opt) => {
            // Validate input as poorly chosen/garbage options will cause chart corruption and it wont render at all!
            if (opts[opt] &&
                (typeof opts[opt] !== 'string' || !['days', 'months', 'years'].includes(opt.toLowerCase()))) {
                console.warn(`"${opt}" must be one of: 'days','months','years' !`);
                opts[opt] = null;
            }
        });
        if (opts.serAxisBaseTimeUnit) {
            strXml += ` <c:baseTimeUnit  val="${opts.serAxisBaseTimeUnit.toLowerCase()}"/>`;
        }
        if (opts.serAxisMajorTimeUnit) {
            strXml += ` <c:majorTimeUnit val="${opts.serAxisMajorTimeUnit.toLowerCase()}"/>`;
        }
        if (opts.serAxisMinorTimeUnit) {
            strXml += ` <c:minorTimeUnit val="${opts.serAxisMinorTimeUnit.toLowerCase()}"/>`;
        }
        if (opts.serAxisMajorUnit)
            strXml += ` <c:majorUnit val="${opts.serAxisMajorUnit}"/>`;
        if (opts.serAxisMinorUnit)
            strXml += ` <c:minorUnit val="${opts.serAxisMinorUnit}"/>`;
    }
    // Close ser axis tag
    strXml += '</c:serAx>';
    return strXml;
}
/**
 * Create char title elements
 * @param {IChartPropsTitle} opts - options
 * @return {string} XML `<c:title>`
 */
function genXmlTitle(opts, chartX, chartY) {
    const align = opts.titleAlign === 'left' || opts.titleAlign === 'right'
        ? `<a:pPr algn="${opts.titleAlign.substring(0, 1)}">`
        : '<a:pPr>';
    const rotate = opts.titleRotate
        ? `<a:bodyPr rot="${convertRotationDegrees(opts.titleRotate)}"/>`
        : '<a:bodyPr/>'; // don't specify rotation to get default (ex. vertical for cat axis)
    const sizeAttr = opts.fontSize ? `sz="${Math.round(opts.fontSize * 100)}"` : ''; // only set the font size if specified.  Powerpoint will handle the default size
    const titleBold = opts.titleBold ? 1 : 0;
    let layout = '<c:layout/>';
    if (opts.titlePos && typeof opts.titlePos.x === 'number' && typeof opts.titlePos.y === 'number') {
        // NOTE: manualLayout x/y vals are *relative to entire slide*
        const totalX = opts.titlePos.x + chartX;
        const totalY = opts.titlePos.y + chartY;
        let valX = totalX === 0 ? 0 : (totalX * (totalX / 5)) / 10;
        if (valX >= 1)
            valX /= 10;
        if (valX >= 0.1)
            valX /= 10;
        let valY = totalY === 0 ? 0 : (totalY * (totalY / 5)) / 10;
        if (valY >= 1)
            valY /= 10;
        if (valY >= 0.1)
            valY /= 10;
        layout = `<c:layout><c:manualLayout><c:xMode val="edge"/><c:yMode val="edge"/><c:x val="${valX}"/><c:y val="${valY}"/></c:manualLayout></c:layout>`;
    }
    return `<c:title>
      <c:tx>
        <c:rich>
          ${rotate}
          <a:lstStyle/>
          <a:p>
            ${align}
            <a:defRPr ${sizeAttr} b="${titleBold}" i="0" u="none" strike="noStrike">
              <a:solidFill>${createColorElement(opts.color || DEF_FONT_COLOR)}</a:solidFill>
              <a:latin typeface="${opts.fontFace || 'Arial'}"/>
            </a:defRPr>
          </a:pPr>
          <a:r>
            <a:rPr ${sizeAttr} b="${titleBold}" i="0" u="none" strike="noStrike">
              <a:solidFill>${createColorElement(opts.color || DEF_FONT_COLOR)}</a:solidFill>
              <a:latin typeface="${opts.fontFace || 'Arial'}"/>
            </a:rPr>
            <a:t>${encodeXmlEntities(opts.title) || ''}</a:t>
          </a:r>
        </a:p>
        </c:rich>
      </c:tx>
      ${layout}
      <c:overlay val="0"/>
    </c:title>`;
}
/**
 * Calc and return excel column name for a given column length
 * @param colIndex column index
 * @return column name
 * @example 1 returns 'A'
 * @example 27 returns 'AA'
 */
function getExcelColName(colIndex) {
    let colStr = '';
    const colIdx = colIndex - 1; // Subtract 1 so `LETTERS[columnIndex]` returns "A" etc
    if (colIdx <= 25) {
        // A-Z
        colStr = LETTERS[colIdx];
    }
    else {
        // AA-ZZ (ZZ = index 702)
        colStr = `${LETTERS[Math.floor(colIdx / LETTERS.length - 1)]}${LETTERS[colIdx % LETTERS.length]}`;
    }
    return colStr;
}
/**
 * Creates `a:innerShdw` or `a:outerShdw` depending on pass options `opts`.
 * @param {Object} opts optional shadow properties
 * @param {Object} defaults defaults for unspecified properties in `opts`
 * @see http://officeopenxml.com/drwSp-effects.php
 * @example { type: 'outer', blur: 3, offset: (23000 / 12700), angle: 90, color: '000000', opacity: 0.35, rotateWithShape: true };
 * @return {string} XML
 */
function createShadowElement(options, defaults) {
    if (!options) {
        return '<a:effectLst/>';
    }
    else if (typeof options !== 'object') {
        console.warn("`shadow` options must be an object. Ex: `{shadow: {type:'none'}}`");
        return '<a:effectLst/>';
    }
    let strXml = '<a:effectLst>';
    const opts = { ...defaults, ...options };
    const type = opts.type || 'outer';
    const blur = valToPts(opts.blur);
    const offset = valToPts(opts.offset);
    const angle = Math.round(opts.angle * 60000);
    const { color } = opts;
    const opacity = Math.round(opts.opacity * 100000);
    const rotShape = opts.rotateWithShape ? 1 : 0;
    strXml += `<a:${type}Shdw sx="100000" sy="100000" kx="0" ky="0"  algn="bl" blurRad="${blur}" rotWithShape="${rotShape}" dist="${offset}" dir="${angle}">`;
    strXml += `<a:srgbClr val="${color}">`;
    strXml += `<a:alpha val="${opacity}"/></a:srgbClr>`;
    strXml += `</a:${type}Shdw>`;
    strXml += '</a:effectLst>';
    return strXml;
}
/**
 * Create Grid Line Element
 * @param {OptsChartGridLine} glOpts {size, color, style}
 * @return {string} XML
 */
function createGridLineElement(glOpts) {
    let strXml = '<c:majorGridlines>';
    strXml += ' <c:spPr>';
    strXml += `  <a:ln w="${valToPts(glOpts.size || DEF_CHART_GRIDLINE.size)}" cap="${createLineCap(glOpts.cap || DEF_CHART_GRIDLINE.cap)}">`;
    strXml += `  <a:solidFill><a:srgbClr val="${glOpts.color || DEF_CHART_GRIDLINE.color}"/></a:solidFill>`; // should accept scheme colors as implemented in [Pull #135]
    strXml += `   <a:prstDash val="${glOpts.style || DEF_CHART_GRIDLINE.style}"/><a:round/>`;
    strXml += '  </a:ln>';
    strXml += ' </c:spPr>';
    strXml += '</c:majorGridlines>';
    return strXml;
}
function createLineCap(lineCap) {
    if (!lineCap || lineCap === 'flat') {
        return 'flat';
    }
    else if (lineCap === 'square') {
        return 'sq';
    }
    else if (lineCap === 'round') {
        return 'rnd';
    }
    else {
        const neverLineCap = lineCap;
        // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
        throw new Error(`Invalid chart line cap: ${neverLineCap}`);
    }
}

/**
 * PptxGenJS: Media Methods
 */
/**
 * Encode Image/Audio/Video into base64
 * @param {PresSlide | SlideLayout} layout - slide layout
 * @return {Promise} promise
 */
function encodeSlideMediaRels(layout) {
    const fs = typeof require !== 'undefined' && typeof window === 'undefined' ? require('fs') : null; // NodeJS
    const https = typeof require !== 'undefined' && typeof window === 'undefined' ? require('https') : null; // NodeJS
    const imageProms = [];
    // A: Capture all audio/image/video candidates for encoding (filtering online/pre-encoded)
    const candidateRels = layout._relsMedia.filter((rel) => rel.type !== 'online' &&
        !rel.data &&
        (!rel.path || (rel.path && !rel.path.includes('preencoded'))));
    // B: PERF: Mark dupes (same `path`) so that we dont load same media over-and-over
    const unqPaths = [];
    candidateRels.forEach((rel) => {
        if (!unqPaths.includes(rel.path)) {
            rel.isDuplicate = false;
            unqPaths.push(rel.path);
        }
        else {
            rel.isDuplicate = true;
        }
    });
    // C: Read/Encode each unique audio/image/video path
    candidateRels
        .filter((rel) => !rel.isDuplicate)
        .forEach((rel) => {
        imageProms.push(new Promise((resolve, reject) => {
            if (fs && !rel.path.startsWith('http')) {
                // DESIGN: Node local-file encoding is syncronous, so we can load all images here, then call export with a callback (if any)
                try {
                    const bitmap = fs.readFileSync(rel.path);
                    rel.data = Buffer.from(bitmap).toString('base64');
                    candidateRels
                        .filter((dupe) => dupe.isDuplicate && dupe.path === rel.path)
                        .forEach((dupe) => (dupe.data = rel.data));
                    resolve('done');
                }
                catch (ex) {
                    rel.data = IMG_BROKEN;
                    candidateRels
                        .filter((dupe) => dupe.isDuplicate && dupe.path === rel.path)
                        .forEach((dupe) => (dupe.data = rel.data));
                    reject(new Error(`ERROR: Unable to read media: "${rel.path}"\n${String(ex)}`));
                }
            }
            else if (fs && https && rel.path.startsWith('http')) {
                https.get(rel.path, (res) => {
                    let rawData = '';
                    res.setEncoding('binary'); // IMPORTANT: Only binary encoding works
                    res.on('data', (chunk) => (rawData += chunk));
                    res.on('end', () => {
                        rel.data = Buffer.from(rawData, 'binary').toString('base64');
                        candidateRels
                            .filter((dupe) => dupe.isDuplicate && dupe.path === rel.path)
                            .forEach((dupe) => (dupe.data = rel.data));
                        resolve('done');
                    });
                    res.on('error', () => {
                        rel.data = IMG_BROKEN;
                        candidateRels
                            .filter((dupe) => dupe.isDuplicate && dupe.path === rel.path)
                            .forEach((dupe) => (dupe.data = rel.data));
                        reject(new Error(`ERROR! Unable to load image (https.get): ${rel.path}`));
                    });
                });
            }
            else {
                // A: Declare XHR and onload/onerror handlers
                // DESIGN: `XMLHttpRequest()` plus `FileReader()` = Ablity to read any file into base64!
                const xhr = new XMLHttpRequest();
                xhr.onload = () => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        rel.data = reader.result;
                        candidateRels
                            .filter((dupe) => dupe.isDuplicate && dupe.path === rel.path)
                            .forEach((dupe) => (dupe.data = rel.data));
                        if (!rel.isSvgPng) {
                            resolve('done');
                        }
                        else {
                            createSvgPngPreview(rel)
                                .then(() => {
                                resolve('done');
                            })
                                .catch((ex) => {
                                reject(ex);
                            });
                        }
                    };
                    reader.readAsDataURL(xhr.response);
                };
                xhr.onerror = () => {
                    rel.data = IMG_BROKEN;
                    candidateRels
                        .filter((dupe) => dupe.isDuplicate && dupe.path === rel.path)
                        .forEach((dupe) => (dupe.data = rel.data));
                    reject(new Error(`ERROR! Unable to load image (xhr.onerror): ${rel.path}`));
                };
                // B: Execute request
                xhr.open('GET', rel.path);
                xhr.responseType = 'blob';
                xhr.send();
            }
        }));
    });
    // B: SVG: base64 data still requires a png to be generated (`isSvgPng` flag this as the preview image, not the SVG itself)
    layout._relsMedia
        .filter((rel) => rel.isSvgPng && rel.data)
        .forEach((rel) => {
        if (fs) {
            // void('Sorry, SVG is not supported in Node (more info: https://github.com/gitbrent/PptxGenJS/issues/401)')
            rel.data = IMG_BROKEN;
            imageProms.push(Promise.resolve().then(() => 'done'));
        }
        else {
            imageProms.push(createSvgPngPreview(rel));
        }
    });
    return imageProms;
}
/**
 * Create SVG preview image
 * @param {ISlideRelMedia} rel - slide rel
 * @return {Promise} promise
 */
async function createSvgPngPreview(rel) {
    return await new Promise((resolve, reject) => {
        // A: Create
        const image = new Image();
        // B: Set onload event
        image.onload = () => {
            // First: Check for any errors: This is the best method (try/catch wont work, etc.)
            if (image.width + image.height === 0) {
                image.onerror('h/w=0');
            }
            let canvas = document.createElement('CANVAS');
            const ctx = canvas.getContext('2d');
            canvas.width = image.width;
            canvas.height = image.height;
            ctx.drawImage(image, 0, 0);
            // Users running on local machine will get the following error:
            // "SecurityError: Failed to execute 'toDataURL' on 'HTMLCanvasElement': Tainted canvases may not be exported."
            // when the canvas.toDataURL call executes below.
            try {
                rel.data = canvas.toDataURL(rel.type, 1);
                resolve('done');
            }
            catch (ex) {
                image.onerror(String(ex));
            }
            canvas = null;
        };
        image.onerror = () => {
            rel.data = IMG_BROKEN;
            reject(new Error(`ERROR! Unable to load image (image.onerror): ${rel.path}`));
        };
        // C: Load image
        image.src = typeof rel.data === 'string' ? rel.data : IMG_BROKEN;
    });
}

/**
 *  :: pptxgen.ts ::
 *
 *  JavaScript framework that creates PowerPoint (pptx) presentations
 *  https://github.com/gitbrent/PptxGenJS
 *
 *  This framework is released under the MIT Public License (MIT)
 *
 *  PptxGenJS (C) 2015-present Brent Ely -- https://github.com/gitbrent
 *
 *  Some code derived from the OfficeGen project:
 *  github.com/Ziv-Barber/officegen/ (Copyright 2013 Ziv Barber)
 *
 *  Permission is hereby granted, free of charge, to any person obtaining a copy
 *  of this software and associated documentation files (the "Software"), to deal
 *  in the Software without restriction, including without limitation the rights
 *  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 *  copies of the Software, and to permit persons to whom the Software is
 *  furnished to do so, subject to the following conditions:
 *
 *  The above copyright notice and this permission notice shall be included in all
 *  copies or substantial portions of the Software.
 *
 *  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 *  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 *  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 *  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 *  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 *  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 *  SOFTWARE.
 */
const VERSION = '3.13.3-20260105';
class PptxGenJS {
    set layout(value) {
        const newLayout = this.LAYOUTS[value];
        if (newLayout) {
            this._layout = value;
            this._presLayout = newLayout;
        }
        else {
            throw new Error('UNKNOWN-LAYOUT');
        }
    }
    get layout() {
        return this._layout;
    }
    get version() {
        return this._version;
    }
    set author(value) {
        this._author = value;
    }
    get author() {
        return this._author;
    }
    set company(value) {
        this._company = value;
    }
    get company() {
        return this._company;
    }
    set revision(value) {
        this._revision = value;
    }
    get revision() {
        return this._revision;
    }
    set subject(value) {
        this._subject = value;
    }
    get subject() {
        return this._subject;
    }
    set theme(value) {
        this._theme = value;
    }
    get theme() {
        return this._theme;
    }
    set title(value) {
        this._title = value;
    }
    get title() {
        return this._title;
    }
    set rtlMode(value) {
        this._rtlMode = value;
    }
    get rtlMode() {
        return this._rtlMode;
    }
    get masterSlide() {
        return this._masterSlide;
    }
    get slides() {
        return this._slides;
    }
    get sections() {
        return this._sections;
    }
    get slideLayouts() {
        return this._slideLayouts;
    }
    get AlignH() {
        return this._alignH;
    }
    get AlignV() {
        return this._alignV;
    }
    get ChartType() {
        return this._chartType;
    }
    get OutputType() {
        return this._outputType;
    }
    get presLayout() {
        return this._presLayout;
    }
    get SchemeColor() {
        return this._schemeColor;
    }
    get ShapeType() {
        return this._shapeType;
    }
    get charts() {
        return this._charts;
    }
    get colors() {
        return this._colors;
    }
    get shapes() {
        return this._shapes;
    }
    constructor() {
        /**
         * PptxGenJS Library Version
         */
        this._version = VERSION;
        // Exposed class props
        this._alignH = AlignH;
        this._alignV = AlignV;
        this._chartType = ChartType;
        this._outputType = OutputType;
        this._schemeColor = SchemeColor;
        this._shapeType = ShapeType;
        /**
         * @depricated use `ChartType`
         */
        this._charts = CHART_TYPE;
        /**
         * @depricated use `SchemeColor`
         */
        this._colors = SCHEME_COLOR_NAMES;
        /**
         * @depricated use `ShapeType`
         */
        this._shapes = SHAPE_TYPE;
        /**
         * Presentation-level options (Phase 5 / VLD-01).
         *
         * `validateAnimations` gates the animation static validation on the write path.
         * @type {PresentationOptions}
         * @default { validateAnimations: true }
         */
        this.options = { validateAnimations: true };
        /**
         * Provides an API for `addTableDefinition` to create slides as needed for auto-paging
         * @param {AddSlideProps} options - slide masterName and/or sectionTitle
         * @return {PresSlide} new Slide
         */
        this.addNewSlide = (options) => {
            // Continue using sections if the first slide using auto-paging has a Section
            const sectAlreadyInUse = this.sections.length > 0 &&
                this.sections[this.sections.length - 1]._slides.filter((slide) => slide._slideNum === this.slides[this.slides.length - 1]._slideNum).length > 0;
            options.sectionTitle = sectAlreadyInUse ? this.sections[this.sections.length - 1].title : null;
            return this.addSlide(options);
        };
        /**
         * Provides an API for `addTableDefinition` to get slide reference by number
         * @param {number} slideNum - slide number
         * @return {PresSlide} Slide
         * @since 3.0.0
         */
        this.getSlide = (slideNum) => this.slides.filter((slide) => slide._slideNum === slideNum)[0];
        /**
         * Enables the `Slide` class to set PptxGenJS [Presentation] master/layout slidenumbers
         * @param {SlideNumberProps} slideNum - slide number config
         */
        this.setSlideNumber = (slideNum) => {
            // 1: Add slideNumber to slideMaster1.xml
            this.masterSlide._slideNumberProps = slideNum;
            // 2: Add slideNumber to DEF_PRES_LAYOUT_NAME layout
            this.slideLayouts.filter((layout) => layout._name === DEF_PRES_LAYOUT_NAME)[0]._slideNumberProps = slideNum;
        };
        /**
         * Create and export the .pptx file
         * @param {WRITE_OUTPUT_TYPE} outputType - output file type
         * @return {Promise<string | ArrayBuffer | Blob | Buffer | Uint8Array>} Promise with data or stream (node) or filename (browser)
         */
        this.exportPresentation = async (props) => {
            const arrChartPromises = [];
            let arrMediaPromises = [];
            const zip = new JSZip__default["default"]();
            // STEP 1: Read/Encode all Media before zip as base64 content, etc. is required
            this.slides.forEach((slide) => {
                arrMediaPromises = arrMediaPromises.concat(encodeSlideMediaRels(slide));
            });
            this.slideLayouts.forEach((layout) => {
                arrMediaPromises = arrMediaPromises.concat(encodeSlideMediaRels(layout));
            });
            arrMediaPromises = arrMediaPromises.concat(encodeSlideMediaRels(this.masterSlide));
            // STEP 2: Wait for Promises (if any) then generate the PPTX file
            return await Promise.all(arrMediaPromises).then(async () => {
                // A: Add empty placeholder objects to slides that don't already have them
                this.slides.forEach((slide) => {
                    if (slide._slideLayout)
                        addPlaceholdersToSlideLayouts(slide);
                });
                // B: Add all required folders and files
                zip.folder('_rels');
                zip.folder('docProps');
                zip.folder('ppt').folder('_rels');
                zip.folder('ppt/charts').folder('_rels');
                zip.folder('ppt/embeddings');
                zip.folder('ppt/media');
                zip.folder('ppt/slideLayouts').folder('_rels');
                zip.folder('ppt/slideMasters').folder('_rels');
                zip.folder('ppt/slides').folder('_rels');
                zip.folder('ppt/theme');
                zip.folder('ppt/notesMasters').folder('_rels');
                zip.folder('ppt/notesSlides').folder('_rels');
                zip.file('[Content_Types].xml', makeXmlContTypes(this.slides, this.slideLayouts, this.masterSlide)); // TODO: pass only `this` like below! 20200206
                zip.file('_rels/.rels', makeXmlRootRels());
                zip.file('docProps/app.xml', makeXmlApp(this.slides, this.company)); // TODO: pass only `this` like below! 20200206
                zip.file('docProps/core.xml', makeXmlCore(this.title, this.subject, this.author, this.revision)); // TODO: pass only `this` like below! 20200206
                zip.file('ppt/_rels/presentation.xml.rels', makeXmlPresentationRels(this.slides));
                zip.file('ppt/theme/theme1.xml', makeXmlTheme(this));
                zip.file('ppt/presentation.xml', makeXmlPresentation(this));
                zip.file('ppt/presProps.xml', makeXmlPresProps());
                zip.file('ppt/tableStyles.xml', makeXmlTableStyles());
                zip.file('ppt/viewProps.xml', makeXmlViewProps());
                // C: Create a Layout/Master/Rel/Slide file for each SlideLayout and Slide
                this.slideLayouts.forEach((layout, idx) => {
                    zip.file(`ppt/slideLayouts/slideLayout${idx + 1}.xml`, makeXmlLayout(layout));
                    zip.file(`ppt/slideLayouts/_rels/slideLayout${idx + 1}.xml.rels`, makeXmlSlideLayoutRel(idx + 1, this.slideLayouts));
                });
                this.slides.forEach((slide, idx) => {
                    zip.file(`ppt/slides/slide${idx + 1}.xml`, makeXmlSlide(slide));
                    zip.file(`ppt/slides/_rels/slide${idx + 1}.xml.rels`, makeXmlSlideRel(this.slides, this.slideLayouts, idx + 1));
                    // Create all slide notes related items. Notes of empty strings are created for slides which do not have notes specified, to keep track of _rels.
                    zip.file(`ppt/notesSlides/notesSlide${idx + 1}.xml`, makeXmlNotesSlide(slide));
                    zip.file(`ppt/notesSlides/_rels/notesSlide${idx + 1}.xml.rels`, makeXmlNotesSlideRel(idx + 1));
                });
                zip.file('ppt/slideMasters/slideMaster1.xml', makeXmlMaster(this.masterSlide, this.slideLayouts));
                zip.file('ppt/slideMasters/_rels/slideMaster1.xml.rels', makeXmlMasterRel(this.masterSlide, this.slideLayouts));
                zip.file('ppt/notesMasters/notesMaster1.xml', makeXmlNotesMaster());
                zip.file('ppt/notesMasters/_rels/notesMaster1.xml.rels', makeXmlNotesMasterRel());
                // D: Create all Rels (images, media, chart data)
                this.slideLayouts.forEach((layout) => {
                    PptxGenJS.createChartMediaRels(layout, zip, arrChartPromises);
                });
                this.slides.forEach((slide) => {
                    PptxGenJS.createChartMediaRels(slide, zip, arrChartPromises);
                });
                PptxGenJS.createChartMediaRels(this.masterSlide, zip, arrChartPromises);
                // E: Wait for Promises (if any) then generate the PPTX file
                return await Promise.all(arrChartPromises).then(async () => {
                    if (props.outputType === 'STREAM') {
                        // A: stream file
                        return await zip.generateAsync({
                            type: 'nodebuffer',
                            compression: props.compression ? 'DEFLATE' : 'STORE',
                        });
                    }
                    else if (props.outputType) {
                        // B: Node [fs]: Output type user option or default
                        return await zip.generateAsync({ type: props.outputType });
                    }
                    else {
                        // C: Browser: Output blob as app/ms-pptx
                        return await zip.generateAsync({
                            type: 'blob',
                            compression: props.compression ? 'DEFLATE' : 'STORE',
                        });
                    }
                });
            });
        };
        const layout4x3 = { name: 'screen4x3', width: 9144000, height: 6858000 };
        const layout16x9 = { name: 'screen16x9', width: 9144000, height: 5143500 };
        const layout16x10 = { name: 'screen16x10', width: 9144000, height: 5715000 };
        const layoutWide = { name: 'custom', width: 12192000, height: 6858000 };
        // Set available layouts
        this.LAYOUTS = {
            LAYOUT_4x3: layout4x3,
            LAYOUT_16x9: layout16x9,
            LAYOUT_16x10: layout16x10,
            LAYOUT_WIDE: layoutWide,
        };
        // Core
        this._author = 'PptxGenJS';
        this._company = 'PptxGenJS';
        this._revision = '1'; // Note: Must be a whole number
        this._subject = 'PptxGenJS Presentation';
        this._title = 'PptxGenJS Presentation';
        // PptxGenJS props
        this._presLayout = {
            name: this.LAYOUTS[DEF_PRES_LAYOUT].name,
            _sizeW: this.LAYOUTS[DEF_PRES_LAYOUT].width,
            _sizeH: this.LAYOUTS[DEF_PRES_LAYOUT].height,
            width: this.LAYOUTS[DEF_PRES_LAYOUT].width,
            height: this.LAYOUTS[DEF_PRES_LAYOUT].height,
        };
        this._rtlMode = false;
        //
        this._slideLayouts = [
            {
                _margin: DEF_SLIDE_MARGIN_IN,
                _name: DEF_PRES_LAYOUT_NAME,
                _presLayout: this._presLayout,
                _rels: [],
                _relsChart: [],
                _relsMedia: [],
                _slide: null,
                _slideNum: 1000,
                _slideNumberProps: null,
                _slideObjects: [],
            },
        ];
        this._slides = [];
        this._sections = [];
        this._masterSlide = {
            addChart: null,
            addImage: null,
            addMedia: null,
            addNotes: null,
            addShape: null,
            addTable: null,
            addText: null,
            validateAnimations: null,
            //
            _name: null,
            _presLayout: this._presLayout,
            _rId: null,
            _rels: [],
            _relsChart: [],
            _relsMedia: [],
            _slideId: null,
            _slideLayout: null,
            _slideNum: null,
            _slideNumberProps: null,
            _slideObjects: [],
        };
    }
    /**
     * Create all chart and media rels for this Presentation
     * @param {PresSlide | SlideLayout} slide - slide with rels
     * @param {JSZip} zip - JSZip instance
     * @param {Promise<string>[]} chartPromises - promise array
     */
    static createChartMediaRels(slide, zip, chartPromises) {
        slide._relsChart.forEach((rel) => chartPromises.push(createExcelWorksheet(rel, zip)));
        slide._relsMedia.forEach((rel) => {
            if (rel.type !== 'online' && rel.type !== 'hyperlink') {
                // A: Loop vars
                let data = rel.data && typeof rel.data === 'string' ? rel.data : '';
                // B: Users will undoubtedly pass various string formats, so correct prefixes as needed
                if (!data.includes(',') && !data.includes(';'))
                    data = `image/png;base64,${data}`;
                else if (!data.includes(','))
                    data = `image/png;base64,${data}`;
                else if (!data.includes(';'))
                    data = `image/png;${data}`;
                // C: Add media
                zip.file(rel.Target.replace('..', 'ppt'), data.split(',').pop(), { base64: true });
            }
        });
    }
    /**
     * Create and export the .pptx file
     * @param {string} exportName - output file type
     * @param {Blob} blobContent - Blob content
     * @return {Promise<string>} Promise with file name
     */
    static async writeFileToBrowser(exportName, blobContent) {
        // STEP 1: Create element
        const eleLink = document.createElement('a');
        eleLink.setAttribute('style', 'display:none;');
        eleLink.dataset.interception = 'off'; // @see https://docs.microsoft.com/en-us/sharepoint/dev/spfx/hyperlinking
        document.body.appendChild(eleLink);
        // STEP 2: Download file to browser
        // DESIGN: Use `createObjectURL()` to D/L files in client browsers (FYI: synchronously executed)
        if (window.URL.createObjectURL) {
            const url = window.URL.createObjectURL(new Blob([blobContent], {
                type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            }));
            eleLink.href = url;
            eleLink.download = exportName;
            eleLink.click();
            // Clean-up (NOTE: Add a slight delay before removing to avoid 'blob:null' error in Firefox Issue#81)
            setTimeout(() => {
                window.URL.revokeObjectURL(url);
                document.body.removeChild(eleLink);
            }, 100);
            // Done
            return await Promise.resolve(exportName);
        }
    }
    // EXPORT METHODS
    /**
     * Export the current Presentation to stream
     * @param {WriteBaseProps} props - output properties
     * @returns {Promise<string | ArrayBuffer | Blob | Buffer | Uint8Array>} file stream
     */
    async stream(props) {
        return await this.exportPresentation({
            compression: props?.compression,
            outputType: 'STREAM',
        });
    }
    /**
     * Export the current Presentation as JSZip content with the selected type
     * @param {WriteProps} props output properties
     * @returns {Promise<string | ArrayBuffer | Blob | Buffer | Uint8Array>} file content in selected type
     */
    async write(props) {
        // DEPRECATED: @deprecated v3.5.0 - outputType - [[remove in v4.0.0]]
        const propsOutpType = typeof props === 'object' && props?.outputType
            ? props.outputType
            : props
                ? props
                : null;
        const propsCompress = typeof props === 'object' && props?.compression ? props.compression : false;
        return await this.exportPresentation({
            compression: propsCompress,
            outputType: propsOutpType,
        });
    }
    /**
     * Export the current Presentation. Writes file to local file system if `fs` exists, otherwise, initiates download in browsers
     * @param {WriteFileProps} props - output file properties
     * @returns {Promise<string>} the presentation name
     */
    async writeFile(props) {
        const fs = typeof require !== 'undefined' && typeof window === 'undefined' ? require('fs') : null; // NodeJS
        // DEPRECATED: @deprecated v3.5.0 - fileName - [[remove in v4.0.0]]
        if (typeof props === 'string') {
            void('Warning: `writeFile(filename)` is deprecated - please use `WriteFileProps` argument (v3.5.0)');
        }
        const propsExpName = typeof props === 'object' && props?.fileName
            ? props.fileName
            : typeof props === 'string'
                ? props
                : '';
        const propsCompress = typeof props === 'object' && props?.compression ? props.compression : false;
        const fileName = propsExpName
            ? propsExpName.toString().toLowerCase().endsWith('.pptx')
                ? propsExpName
                : `${propsExpName}.pptx`
            : 'Presentation.pptx';
        return await this.exportPresentation({
            compression: propsCompress,
            outputType: fs ? 'nodebuffer' : null,
        }).then(async (content) => {
            if (fs) {
                // Node: Output
                return await new Promise((resolve, reject) => {
                    fs.writeFile(fileName, content, (err) => {
                        if (err) {
                            reject(err);
                        }
                        else {
                            resolve(fileName);
                        }
                    });
                });
            }
            else {
                // Browser: Output blob as app/ms-pptx
                return await PptxGenJS.writeFileToBrowser(fileName, content);
            }
        });
    }
    // PRESENTATION METHODS
    /**
     * Add a new Section to Presentation
     * @param {ISectionProps} section - section properties
     * @example pptx.addSection({ title:'Charts' });
     */
    addSection(section) {
        if (!section)
            console.warn('addSection requires an argument');
        else if (!section.title)
            console.warn('addSection requires a title');
        const newSection = {
            _type: 'user',
            _slides: [],
            title: section.title,
        };
        if (section.order)
            this.sections.splice(section.order, 0, newSection);
        else
            this._sections.push(newSection);
    }
    /**
     * Add a new Slide to Presentation
     * @param {AddSlideProps} options - slide options
     * @returns {PresSlide} the new Slide
     */
    addSlide(options) {
        // TODO: DEPRECATED: arg0 string "masterSlideName" dep as of 3.2.0
        const masterSlideName = typeof options === 'string' ? options : options?.masterName ? options.masterName : '';
        let slideLayout = {
            _name: this.LAYOUTS[DEF_PRES_LAYOUT].name,
            _presLayout: this.presLayout,
            _rels: [],
            _relsChart: [],
            _relsMedia: [],
            _slideNum: this.slides.length + 1,
        };
        if (masterSlideName) {
            const tmpLayout = this.slideLayouts.filter((layout) => layout._name === masterSlideName)[0];
            if (tmpLayout)
                slideLayout = tmpLayout;
        }
        const newSlide = new Slide({
            addSlide: this.addNewSlide,
            getSlide: this.getSlide,
            presLayout: this.presLayout,
            setSlideNum: this.setSlideNumber,
            slideId: this.slides.length + 256,
            slideRId: this.slides.length + 2,
            slideNumber: this.slides.length + 1,
            slideLayout,
            // 动画静态校验开关（05-02 / D-11）：页级入口与写盘闸门读同一个值。
            animationValidationEnabled: () => this.options.validateAnimations !== false,
        });
        // A: Add slide to pres
        this._slides.push(newSlide);
        // B: Sections
        // B-1: Add slide to section (if any provided)
        // B-2: Handle slides without a section when sections are already is use ("loose" slides arent allowed, they all need a section)
        if (options?.sectionTitle) {
            const sect = this.sections.filter((section) => section.title === options.sectionTitle)[0];
            if (!sect) {
                console.warn(`addSlide: unable to find section with title: "${options.sectionTitle}"`);
            }
            else
                sect._slides.push(newSlide);
        }
        else if (this.sections && this.sections.length > 0 && !options?.sectionTitle) {
            const lastSect = this._sections[this.sections.length - 1];
            // CASE 1: The latest section is a default type - just add this one
            if (lastSect._type === 'default')
                lastSect._slides.push(newSlide);
            // CASE 2: There latest section is NOT a default type - create the defualt, add this slide
            else {
                this._sections.push({
                    title: `Default-${this.sections.filter((sect) => sect._type === 'default').length + 1}`,
                    _type: 'default',
                    _slides: [newSlide],
                });
            }
        }
        return newSlide;
    }
    /**
     * 动画静态校验（Phase 5 / VLD-01）：整份演示文稿逐页跑一遍 7 条规则。
     *
     * 与写盘闸门走同一套规则和同一条渲染路径，所以整篇结论与写盘结论一致（D-15）。
     * 校验不通过**不抛错**：`ok === false`，失败的规则号（去重）在 `failedRules` 里。
     *
     * @return {PresentationAnimationValidationReport} 逐页报告 + 一句话结论
     */
    validateAnimations() {
        const pages = [];
        const failedRules = [];
        const errors = [];
        let effectTotal = 0;
        for (const slide of this.slides) {
            const pageNumber = slide._slideNum;
            let report;
            try {
                report = slide.validateAnimations();
            }
            catch (error) {
                // 双保险（WR-01）：页级入口已经保证不抛错，这里再兜一层 ——
                // 一页出问题只让这一页失败，不能让整份报告中断。
                const message = error instanceof Error ? error.message : String(error);
                report = {
                    ok: false,
                    pageNumber,
                    skipped: false,
                    skipReason: null,
                    rules: [],
                    effects: [],
                    errors: [
                        {
                            message: `第 ${pageNumber} 页动画静态校验失败：${message}`,
                            fixHint: '检查本页的动画配置与页面元素，修正后重新校验。',
                        },
                    ],
                };
            }
            pages.push({ pageNumber, report });
            effectTotal += report.effects.length;
            for (const item of report.errors) {
                errors.push(item);
            }
            for (const rule of report.rules) {
                if (rule.status === 'fail' && !failedRules.includes(rule.rule)) {
                    failedRules.push(rule.rule);
                }
            }
        }
        const ok = pages.every((page) => page.report.ok);
        const skippedPages = pages.filter((page) => page.report.skipped).length;
        const skipped = pages.length > 0 && skippedPages === pages.length;
        const skipReason = skipped
            ? this.options.validateAnimations === false
                ? `动画静态校验已跳过：共 ${pages.length} 页（pptx.options.validateAnimations = false）`
                : `动画静态校验已跳过：共 ${pages.length} 页都没有可校验的 <p:timing>`
            : null;
        let summary;
        if (pages.length === 0) {
            summary = '共 0 页，没有可校验的内容。';
        }
        else if (skipReason !== null) {
            // WR-02（05-11）：跳过分支也报渲染错误计数（与「正常执行」分支同一口径）——
            // 关闸门时若某页渲染失败，汇总里必须看得见，否则「已跳过」会被读成「没有问题」。
            // errors.length 为 0 时不加这一段（保持既有文案不漂移）。
            const errorNote = errors.length > 0 ? `，${errors.length} 项渲染错误` : '';
            summary = `${skipReason}，未执行任何规则${errorNote}，共 ${effectTotal} 个动画效果。`;
        }
        else {
            const skippedNote = skippedPages > 0 ? `（其中 ${skippedPages} 页已跳过校验）` : '';
            const errorNote = errors.length > 0 ? `，${errors.length} 项渲染错误` : '';
            summary = `共 ${pages.length} 页${skippedNote}，${failedRules.length} 条规则未通过${errorNote}，共 ${effectTotal} 个动画效果。`;
        }
        return { ok, skipped, skipReason, pages, failedRules, errors, summary };
    }
    /**
     * Create a custom Slide Layout in any size
     * @param {PresLayout} layout - layout properties
     * @example pptx.defineLayout({ name:'A3', width:16.5, height:11.7 });
     */
    defineLayout(layout) {
        // @see https://support.office.com/en-us/article/Change-the-size-of-your-slides-040a811c-be43-40b9-8d04-0de5ed79987e
        if (!layout)
            console.warn('defineLayout requires `{name, width, height}`');
        else if (!layout.name)
            console.warn('defineLayout requires `name`');
        else if (!layout.width)
            console.warn('defineLayout requires `width`');
        else if (!layout.height)
            console.warn('defineLayout requires `height`');
        else if (typeof layout.height !== 'number') {
            console.warn('defineLayout `height` should be a number (inches)');
        }
        else if (typeof layout.width !== 'number') {
            console.warn('defineLayout `width` should be a number (inches)');
        }
        this.LAYOUTS[layout.name] = {
            name: layout.name,
            _sizeW: Math.round(Number(layout.width) * EMU),
            _sizeH: Math.round(Number(layout.height) * EMU),
            width: Math.round(Number(layout.width) * EMU),
            height: Math.round(Number(layout.height) * EMU),
        };
    }
    /**
     * Create a new slide master [layout] for the Presentation
     * @param {SlideMasterProps} props - layout properties
     */
    defineSlideMaster(props) {
        if (!props.title) {
            throw new Error('defineSlideMaster() object argument requires a `title` value. (https://gitbrent.github.io/PptxGenJS/docs/masters.html)');
        }
        const newLayout = {
            _margin: props.margin || DEF_SLIDE_MARGIN_IN,
            _name: props.title,
            _presLayout: this.presLayout,
            _rels: [],
            _relsChart: [],
            _relsMedia: [],
            _slide: null,
            _slideNum: 1000 + this.slideLayouts.length + 1,
            _slideNumberProps: props.slideNumber || null,
            _slideObjects: [],
            background: props.background || null,
            bkgd: props.bkgd || null,
        };
        // STEP 1: Create the Slide Master/Layout
        createSlideMaster(props, newLayout);
        // STEP 2: Add it to layout defs
        this.slideLayouts.push(newLayout);
        // STEP 3: Add background (image data/path must be captured before `exportPresentation()` is called)
        if (props.background || props.bkgd)
            addBackgroundDefinition(props.background, newLayout);
        // STEP 4: Add slideNumber to master slide (if any)
        if (newLayout._slideNumberProps && !this.masterSlide._slideNumberProps) {
            this.masterSlide._slideNumberProps = newLayout._slideNumberProps;
        }
    }
    // HTML-TO-SLIDES METHODS
    /**
     * Reproduces an HTML table as a PowerPoint table - including column widths, style, etc. - creates 1 or more slides as needed
     * @param {string} eleId - table HTML element ID
     * @param {TableToSlidesProps} options - generation options
     */
    tableToSlides(eleId, options = {}) {
        // @note `verbose` option is undocumented; used for verbose output of layout process
        genTableToSlides(this, eleId, options, options?.masterSlideName
            ? this.slideLayouts.filter((layout) => layout._name === options.masterSlideName)[0]
            : null);
    }
}

module.exports = PptxGenJS;
