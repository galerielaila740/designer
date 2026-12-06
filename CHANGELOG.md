# Engineering beta changelog

This is the development history, not a production approval log.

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
