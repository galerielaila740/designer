# Engineering verification plan

No comprehensive browser or production certification has been established. Cases below are proposed acceptance fixtures, not test results. Use synthetic data, record input/state JSON, expected independent calculations, actual outputs, tolerance, code revision and PASS/FAIL/NOT RUN. Confirm tolerance with production; for initial exact integer-mm arithmetic fixtures compare within 0.1 mm as a test convention, not a machining tolerance.

| ID | Fixture / expected invariant |
|---|---|
| DIM-01 | Straight wardrobe W=1000 H=2400 P=100 T=18 mm, full-width top/bottom; conditional side height 2264 mm and internal width 964 mm. Depth explicitly not asserted pending conflicting rules. |
| DIM-02 | Clear width 1000 mm; pinned columns 600+600 plus auto: validation error, no fabrication export; no overflow silently accepted. |
| DIM-03 | Clear width 1000 mm; pinned 400 and auto: 400/600 mm assuming input width already net of partitions. |
| DIM-04 | Drawer available 500 mm, three requested 200 mm fronts, 3 mm gap: infeasible, warning and export blocked; no silently approved resizing. |
| DIM-05 | Current drawerFaces convention subtracts n gaps: 500 mm, two drawers, 3 mm gap, one pinned 200 mm -> auto 294 mm; confirm actual physical gap convention with owner before certifying. |
| DIM-06 | Empty, zero, negative, NaN, huge and out-of-range inputs: error, no disappearing pieces without explanation. |
| DIM-07 | Pinned zone heights exceed space; detect any zoneHeights rescaling; preserve valid pins. |
| SEC-01 | Box x=10 y=20 z=30 w=40 d=50 h=60 cm: A-A at x=30 => y20..70/z30..90; B-B at z=60 => x10..50/y20..70; outside => empty. |
| SEC-02 | Shelf depth override and unequal drawer fronts appear at actual positions in 3D and section; move plane and verify intersection membership. |
| SEC-03 | Concave extruded notch, ring/hole, sloped panel; compare analytic intersection to mesh, no filled voids; test cut at vertices/edges. |
| SEC-04 | L/U and diagonal corner, rotated units, rod both orientations, closed aluminum/glass door; compare coordinate convention and unsupported warning. |
| SEC-05 | Compare tab sections, printed PDF sheets and exported drawing; correct cut line, direction, dimensions, scale and no duplicate labels. |
| PART-01 | Two same-name/same-size parts; edit one via stable ID only, verify other unchanged across views and workshop. |
| CUT-01 | Single approved finished board with 1 mm band on opposite edges: if the approved blank deduction is band thickness, expected blank length = finished length minus 2 mm. Test all edge permutations and prevent double deduction. |
| CUT-02 | 6/8 mm back, shelves of different depth, grain matching and mixed material sheet sizes; quantities and IDs reconcile. |
| CUT-03 | Notched blank, grooves, drilling, oversized board, nesting rotation/kerf/trim; no unsupported shape treated as complete CNC file. |
| BOQ-01 | Reconcile physical boards, hardware, glass, aluminum and lighting with independent counts; no duplicates from animation/hidden meshes. |
| UX-01 | Draw straight cabinet, L/U, kitchen, desk, dresser, TV/free unit; add/move/delete/undo, save/reopen, resize, mobile and desktop. |
| ISO-01 | Original and beta storage isolated; no production network writes, no original Pages changes. |
| REG-01 | Load old project fixture, compare unchanged valid geometry and save/load round trip. |

## Gate sequence
1. node --check on changed JS; pure function assertions (Node).
2. Headless browser smoke tests if available: console errors, load/save, key workflows, screenshots and SVG inspection.
3. Cross-output invariant tests using actual computeAll/workshop data; independent reference calculations, not the same formula twice.
4. Technical-office comparison to approved historical drawings/cut lists and physical supervised sample before production approval.

Add executable tests to a dedicated tests/ directory. Keep test-only helpers separate from production state. Document test command and output in each PR. Do not report this checklist as executed.

## Material-dependent thickness regression fixtures (synthetic)
- MAT-01: W=1000 mm, H=2400 mm, P=100 mm; top=18, bottom=25, left=16, right=19 mm. Under the stated full-width construction, side height=2257 mm and clear width=965 mm. A 25 mm internal partition leaves 940 mm total net column width. Verify 3D, sections and board list independently.
- MAT-02: Same material family with two thickness variants; select each in turn, ensure correct part thickness, cut grouping, sheet specification and price; no accidental grouping by name alone.
- MAT-03: Mixed carcass/shelf/back/front thicknesses and change a shelf variant; check actual shelf geometry, affected free heights and section, preserving valid locked dimensions.
- MAT-04: Unknown thickness, incompatible override or unavailable material variant: clear validation error, fabrication export blocked. Save/reopen preserves variant and thickness; old projects migrate without silent changes.
- MAT-05: Change asymmetric side/top/bottom thicknesses in a valid model, verify joinery, drawer/door clearances and hardware against approved references; no stale cache or unintended resizing.

