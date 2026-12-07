# Engineering beta changelog

This is the development history, not a production approval log.

## Sliding wardrobe leaf layout

- Distribute sliding leaves across the clear span before rounding their ends to 0.1 mm. Flat sliding fronts use the same finished dimensions and material in the model, workshop and legacy cut list.
- Report same-track overlaps and infeasible openings as fabrication errors.

## Phase 4 — simple cutting list

- The cutting tab defaults to grouped rectangular blanks and retains the existing advanced sheet, label and export workflow.
- Workshop grouping preserves distinct default edge treatments for equal finished dimensions. Saved group overrides remain a fallback. The simple list groups by validated raw dimensions and keeps finishing details and part provenance.
- The guarded print report includes project and part details. The simple preview shows geometry issues and holds for shaped and split pieces.

## Phase 3 — wardrobe depth, blakar and aluminum supplier orders

- Wardrobe carcass boards use nominal depth less 20 mm at the front. The existing rear datum and blakar assembly options are retained. Straight elevations show the nominal and board depths in millimetres.
- Straight hinged fronts and coplanar leaves on corner arms use a 5 mm horizontal gap at aluminum adjacencies. Tested stacked overlay fronts use 3 mm vertically. Lower and upper leaves use their own material styles to determine horizontal gaps.
- Aluminum supplier rows use finished dimensions from closed geometry to 0.1 mm. Wood blanks still use the configured edge-band deductions. DEP, BLK and FRONT fixtures run with the focused browser suite.

## Beta 02 — adjustable section preview
Commit 2db3ae857a6c2da18316921ec4f33a17bd2cc912 (verified from branch).
- Added betaSlicePart and betaDrawSection using computeAll().parts; section planes adjustable by numeric/range inputs.
- Replaced drawSectionAA/drawSectionBB section-tab paths; handles box and some extruded polygon/ring intersections and rod approximation; reports unsupported parts.
- Limits: full browser and mesh parity not established; printed sheets/export parity and transformed shapes require verification. Not approved for manufacture.

## Beta 01 — validation and isolation
Commit a4b32e36cbbf9609b2bf41e60991eb6d79b1ea2d.
- Added drawer/column feasibility checks and warnings, preview fallback for conflicts.
- Added warning on a free-unit invalid-part path; updated preCheck message.
- Added beta browser storage namespace and connection restrictions, isolated from production server.
- Disabled old cutting DXF.
- Prior conversation reported focused calculation/syntax checks, but no reproducible test log is committed; rerun before relying on them. No full browser or fabrication certification.

## Documentation handoff
- Seven agent, factory, geometry, test, roadmap, issue and history documents prepared for Codex on engineering-beta.
- Factory standards are working owner-stated rules; contradictory depths and unspecified hardware explicitly pending.
- No application code changes in this documentation commit. No change to main or Pages settings.

## Material thickness specification clarification
- Owner confirmed board thickness varies by material; 18 mm is not a universal fixed value.
- Updated agent rules, factory standards, geometry formulas, roadmap, known issues and five synthetic regression fixtures to require material/thickness variants and mixed-thickness construction.
- Documentation only; no application code or tests changed/executed in this commit.

## Owner clarification — material thickness
Documentation updated: board thickness follows selected material; existing library intentionally uses one thickness per record. Added material resolution contract, eight synthetic regression cases and three audit issues. Documentation only; no application code, production catalog, main or deployment changes.

## Phase 1 — geometry and materials, first verified increment

Branch `phase1-geometry-materials` starts at engineering-beta `93c199d`. The application and regression suite were tested at `3f6b784`.

- Straight open shelf zones resolve the unit or individual shelf variant before distributing free height. Glass, double layers and shoe-shelf lips have separate physical extents. Shelf cuts retain the selected record ID.
- Basic rectangular, open straight wardrobes now use the individual side, cap and partition thicknesses when calculating clear openings, back spans and shelf positions. The supported path uses full-width caps and a plinth or floor base. Door, drawer, split-cap, painted assembly and upper-cabinet construction still need separate verification.
- Free boards carry their authored axis and material into workshop calculation. Kitchen floating shelves use their selected front finish for board thickness, double-layer offset, cut thickness and stack height. Item drawer bottoms meet the drawer sides at their top face and use the bottom material.
- Project saves include the material library with the existing catalog, code and project-color relationships. Legacy standalone material IDs survive synchronization. Unavailable color thicknesses and physical board/material disagreements produce errors. Workshop rows report the physical blank thickness.
- Infeasible pinned zones and excluded invalid parts now enter model diagnostics. Live workshop file, label, report, pack, glass-order and sheet entry points check before output. CSV and CNC handlers rebuild workshop data. Multi-room workshop checks restore the selected room. Production work-order actions have a current-design check. Historical documents and downstream file contents still require independent inspection.

Run `python tests/phase1.py` with Python Playwright and Chromium. The runner uses a fresh browser profile and serves repository files through intercepted local requests. See TEST_CASES.md for observed measurements and KNOWN_ISSUES.md for the six family fixtures with outstanding model errors.

## Phase 1 — factory-pilot cut checks

- The folding-desk wall fixing uses carcass stock and sits against the inside face of the back. TV and laundry shelf models emit two stock-thickness boards and two cuts per shelf. The grooved drawer bottom includes its full blank in closed geometry and in both cutting lists.
- Matching legacy flat-front rows on straight units now carry the material, finished dimensions and thickness of the workshop face. Grain-constrained nesting uses the catalog sheet axis. Oversized automatic joins, nonpositive cut sizes and unverified deductions on shaped edges block production export.
- The sloped roof, curved plinth and solid-section wooden table legs retain their preview geometry and are held out of sheet cutting pending fabrication details. Aluminum door export is held pending supplier profile, joint and glass-deduction specifications.
- The existing runner supports `--focused` before the complete family suite. See TEST_CASES.md for the measured fixtures and KNOWN_ISSUES.md for the production holds.
