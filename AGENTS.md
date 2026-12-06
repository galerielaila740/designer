# Galerie Designer — agent instructions

## Mission
Build a reliable furniture design-to-manufacturing system for the technical office. Correct geometry, traceable parts and reproducible production data take precedence over feature count or visual polish.

## Branch and safety
- Work from engineering-beta only; create task branches from it where appropriate. Never modify, merge to, deploy over, or change the Pages configuration of main without explicit owner approval.
- Keep beta isolated from production servers, credentials, customer projects and original browser storage. Do not re-enable cloud connections or old cutting DXF just to make a feature appear functional.
- Never include secrets or customer data in commits, logs, tests or documentation. Use synthetic fixtures.
- No output is approved for fabrication merely because checks pass. Technical-office signoff remains mandatory; invalid or incomplete geometry must be conspicuous and block production-ready exports. Preview may remain available with a visible warning.

## Read before changing code
FACTORY_STANDARDS.md, GEOMETRY_RULES.md, TEST_CASES.md, KNOWN_ISSUES.md, ROADMAP.md, CHANGELOG.md. Confirm current branch and HEAD; inspect actual code rather than relying on old summaries. In case of conflict, approved factory rules and explicit owner instructions take precedence; record unresolved items instead of guessing.

## Repository map
Static browser app: index.html; js/p1.js (design, computation, 2D, workshop/BOQ); js/p2.js (rendering library); js/p3.js (3D); js/p4.js (plan/room tools); lib/ (PDF libraries). Large bundled scripts: prefer small surgical changes and gradually extract pure functions with tests. Do not rewrite the whole application or reformat vendor libraries.

## Required workflow
1. Reproduce issue; identify function and input fixture. State expected vs actual.
2. Trace computeAll() and downstream consumers. Preserve existing legitimate behavior and project-file compatibility. Make a small, reviewable change.
3. Run syntax checks (node --check on js/p1.js, p3.js, p4.js and changed JS), focused automated tests and available browser tests. If environment prevents a test, state NOT RUN and why.
4. Compare 3D, 2D, cut list and BOQ for the same model. Test invalid inputs as well as happy paths.
5. Report changed files, exact tests/results, residual risks and migration implications. Update KNOWN_ISSUES and CHANGELOG. Never claim visual, browser or production verification without evidence.
6. Commit only to the approved beta/task branch; no automatic merge to main. Do not deploy to production.

## UX and localization
Arabic RTL, concise labels, visible units, keyboard/mouse and mobile where feasible. Keep manual dimensions unchanged when valid; never silently normalize invalid pinned dimensions. Preserve design freedom, per-part overrides and undo/save behavior. Respect existing projects.

## Mandatory material-dependent thickness rule
Owner clarification: board thickness varies with selected material. Never treat S.thk=18 or any global thickness as authoritative for every part. Resolve the selected material/thickness variant for each physical part, propagate it to geometry and all downstream outputs, and validate incompatible overrides. Existing material/role thickness mechanisms must be audited before introducing new ones. Preserve saved projects; flag unknown material specifications instead of guessing.

## Material thickness — owner clarification
Preserve existing one-material-record/one-thickness library model (matLib, catalog, code and project color slots). 18 mm is a fallback/working example only, not a universal manufacturing rule. Resolve each board's actual material and thickness before calculating dependent geometry; test mixed thicknesses across all consumers. Do not redesign the library or connect beta to live factory data. Missing or conflicting thickness must be flagged; never silently approve a fallback for fabrication.
