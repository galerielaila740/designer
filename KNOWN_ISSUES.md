# Known issues and verification debt

Status at engineering-beta baseline 2db3ae857a6c2da18316921ec4f33a17bd2cc912. Severity describes potential manufacturing impact; not all items are reproduced in current browser.

| ID | Priority | Status and evidence |
|---|---|---|
| K01 | P0 | drawerFaces now checks feasibility and keeps feasible pins; invalid case calls betaLegacyDrawerFaces for preview and betaIssue. Need confirm error survives all computeAll passes and blocks every manufacturing export. |
| K02 | P0 | colWidths now checks feasibility and produces scaled fallback with betaIssue. Need hard export gate; minimum widths/gap interpretation need approval. |
| K03 | P0 | zoneHeights still includes scaling of pinned sums when over capacity. Audit and test; do not silently accept fixed-dimension changes. |
| K04 | P0 | buildFree invalid-part warning added on one path; audit all other silent skips (including computeAll0 P helper). |
| K05 | P0 | preCheck is partial, not comprehensive collision or production validation. Current warning wording improved; verify hard blocking, not just a dialog. |
| K06 | P0 | Legacy exportDXF disabled in beta. Audit all alternate cutting/DXF/PDF/export paths and parity with workshop(). |
| K07 | P1 | partEditPass/buildSliding previously matched parts by name/dimensions; audit exact current paths, introduce stable IDs and duplicate-part fixtures. |
| K08 | P1 | Old section tab replaced by betaSlicePart/betaDrawSection in Beta 02. Verify shape holes/rings, polygon edges, cylinders, rotated corners, actual 3D transforms, unit bounds and omitted parts. Current section is closed-position preview, not approved production drawing. |
| K09 | P1 | Printed sheets/other 2D consumers not demonstrated to use Beta 02 section geometry; audit independently. |
| K10 | P1 | boardsOf/workshop paths need reconciliation with computeAll().cut, faces, furniture, cut allowances, grain, hardware and nesting. |
| K11 | P0 | The owner confirmed a 20 mm front setback for wardrobe boards and the clearances documented in FACTORY_STANDARDS.md. Back and groove details, butterfly fittings and supplier hardware dimensions still require confirmation. |
| K12 | P0 | Beta network/storage isolation added, but verify all direct storage access, external scripts and network paths in browser. No original projects or cloud writes allowed. |
| K13 | P1 | No confirmed independent live beta URL; connector cannot create repo/configure Pages in current workflow. Owner setup needed; do not alter original deployment. |
| K14 | P1 | Large bundled scripts impair maintainability. Extract pure helpers with regression coverage gradually. |
| K15 | P0 | Full browser, print, project compatibility and actual factory tests not certified. Report NOT RUN when unavailable. |

Close only with reproduction, test evidence, commit and verified downstream impact. Keep open if only a warning or partial mitigation exists.

- **K16 (P0): material-dependent thickness.** Owner clarified thickness varies by material. Existing roleThk and material logic must be traced end-to-end; search hard-coded/global thickness assumptions and verify mixed/asymmetric thickness geometry, section/BOQ/cut grouping, export validation and legacy save compatibility. Actual material catalogue remains pending. See MAT-01–05. Open until tested.

## Material audit additions
- K16 (P0): owner confirms variable board thickness. Audit roleThk vs actual generated part geometry and later applyMats assignment; role-specific sides/ceilings and all S.thk consumers need coverage. Do not assume this mismatch is reproduced for every unit.
- K17 (P0): matById falls back to base MDF on unknown ID; assess manufacturing validation so missing material is not silently approved. syncColorMats may reset unavailable thickness; preserve historical job intent and flag conflicts.
- K18 (P1): pieceFrame derives thickness axis from smallest extent unless pc override; test narrow/irregular boards, explicit axis and downstream machining.
- Existing library's single-thickness records are intentional, not a bug requiring multi-thickness arrays. Actual server catalog remains unverified.

## Phase 1 audit at 3f6b784

The review followed the material library, catalog and color slots through derived materials, project/distribution/unit/part assignments, geometry construction, late editing and cut aggregation. Code inspected included the straight/corner/open/free, kitchen, desk and item builders in p1, movable room furniture in furnAll, the rendering library in p2, closed part-to-mesh transforms in p3, and plan/island placement in p4. See TEST_CASES.md for executed family coverage.

