# Factory standards — working specification

Status: owner-provided working rules from prior design discussions, not a signed production specification. Scope primarily straight wardrobes; do not generalize to kitchens, desks or other construction types without approval. Use millimetres in this document; the current engine largely uses centimetres for part geometry and mm for certain settings.

## Owner-stated working rules
| Item | Rule | Qualification |
|---|---|---|
| Main carcass | 18 mm board | Default, allow approved material/role overrides |
| Back panel | 6 mm or 8 mm | Choice and groove detail must be confirmed per job |
| Top and bottom | Full cabinet width; sides between top and bottom | Construction arrangement stated |
| Plinth | 100 mm beneath bottom, included in total height | Default wardrobe construction |
| Adjustable shelf | 3 mm rear clearance | Reference surface must be confirmed |
| Door edge band | 1 mm on all four edges | Distinguish finished size from cutting size |
| Door clearances | 2 mm for single door; 3 mm for two vertically stacked doors | Exact edge/gap interpretation requires confirmation |
| Assembly | Butterfly (فراشة) | Exact fittings and drilling pattern require approved supplier/production specification |
| New shelf | Inherit existing shelf depth unless explicitly overridden | Preserve existing manual shelf overrides |
| Special units | L/U layouts and notches for columns/beams | Must affect physical parts, sections and cut/BOQ |
| Lighting | Under-cabinet and internal glass-unit lights configurable | Channel, wiring and hardware specifications TBD |

## Owner-approved wardrobe depth — 2026-12-07

The entered nominal wardrobe depth D excludes door thickness. The left side, right side, bottom and top have physical depth D - 20 mm. The entire 20 mm setback is at the front; retain the common rear datum. Example: D=600 mm gives 580 mm for all four boards. This supersedes the earlier 2 mm statement.

Blakar (upper wardrobe compartment) uses the same depth rule, preserving the original main-branch construction modes (between continuous sides, split sides/shared board, separate box). Do not change the original assembly logic. Resolve material thickness per board. Preserve existing saved projects and flag infeasible dimensions. Back groove and panel positioning details remain unresolved; do not infer them from the front setback. Scope: wardrobe and blakar, not unrelated furniture families.

## Owner-approved priorities and front clearances — 2026-12-07

Adjacent horizontal leaves involving aluminum: 5 mm. Vertically stacked fronts: 3 mm regardless of material. Wood-only horizontal gaps retain existing settings. Aluminum orders use finished external dimensions, without wooden edge-band deductions; supplier handles internal profile and glazing deductions.

Prioritize standard wardrobes, blakar, mixed-material doors, L/U and architectural notches, cutting/BOQ and drawing parity. Defer sloped roofs, curved plinths and solid table legs; retain existing fabrication restrictions. No production approval without verification.

## Pending production confirmation
- Back groove inset, width, depth, assembly sequence, back-panel sizing and whether applied/rebated/grooved.
- Exact meaning of overall depth (including fronts/handles or carcass only) and height for each unit family.
- Door overlay/inset, side gaps, paired door gap, stacked gap reference, band deductions, grain orientation, machining allowance.
- Drawer system manufacturer/model, clearance, runner length, box construction, front attachment, permissible sizes and load.
- Aluminum profile system, corner joints, glass deductions, seals and hardware; do not infer these from generic profile dimensions.
- Butterfly fitting model, hole diameters, spacing, offsets and tolerances; no CNC-ready output until approved.
- Sheet sizes, trim, kerf, veneer matching, material-specific edge band rules, allowable tolerances.
- Kitchen, desk, dresser, TV and free units: establish independent profiles; do not inherit wardrobe defaults blindly.

For each approval record date, source, scope, parameter values and a reference drawing or actual measured part list. Never overwrite a historical project silently when defaults change.

## Owner clarification — material-specific thickness
Board thickness varies by material. The 18 mm carcass and 6/8 mm back values above are working defaults/examples, not universal limits. Maintain a material catalogue with approved available thickness variants and actual manufacturing thickness, sheet size, price, grain and edge treatment as applicable. Select a specific variant per part or role; allow mixed thicknesses in one unit. An explicit part override must resolve to a valid material variant or be flagged for review. Actual supplier thicknesses and tolerances are not yet supplied; example values are not approved inventory. Changing material must not silently retain an incompatible old thickness or silently change locked external dimensions.

## Updated owner clarification (supersedes any fixed 18 mm interpretation above)
Board thickness varies with the selected material. The existing library intentionally stores one thickness per material record; different thickness variants are separate records. Preserve catalog, supplier, sheet dimensions, price and color-code relationships. Each role, unit and supported part override may select a different material. 18 mm is only an example/default where explicitly applicable; 6/8 mm back options are not universal either. Actual factory catalog data was not inspected; do not invent available materials, thicknesses or prices. Resolve thickness from the selected material record, including decimal thicknesses. Missing assignments or mismatches require review.
