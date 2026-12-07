# Cutting workflows — owner approved 2026-12-07

Simple cutting is the default view. Advanced cutting remains optional and preserves the current sheet nesting, labels and machining workflow. Both consume the same validated physical blanks, never separate geometry calculations.

## Simple mode
- Group all valid rectangular blanks across units and sheets by material record, actual thickness, exact raw cutting length and width in mm, and required grain orientation. Do not round dimensions for grouping, or merge rotated dimensions unless material and orientation rules explicitly permit it.
- Sort by material/thickness then descending length and width. Show material, thickness, cutting length, width and total quantity; no sheet allocation required.
- Different edge treatment or machining instructions do not prevent cutting identical raw blanks together, but preserve the individual member records and their finishing instructions, with an expandable breakdown and printable detail.
- Shaped panels must be listed separately with their actual contour and status; equal bounding rectangles do not mean equal shapes. Outsourced doors and hardware do not enter wood blank totals.
- Preserve existing production validation and blocked-part warnings. Never silently omit an invalid part or certify an unsupported shape. Preview may remain available with explicit warning.
- Print the simple list without nesting diagrams. Preserve project/unit provenance. Stable part identity must come from the canonical model; temporary display numbers are not permanent IDs.

## Advanced mode
Preserve the current workshop/nesting functionality and sheet-specific labels. Do not change current nesting algorithms in this task. Keep grain, machining, contour, and supplier distinctions. Never use the simple grouped rows as CNC input.

## Implementation scope
Add a pure grouping helper and a view-mode toggle in the cutting tab. Derive member rows from validated workshop blank records, retaining source metadata; audit group-level edge deductions before flattening, since grouping finished pieces before determining bands can lose distinctions. Do not call nesting merely to produce simple totals if canonical blanks are available independently. Do not change manufacturing rules or Phase 3 geometry in this branch.

## Acceptance examples (synthetic)
1. Four 2200 x 580 x 18 blanks of the same material from different units/sheets produce one row qty 4.
2. Same size but 19 mm or different material produces a separate row.
3. Same raw size with different finishing instructions produces one row with two traceable members.
4. Finished 500 x 580 with one 1 mm band versus two opposite bands produces raw 500 x 579 vs 500 x 578, separate rows.
5. 500 x 580 and 580 x 500 remain separate by default; preserve grain requirements.
6. L-shaped blanks with equal bounding sizes but different contours remain separate from rectangular blanks and each other.
7. Invalid or held part visible as blocked; aluminum supplier doors excluded.
8. Simple total equals the eligible physical blank count in advanced mode, not the number of design objects or sheets.
9. Switching modes does not mutate project state, material settings or dimensions.
10. Print simple list, verify totals and member traceability after save/reopen.

The Chromium regression suite covers edge-band deductions for identical finished boards, legacy edge overrides, mode switching and nesting, print totals and project provenance after reopening, and the invalid-design print guard. The simple view uses the workshop blank calculation without packing sheets. Shaped boards appear separately with their contour coordinates and require advanced review before printing.
