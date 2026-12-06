# Engineering roadmap

## Current baseline
engineering-beta; Beta 01 validation/isolation changes and Beta 02 adjustable section implementation exist in current code. They are experimental; browser and fabrication validation remain outstanding. No separate live deployment is confirmed. main is production and must not be changed.

## P0 — baseline and release isolation
Capture commit, build reproducible smoke tests, verify all beta storage/network paths and visible warnings. Confirm an independent Pages repository/site with owner; do not switch original Pages source. Verify published URL and assets before claiming deployment.

## P1 — geometry and validation
Resolve factory depth/back/door rule ambiguities; establish unit-specific construction profiles. Audit pinned column/zone/drawer dimensions, manual overrides and invalid parts. Block manufacturing outputs on fatal validation, keep clearly marked preview. Add stable part identities and regression fixtures.

## P2 — complete 2D
Validate betaSlicePart/betaDrawSection with exact polygon and box fixtures. Cover corners/rotations and unsupported shape reporting; add section lines, cut direction, clear dimensions, labels, line weights and multiple sections. Make print/PDF and drawing DXF use the same canonical geometry. Compare with approved AutoCAD sheets.

## P3 — 3D & construction
Audit unit-by-unit geometry, shared sides, top/bottom/plinth, notches, corners, slopes, drawer/door movement and hardware collision. Add diagnostic overlays and selective piece inspection. Keep rendering appearance separate from manufactured geometry.

## P4 — workshop/BOQ
Unify part IDs, blanks, edge bands, grain, material, quantities and machining. Reconcile legacy cut paths, nesting, hardware/glass/aluminum/lighting. Keep cutting DXF disabled until end-to-end verification; prevent invalid manufacturing export.

## P5 — workflow/UX
Design / Technical / Production modes as a proposal, not a mandated redesign. Prioritize fewer steps, rapid free drawing, inheritance of shelf depth, predictable edits, cross-selection in 3D/2D/list, mobile/desktop responsiveness and project compatibility.

## P6 — pilot
Run independently approved reference projects for straight/L/U wardrobes, special notches, desks/dressers/TV/free units and kitchens. Technical-office signoff and supervised test build. Maintain rollback and version history. Release only with explicit owner approval.

## Definition of done per milestone
Reviewable commit, reproducible tests and actual results, documented limitations, no production side effects, owner acceptance for fabrication-related defaults. Prefer incremental fixes over a wholesale rewrite.

## P1 clarification — material-dependent thickness
Treat material/thickness variant resolution as a P0 engineering requirement within P1, before certifying geometry or workshop outputs. Audit existing material library and roleThk paths, implement validated per-part resolution where missing, then run MAT-01–05 and mixed-thickness construction fixtures. Request approved supplier catalogue rather than assuming stock values.

## Priority adjustment: material-driven geometry
Start P0/P1 audit with existing material library, assignment resolution and physical board thickness parity. Use MAT-01..08 fixtures before expanding other unit families. Preserve current single-thickness record model. Then address fatal validation/export gates, dimensional pins, section parity and workshop reconciliation. Time-box the first Codex session by evidence and milestones rather than promise complete fabrication readiness overnight.
