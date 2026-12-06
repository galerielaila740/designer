# Geometry and manufacturing data contract

## Coordinate conventions and units
Current computeAll() parts use x/y/z position and w/d/h extents in cm; z is vertical, x width, y depth. Confirm front/back direction and world transforms against p3.js and p4.js for every unit orientation. Settings such as S.thk and S.backThk are in mm, converted by /10 at relevant sites. Prefer explicit mm/cm converters and integer mm or documented precision internally; convert once at boundaries. Avoid rounding intermediate geometry.

## Single source of truth
Design state -> validated construction profile -> computeAll() / canonical part model -> 3D / orthographic elevations / sections / workshop boards / BOQ / exports.
The canonical part records must eventually include stable partId, unitId, role, materialId, geometry, pose, thickness, finished dimensions, edge treatment, grain, cut dimensions, machining and provenance. Use stable IDs independent of labels, ordering and rounded dimensions. Distinguish visible mesh, board blank, finished part and purchased hardware; map one-to-many relationships explicitly.

## Constraints
- Validate finite positive dimensions, allowed thicknesses and clearances. Never silently drop a bad part.
- Fixed dimensions remain fixed if feasible; distribute only unpinned remainder. Reject impossible fixed sums or insufficient residual space. If a preview fallback is used, label it approximate and prevent fabrication export.
- No unintended interpenetration, gaps or unsupported structural connections; allow documented intentional joints, grooves, overlay and hardware contacts. Bounding-box checks are only a first pass.
- Finished dimensions and cutting blank dimensions are distinct. Apply edge band deductions by actual edges and approved process; never double deduct. Keep grain direction and machine allowance traceable.
- Notches, slopes, holes and rings must remain real geometry across all consumers. An unsupported geometry must be marked, not silently converted to a rectangle.
- Door/drawer closed geometry and open animation are separate. Verify collision/sweep and hinge/runner placement using approved hardware.

## Reference formulas (conditional, straight wardrobe only)
For total height H, plinth P, board thickness T, full-width top and bottom with sides between: nominal side height H-P-2T, provided no other construction allowance applies. For width W and two sides, clear internal width W-2T. For n internal partitions of thickness T and no other allowances, total clear column widths W-2T-nT. Depth, back and door formulas remain conditional on approved construction profile; see FACTORY_STANDARDS.md.

## 2D
realElevSvg already consumes computed parts for an elevation path; inspect other legacy/print/export paths independently. Beta 02 introduces betaSlicePart and betaDrawSection for adjustable x-plane A-A and z-plane B-B. Use true closed-position intersections, consistent viewing direction, cut lines on parent view, line weights, dimensions linked to geometry and unit/section references. Test nonrectangular polygons and holes, corner/rotated units, boundary/tangent cuts, cylinders and unsupported shapes. Do not assume 3D shapeGeo handles all shapes identically. Section tab improvement does not prove printed sheets/DXF use the same geometry.

## Workshop and export
boardsOf()/workshop() are current modern board paths; audit faces, furnParts, noBoard, cut dimensions, quantities, material, edge bands, grain, nesting, glass/aluminum and hardware. Reconcile old computeAll().cut consumers. Old exportDXF() remains disabled pending parity. Manufacturing files must be blocked on errors or unsupported operations; verify units, contours, holes, layers and machine compatibility against an approved sample. No machine-ready claims from screen preview alone.

## Material-specific thickness resolution (mandatory)
Resolve material and thickness together for each part before computing geometry: explicit compatible part selection > role/unit selection > approved project default. A catalogue material may offer multiple thickness variants; never infer thickness from material name or texture. Store selected variant identity and resolved thickness in the canonical part; preserve nominal vs measured thickness separately if supplied. Unknown/incompatible choices require validation, not an invented value. Recompute dependent clearances, joinery, panel spans, cut blanks, weight/cost where supported, hardware and machining, sections and elevations. For full-width top/bottom with unequal thicknesses, conditional side height = H-P-T_top-T_bottom; clear width = W-T_left-T_right; subtract each actual partition thickness separately. Shelf and door thicknesses must not be substituted for carcass thickness. Audit existing roleThk(), matForPart(), S.thk/S.backThk, material overrides and every hard-coded thickness. Group cutting records by actual material variant and thickness. Preserve legacy projects by explicit migration and regression fixtures; do not mutate their dimensions silently.
