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
