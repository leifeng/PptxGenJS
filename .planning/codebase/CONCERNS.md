# Codebase Concerns

**Analysis Date:** 2026-06-10

## Tech Debt

**Index-Based ID System is Fragile:**
- Issue: Element IDs derived from array indices (`idx + 2`) break if slide objects are reordered or removed
- Files: `src/gen-xml.ts:412`, `src/gen-xml.ts:175`, `src/gen-xml.ts:675`
- Impact: Animations targeting elements will break when order changes
- Fix approach: Implement stable counter or allow user-specified ID override

**Unit Measurement Inconsistency:**
- Issue: Library uses `pt` throughout but PowerPoint uses `inches`. Comment at `src/core-interfaces.ts:1138` notes this should be updated in v4.0
- Files: `src/core-interfaces.ts:1138`, `src/core-interfaces.ts:1859`
- Impact: Users may be confused about valid ranges (e.g., margin 0-22 suggests inches but library uses pt)
- Fix approach: Document clearly or migrate to inches for v4.0

**Deprecated APIs Not Removed:**
- Issue:30+ deprecation notices marked for v4.0 removal, but v3.13.2 still carries them
- Files: `src/core-interfaces.ts` (multiple), `src/gen-objects.ts:892-901`, `src/pptxgen.ts:633`
- Impact: Accumulating technical debt; breaking change grows larger
- Fix approach: Plan v4.0 migration with clear deprecation timeline

**Debug Console.log Statements Present:**
- Issue: Debug logging found in production code paths
- Files: `src/gen-utils.ts:77`, `src/gen-xml.ts:1402`
- Impact: Performance overhead and noise in production
- Fix approach: Remove before production use

**Unused Functions:**
- Issue: `getSizeFromImage()` marked as "FIXME: TODO: currently unused" and "TODO: Should return a Promise"
- Files: `src/gen-media.ts:181-216`
- Impact: Dead code, potential confusion
- Fix approach: Implement or remove

**WIP/FIXME Comments Not Addressed:**
- Issue: Multiple WIP/FIXME comments dating back to 2019-2022
- Files: `src/gen-charts.ts:440,508,530`, `src/gen-objects.ts:595,730`, `src/gen-xml.ts:399,1440`
- Impact: Known issues remain unresolved
- Fix approach: Prioritize based on user impact

---

## Known Bugs

**Image Dimension Calculation:**
- Symptoms: Images without explicit width/height params may render at wrong dimensions
- Files: `src/gen-objects.ts:595`
- Trigger: Adding images without specifying intWidth/intHeight
- Workaround: Always specify image dimensions

**Line Horizontal Alignment:**
- Symptoms: Text inside lines is always left-aligned regardless of settings
- Files: `src/gen-xml.ts:1440`
- Trigger: Adding text to line shapes
- Workaround: None known

**Table Line Height Calculation:**
- Symptoms: Row heights may not account for cell margins properly
- Files: `src/gen-tables.ts:627`
- Trigger: Tables with custom margins
- Workaround: None known

---

## Security Considerations

**Environment Detection via typeof require:**
- Risk: `src/gen-media.ts:14` uses `typeof require !== 'undefined'` to detect Node.js environment
- Files: `src/gen-media.ts:14-16`
- Current mitigation: Browser build sets `browser` field in package.json to mock fs/path
- Recommendations: Consider using a more robust environment detection pattern

**File System Access in Node.js:**
- Risk: Media encoding reads files directly from disk
- Files: `src/gen-media.ts:47-48`
- Current mitigation: None - intended behavior for Node.js usage
- Recommendations: Validate paths to prevent directory traversal attacks

**XHR Requests for Images:**
- Risk: Browser environment uses XMLHttpRequest without security context validation
- Files: `src/gen-media.ts:81-117`
- Current mitigation: None
- Recommendations: Consider using fetch with security headers

**No Input Sanitization:**
- Risk: User-provided `objectName` and paths are used in XML generation
- Files: `src/gen-objects.ts:695-697`, `src/gen-xml.ts`
- Current mitigation: `encodeXmlEntities()` used for names
- Recommendations: Audit all user inputs for XML injection vectors

---

## Performance Bottlenecks

**Synchronous Media Encoding in Node.js:**
- Problem: Images loaded with `fs.readFileSync()` blocks the event loop
- Files: `src/gen-media.ts:47`
- Cause: Synchronous I/O for local file reading
- Improvement path: Use async I/O (fs.promises) for non-blocking operation

