# Animation Support — Design Specification

**Document Date:** 2026-06-10
**Status:** Draft — Pending Implementation

##1. Overview

**Feature:** Add PowerPoint animation capabilities to PptxGenJS

**Goal:** Allow users to programmatically add entrance, exit, and emphasis animations to slide elements (shapes, text boxes, images) via a clean JavaScript API.

**Out of Scope:**
- Advanced animations (motion paths, rotations, scaling beyond presets)
- Animation triggers beyond `afterPrevious` and `beforePrevious`
- Animation timing beyond `duration`, `delay`, and `speed`

---

## 2. API Design

###2.1 Primary API: `slide.addAnimation()`

```typescript
/**
 * Add animation to a slide element
 * @param target - Target element ID or index (0-based)
 * @param animation - Animation configuration
 */
slide.addAnimation(target: number, animation: AnimationProps): void;
```

### 2.2 Type Definitions

```typescript
// src/core-interfaces.ts (additions)

interface AnimationProps {
  /** Animation type */
  type: AnimationType;
  
  /** Animation effect name */
  effect: AnimationEffect;
  
  /** Trigger condition */
  trigger: AnimationTrigger;
  
  /** Timing configuration */
  timing: AnimationTiming;
}

type AnimationType = 'entrance' | 'exit' | 'emphasis';

type AnimationEffect =
  // Entrance effects
  | 'fadeIn' | 'flyIn' | 'popIn' | 'rollIn' | 'wipeIn' | 'growAndTurnIn'
  | 'zoomIn' | 'spinIn' | 'blindsIn' | 'checkboardIn' | 'dissolveIn' | 'sweepIn'
  // Exit effects
  | 'fadeOut' | 'flyOut' | 'popOut' | 'rollOut' | 'wipeOut' | 'growAndTurnOut'
  | 'zoomOut' | 'spinOut' | 'blindsOut' | 'dissolveOut' | 'sweepOut'
  // Emphasis effects
  | 'pulse' | 'teeter' | 'spin' | 'growAndTurn' | 'flash' | 'changeColor' | 'zoomIn';

type AnimationTrigger = 'afterPrevious' | 'beforePrevious';

interface AnimationTiming {
  /** Duration in seconds (default: 0.5) */
  duration?: number;
  
  /** Delay before animation starts in seconds (default: 0) */
  delay?: number;
  
  /** Speed multiplier: 0.5 = half speed, 2 = double speed (default: 1) */
  speed?: number;
}
```

### 2.3 Usage Examples

```typescript
// Basic usage - fade in a shape
slide.addShape(SHAPE_TYPE.rect, { x: 1, y: 1, w: 2, h: 2 });
slide.addAnimation(0, {
  type: 'entrance',
  effect: 'fadeIn',
  trigger: 'afterPrevious',
  timing: { duration: 0.5, delay: 0 }
});

// Exit animation on text
slide.addText('Hello', { x: 1, y: 2, w: 3, h: 1 });
slide.addAnimation(1, {
  type: 'exit',
  effect: 'flyOut',
  trigger: 'afterPrevious',
  timing: { duration: 0.3, delay: 0.5 }
});

// Emphasis animation
slide.addImage('image.png', { x: 1, y: 3, w: 2, h: 2 });
slide.addAnimation(2, {
  type: 'emphasis',
  effect: 'pulse',
  trigger: 'afterPrevious',
  timing: { duration: 0.2, delay: 0 }
});
```

---

## 3. OpenXML Structure

### 3.1 Verified XML Structure

Animation XML is stored in the slide's `<p:timing>` element:

```xml
<p:timing>
  <p:tnLst>
    <p:par>
      <p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">
        <p:childTnLst>
          <p:seq concurrent="1" nextAc="seek">
            <p:cTn id="2" dur="indefinite" nodeType="mainSeq">
              <p:childTnLst>
                <!-- Animation 1 -->
                <p:par>
                  <p:cTn id="3" fill="hold">
                    <p:stCondLst>
                      <p:cond delay="indefinite" />
                    </p:stCondLst>
                    <p:childTnLst>
                      <p:par>
                        <p:cTn id="4" fill="hold">
                          <p:stCondLst>
                            <p:cond delay="0" />
                          </p:stCondLst>
                          <p:childTnLst>
                            <p:par>
                              <p:cTn id="5" presetID="1" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="clickEffect">
                                <p:stCondLst>
                                  <p:cond delay="0" />
                                </p:stCondLst>
                                <p:childTnLst>
                                  <!-- Animation target and properties -->
                                </p:childTnLst>
                              </p:cTn>
                            </p:par>
                          </p:childTnLst>
                        </p:cTn>
                      </p:par>
                    </p:childTnLst>
                  </p:cTn>
                </p:par>
              </p:childTnLst>
            </p:cTn>
          </p:seq>
        </p:childTnLst>
      </p:cTn>
    </p:par>
  </p:tnLst>
</p:timing>
```

### 3.2 Element Mapping

| Element | Purpose |
|---------|---------|
| `p:timing` | Root timing element |
| `p:tnLst` | Timing node list |
| `p:par` | Parallel animation container |
| `p:cTn` | Timing node with attributes |
| `p:seq` | Sequence container |
| `p:stCondLst` | Start condition list |
| `p:cond` | Condition (delay, trigger) |

### 3.3 presetClass Values

| Value | Animation Type |
|-------|----------------|
| `entr` | Entrance |
| `exit` | Exit |
| `emph` | Emphasis |

### 3.4 presetID Mapping

| Effect | presetID |
|--------|----------|
| fadeIn/fadeOut | 1 |
| flyIn/flyOut | 2 |
| popIn/popOut | 3 |
| zoomIn/zoomOut | 4 |
| ... | ... |

---

## 4. Implementation Plan

### 4.1 File Structure

```
src/
├── slide.ts           # Add addAnimation() method
├── gen-xml.ts         # Add animation XML generation
├── gen-objects.ts     # Add animation definition storage
└── core-interfaces.ts # Add AnimationProps interface

types/
└── animation.ts      # Animation type definitions (new file)
```

### 4.2 Data Flow

1. **User calls** `slide.addAnimation(targetIndex, props)`
2. **Slide stores** animation in internal `_animations[]` array
3. **gen-xml.ts** serializes animations to `<p:timing>` XML during slide generation
4. **PPTX export** includes animation XML in slide file

### 4.3 Key ID Generation

From `gen-xml.ts` line 460-480:
- Shape IDs use pattern `idx + 2` (e.g., first shape id=2)
- Animation timing nodes use sequential IDs starting from 1
- Target references use `p:tgtEl` with `p:spPr` id reference

---

## 5. Decision Log

| Decision | Rationale |
|----------|-----------|
| Independent API (slide.addAnimation) | Clean separation, follows addXxx pattern |
| Basic animation set | Covers80% of use cases |
| afterPrevious/beforePrevious triggers | Common triggers, simple to implement |
| duration/delay/speed timing | Full timing control |
| Index-based targeting | Consistent with existing API |

---

## 6. Open Questions

- [ ] How to handle animation on grouped shapes?
- [ ] Should we support animation on tables (cell-by-cell)?
- [ ] Need to verify target element ID mapping in gen-xml.ts