| Open issue | Evidence and remaining work |
|---|---|
| K16, structural construction | The open straight rectangular fixtures pass. Closed doors, runners, inset/overlay clearances, shared/stacked panels, complex corners, sloping/notched and layered assemblies still have construction paths driven by a common thickness. A 25 mm ceiling on the tested closed cabinet correctly blocks output when geometry remains 18 mm. Changing construction mode can move a model outside the verified open-carcass path. Island creation in p4 also reads global thickness. |
| K16/K18, six smoke fixtures requiring review | Fold desk wall fixing: 6 mm geometry with 18 mm assigned. TV shelf and laundry shelf: 36 mm geometry with 18 mm stock. The sloping roof and curved plinth measure 600 and 80 mm along the inferred board frame. Four 60 mm square table legs are classified as 18 mm sheet stock. These are errors in the generated model or its board classification. Their intended blanks, lamination and purchase rules require review. |
| K17, historical materials | New saves include the library. Unresolved references block the checked workflow and color slots keep conflicting thicknesses for review. A pre-snapshot job with absent catalog data cannot reconstruct a supplier specification. Recovery of every historical derived base/color record and deliberate reapproval of catalog revisions still need real examples. |
| K01–K05, dimensions and constraints | Covered column, drawer, zone and free-board failures produce errors. Global and per-builder clamps, unsupported oversized inputs, suppressed optional geometry and overrides after construction still need broader negative tests. Unit collision, grain, hinge sweep and hardware-specific machining are incompletely validated. |
| K06/K08–K10, dependent outputs | Closed 3D, tab sections, both cut paths and sheet price were reconciled for specific boards. Legacy elevation, room placement, print layouts and drawing DXF use additional calculations. Nest splitting, holes, orientation, all edge permutations and complete hardware/lighting quantities remain open. Archived or manually edited work orders are snapshots and need independent revision checks. |
| K11/K15, factory evidence | The conflicting bottom-depth rules, groove reference, hardware specifications and production tolerances remain unresolved. No supplier catalog, signed reference drawing, machine test or supervised sample was supplied. |

The six smoke cases above completed calculation and pricing. Their blocking issues are expected review output from the current suite. A smoke pass measures execution and finite results, not construction accuracy.

## Factory-pilot follow-up

The folding-desk rail and two layered shelves now use matching drawing and sheet thicknesses. Six of the original nine parts are still held for fabrication. Their inaccurate sheet rows have been removed from both cut paths.

| Configuration | Production status |
|---|---|
| Straight open wardrobes and tested flat hinged wardrobes | Software verification covers the tested openings, finished wood fronts, configured material, edge deductions, grain and quantities. Obtain technical-office approval for cabinet depth, back construction and hinge hardware per job. Mixed-thickness closed/stacked structural joinery stays outside this coverage. |
| Wood drawers with the tested grooved bottom | Software verification covers the full bottom blank, its engagement in the box and the tested drawer fronts. Runner fit, drill patterns and loading still require the approved hardware specification. |
| Aluminum hinged doors | Export blocked. The preview has generic frame and glazing inputs. Supplier profile, joints, glass deductions and hardware remain pending. |
| L and diagonal corners | The tested finished floor contours and workshop blank envelopes agree. Export is blocked when band deductions would scale the polygon because there is no approved edge-by-edge contour offset. Rotated placement, corner joints and machining still need reference jobs. |
| Sloped roof, curved plinth and four solid-section wooden table legs | Preview only for the held parts. The roof needs its section and end bevel cuts. The curved plinth needs its construction and stock specification. The 60 × 60 mm table legs need approved solid stock or a built-up specification. |
| Folding desk, TV shelf and laundry shelf | The listed board geometry and quantities pass software checks. Wall fixing and the layered shelves still need confirmation of fastening, lamination, edge treatment and any load rating for fabrication. |

Supplier stock measurements, machine validation and a supervised sample build remain outstanding. The listed dimensions use the synthetic catalog or the app's existing stock settings.

## Phase 3 scope

- The DEP fixtures verify straight wardrobe geometry, closed 3D, section, elevation, both cutting lists and pricing. The BLK fixtures verify continuous sides, both split-side forms and the separate upper box. The full-depth divider and existing back require an approved groove or other joinery detail before fabrication.
- The 3 mm vertical gap is verified for the tested hinged overlay layouts. Inset doors separated by a structural board and fronts on separate sliding tracks require hardware and construction checks. Perpendicular corner meetings still require a physical fit check.
- Finished aluminum orders specify the outer dimensions. Internal frame cuts, glazing deductions and hardware remain supplier work. Shaped-board band deductions retain the existing fabrication hold.

## Sliding wardrobe checks

- SLIDE-01 to SLIDE-03 cover leaf alignment at both jambs, closed 3D and section geometry, cutting width and quantity, same-track overlaps, and an overlap greater than the clear span. Supplier track and wheel specifications, full opening travel and drawer access still need verification.
- K07 remains open for depth edits on sliding frame boards and duplicate carcass parts. The flat leaf cuts now use the corresponding named leaf records.

## Phase 4 scope

- Simple reports require a design that passes the existing export guard. Shaped and split pieces require advanced review. Contour coordinates in the simple preview are reference information for that review.
- Saved edge overrides using the earlier shared key still apply to all matching workshop groups until an edge is edited for a specific treatment in advanced mode.