**In-Memory ZIP Generation:**
- Problem: Entire presentation built in memory before export
- Files: `src/pptxgen.ts` (JSZip usage)
- Cause: No streaming support in JSZip integration
- Improvement path: Implement chunked/streaming output for large presentations

**Duplicate Media Detection is O(n^2):**
- Problem: `candidateRels.forEach()` nested loop for duplicate detection
- Files: `src/gen-media.ts:28-36`
- Cause: Simple array-based deduplication
- Improvement path: Use Set for O(1) lookup

**No Image Lazy Loading:**
- Problem: All images on a slide are processed even if not visible
- Files: `src/gen-media.ts:encodeSlideMediaRels()`
- Cause: Batch encoding of all media upfront
- Improvement path: Implement lazy loading for off-screen slides

---

## Fragile Areas

**Media ID Depends on Relationship ID:**
- Files: `src/gen-xml.ts:675,692`
- Why fragile: Media IDs derived from `mediaRid + 2` creates hidden dependency
- Safe modification: Decouple media element IDs from relationship IDs
- Test coverage: Limited testing for media ID generation

**Table ID Formula:**
- Files: `src/gen-xml.ts:175`
- Why fragile: `intTableNum * slide._slideNum + 1` formula not stable across table reorder
- Safe modification: Add user-specified ID override option
- Test coverage: No tests for table ID stability

**Chart Field UUID Generation:**
- Files: `src/gen-charts.ts:1141,1152`
- Why fragile: Uses Math.random() for UUIDs (not cryptographically secure)
- Safe modification: Use crypto.randomUUID() or similar
- Test coverage: None

---

## Scaling Limits

**Memory:**
- Current capacity: Entire PPTX loaded in JSZip memory (no streaming)
- Limit: Large presentations with many high-res images may exceed memory
- Scaling path: Implement streaming output or chunked processing

**File Descriptors (Node.js):**
- Current capacity: Each image file opens a descriptor during encoding
- Limit: Exhaustion when processing hundreds of images
- Scaling path: Implement connection pooling or batch processing

**Browser Memory:**
- Current capacity: Base64 encoding of images in browser memory
- Limit: Large images or many images causes browser tab crash
- Scaling path: Implement streaming/chunked upload for browser

---

## Dependencies at Risk

**jszip (^3.10.1):**
- Risk: No major known issues but updates may break compatibility
- Impact: Core functionality (PPTX export) depends on this
- Migration plan: Monitor for security issues; test thoroughly on minor updates

**image-size (^1.0.0):**
- Risk: Used for media dimension detection; not actively maintained
- Impact: Could fail on unusual image formats
- Migration plan: Consider alternative or native solutions

**@types/node (^18.7.3):**
- Risk: Dev dependency; type definitions may drift from runtime
- Impact: Type checking may not reflect actual Node.js behavior
- Migration plan: Keep updated with LTS releases

---

## Missing Critical Features

**Custom Element IDs for Animation:**
- Problem: Users cannot specify custom IDs for shapes/text/images
- Blocks: Animation targeting, external references
- Priority: High

**Streaming Output:**
- Problem: Entire presentation built in memory
- Blocks: Large presentation generation, memory-constrained environments
- Priority: Medium

**Unit Consistency:**
- Problem: Library uses pt but PowerPoint uses inches internally
- Blocks: User confusion, potential range validation issues
- Priority: Medium

---

## Test Coverage Gaps

**XML Generation:**
- What's not tested: ID assignment, XML entity encoding edge cases
- Files: `src/gen-xml.ts`
- Risk: XML corruption with special characters in names
- Priority: High

**Media Encoding:**
- What's not tested: Duplicate detection, error handling for corrupted images
- Files: `src/gen-media.ts`
- Risk: Silent failures or incorrect fallback behavior
- Priority: Medium

**Table Generation:**
- What's not tested: Table ID stability, row height calculation
- Files: `src/gen-tables.ts`
- Risk: Tables render incorrectly with certain configurations
- Priority: Medium

**Chart Rendering:**
- What's not tested: Multi-chart axis alignment, radar chart styles
- Files: `src/gen-charts.ts`
- Risk: Charts render incorrectly or throw errors
- Priority: Medium

---

*Concerns audit: 2026-06-10*