## Additional material regression fixtures (synthetic, not actual stock)
| ID | Fixture / expected invariant |
|---|---|
| MAT-01 | Same material family, separate 16 and 19 mm records: both remain available with their distinct catalog/price/IDs after save/reload. |
| MAT-02 | W=1000 mm, left side 16 mm and right 19 mm: clear opening 965 mm if no other allowances; H=2400 P=100 top 19 bottom 25 -> between-panel side height 2256 mm. Conditional construction only. |
| MAT-03 | Mixed 16/18/19/25 mm boards and 6/8 mm backs across units and roles; compare material-record thickness, actual physical geometry, sections, workshop and BOQ. |
| MAT-04 | Change only shelf material from 18 to 25 mm; shelf thickness and affected clearances update, unrelated pinned geometry stays unchanged when feasible. |
| MAT-05 | Decimal 18.5 mm record; round-trip without truncation. Unknown material ID, missing/zero thickness or conflicting overrides must warn and block fabrication rather than silently substitute MDF. |
| MAT-06 | Narrow board where an in-plane dimension is smaller than thickness; verify explicit board frame, cutting dimensions, grain and drilling. |
| MAT-07 | Per-unit and part-level material overrides, drawer hardware-specific thickness, layered assemblies, notches, back grooves; no incorrect global thickness or double deduction. |
| MAT-08 | Save/reopen mixed material project and change catalog metadata; no silent changes to previously approved job without explicit revision. |

## Phase 1 run at 3f6b784

From the checkout, run `python tests/phase1.py`. Set `CHROMIUM` to the browser executable if needed. Inputs, fixture IDs, expected values and assertions are in `tests/phase1.js`. The two earlier MAT numbering schemes overlap, so each executable case also has a descriptive name. Distances are centimetres in the model and millimetres in the material records. Geometry comparisons allow 0.1 mm for these fixtures.

Chromium 156.0.8078.79, Playwright 1.62.0, Node 24.22.3. Result: **101 browser cases passed, 0 failed, 0 uncaught page errors**. Of these, 19 are focused assertions or integration cases and 82 are family smoke cases. Five JS syntax checks passed (p1–p4 and the test script). Three additional Node pure-function assertions passed for the 400/600 column split, 294 mm automatic drawer front and section plane outside a box.

| Fixture and route | Measured result |
|---|---|
| DIM-01, straight wardrobe | 2264 mm side height and 964 mm opening. No depth assertion. |
| MAT-01/02, 1000 × 2400 mm open wardrobe, 100 mm plinth | 16/19 mm sides gave a 965 mm opening. A 25 mm partition left 470 mm on each side. With a 25 mm bottom, 18 and 19 mm caps gave 2257 and 2256 mm side heights respectively. Verified contacts, partition section and workshop/legacy cutting thicknesses. |
| MAT-03/04, two adjustable 25 mm shelves | Baseline placed shelf bottoms at 860.7/1621.3 mm and listed 18 mm stock in the legacy cut rows. Fixed bottoms were 856/1619 mm. Both shelf sections measured 25 mm, including the SVG paths in the visible A–A tab. Checked closed WebGL mesh vertices, cut quantity two and one nested sheet. A synthetic sheet price increase of 37 raised the estimate by 37. |
| MAT-01/05/08 and REG-01, project serialization | 16 and 18.5 mm same-name records reopened with distinct IDs, sheet widths and prices after catalog metadata changed in memory. A legacy 17 mm standalone ID survived load and material sync. These are synthetic historical formats. |
| MAT-03/06/07 and DIM-06 | A 10 mm-wide, 18.5 mm-thick free board retained its authored thickness axis and material. Zero, negative, NaN and infinite free-board extents generated issues. Separate units produced one 6 and one 8 mm back. A two-layer hanging shelf at two levels gave four 25 mm pieces and 350 mm overall stack height. The tested bench used two 3 mm drawer bottoms in contact with their box sides. |
| DIM-02–05/07 and MAT-04/05 | Feasible pin calculations preserved requested values. Infeasible columns, drawers, zone pins, an unknown ID and an unavailable color thickness blocked tested output paths. Direct CNC and Excel button clicks made zero writes for the unknown material. A fatal issue in the second room blocked the all-room guard and restored the original room. |
| SEC-01/02 | Analytic A–A and B–B box intersections and empty outside slice passed. Shelf coordinates matched the closed mesh and rendered A–A section. |
| Family smoke | Ran `computeAll` and workshop-based pricing for all 17 ITEM_T entries, all base/wall/tall kitchen menu entries, straight, corner L/diagonal, open/free, floating, filler/gap, desk/vanity/dresser/console, folding, buffet and TV examples. Also ran every FURN_T room furniture entry, including display-only objects. Six configurations emitted blocking model issues, listed in KNOWN_ISSUES.md. |

