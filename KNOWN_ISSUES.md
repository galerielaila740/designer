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
| K11 | P0 | Factory depth instructions conflict (2 vs 20 mm for bottom). Back/groove, door gaps, butterfly and supplier hardware dimensions incomplete. No invented defaults. |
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