NOT RUN: full GUI edit/undo/mobile and file-picker workflows, multi-unit U/rotated plan parity, printed PDF/DXF content comparison, independent hardware/drilling, nesting and machine validation, supplier reference jobs and physical fabrication. The tests compare normal calculations and selected output routes. They do not establish production tolerances or exhaustive option coverage.

## Factory-pilot regression run

Run `python tests/phase1.py --focused`, then `python tests/phase1.py`. The focused run passed 31 cases. The complete run passed 113 cases including all 82 existing family smoke cases, with no uncaught page errors. The full run reported six intentional part-level fabrication holds across the slope, round-end and table fixtures.

| Fixture | Verified values and behavior |
|---|---|
| Folding desk | One 1064 × 50 × 18 mm finished wall fixing sits against the 6 mm back. Its 1 mm edge band on four edges gives a 1062 × 48 mm blank. Both cutting lists agree on finished dimensions, thickness and quantity. |
| TV and laundry shelves | Two 1800 × 300 × 18 mm TV shelf boards and two 640 × 624 × 18 mm laundry shelf boards represent the modeled 36 mm stacks. Counts and finished dimensions agree in both cutting lists. |
| Flat hinged wardrobe and drawer fronts | Two 2200 × 498.5 mm door fronts and three 420 × 231.3 mm drawer fronts. Four 1 mm bands deduct 2 mm from each blank axis. Vertical door grain and horizontal drawer front grain remain aligned with the selected stock direction during nesting. A sheet too short along the required grain blocks export even if the preview proposes a join. The mixed-stock fixture measured 18.5 and 16 mm respectively in the closed WebGL meshes and both lists. |
| Grooved wood drawers | Three 429 × 417 × 3 mm bottom blanks match the 3D parts and both lists. Both lists also agree on six side panels and six front/back box panels. The tested bottom extends 7.5 mm into the sides. The export guard rejects a groove as deep as the side thickness. |
| Aluminum doors and banded corners | Eight aluminum frame members appear in the two-door preview. No wood door rows are generated for them, and production export is blocked. The 1000 × 1000 mm L top and 900 × 900 mm diagonal top match the closed WebGL vertices and the undeducted workshop contours. Unverified band deductions on their contours block export. |

All stock measurements above are from synthetic fixtures. Physical measurements and signed hardware, profile and machining specifications were unavailable.


## Owner-approved wardrobe depth and blakar fixtures — 2026-12-07

Independent expected results in mm. The DEP, BLK and FRONT fixtures are executable in `tests/phase1.js` and run with `python tests/phase1.py --focused`.

- DEP-01: straight wardrobe D=600, left/right/top/bottom physical depth 580; rear datum unchanged, front setback exactly 20. Verify geometry, sections, elevation depth annotation, both cut paths and BOQ. Door thickness excluded from entered D.
- DEP-02: D=450 gives 430; repeat at D=750 gives 730. Changing door material/thickness must not change board depth or nominal D.
- DEP-03: D=20 or less is invalid; preserve entered input, warn and block fabrication. Do not silently clamp. Back groove specification remains separate.
- BLK-01: D=600 with continuous sides and between-sides upper divider; preserve main assembly, all applicable carcass boards depth 580; compare expected shared/independent part counts against main.
- BLK-02: same depth with split sides and one shared horizontal board; no duplicate shared board in either cut path.
- BLK-03: same depth with independent upper box; separate lower top and upper bottom, both counted once and depth 580.
- BLK-04: repeat with different valid material thicknesses, upper/lower wood/aluminum combinations, and a corner unit. Validate 3 mm vertical gap and 5 mm horizontal aluminum adjacency independently.
- FRONT-01: two equal leaves occupying a 1000 mm finished front span after outer gaps, with one aluminum leaf and one 5 mm internal gap: each finished width 497.5.
- FRONT-02: finished 500 x 2000 wooden leaf, four 1 mm bands: blank 498 x 1998. Aluminum leaf of same finished size: supplier row 500 x 2000, no wood blank.
- CONT-01: 1000 x 1000 orthogonal L contour, band only on notch edges; outside envelope remains unchanged; preserve edge identities and machining datum. Keep fabrication hold until full integration is verified.

Run fixtures on current integrated beta; compare against main for assembly mode and legacy compatibility, not for superseded depth arithmetic. No physical fabrication certification implied.

Phase 3 Chromium run. The focused suite passed 45 cases, including 11 DEP, BLK and FRONT cases. The full run passed 127 cases with zero uncaught page errors. The slope, round-end and table smoke cases reported their six existing fabrication holds. The drawing dimension, pilot reference and contour reference scripts passed 4, 7 and 6 Node assertions respectively.
