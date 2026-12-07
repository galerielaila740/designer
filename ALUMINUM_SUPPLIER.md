# Aluminum supplier workflow — draft
Owner clarified: order complete aluminum doors by final external width and height; profile cutting and internal glass deductions are supplier responsibility. Horizontal gap between adjacent leaves involving aluminum is 5 mm; ordinary wood gaps retained. This increment changes straight hinged main fronts, including mixed leaf styles and shared section boundaries. Original complete-door supplier order is retained. It does not certify supplier machining or internal glass dimensions. Existing general production checks remain active.
Limits: corner, sliding, separate units, vertical stacked fronts and independent upper cabinet layouts require dedicated gap verification; upper fronts sharing lower geometry may need separate placement corrections. No claim of full app parity. The 5 mm default is fixed in this increment; configurable UI deferred. Browser suite and syntax checks not executed here. Validate mixed styles, inset/overlay, fixed leaf widths, upper fronts, final order, wood cuts and no regression before merge.

Follow-up: upper leaves sharing lower spans now use the same cumulative gap positions, but distinct upper styles and vertical clearances are not yet independently resolved. Two regression cases added: mixed three-leaf gap arithmetic and actual two-leaf model/supplier/wood rows. Inset separation includes the intervening divider, so it is not reduced to 5 mm. Tests NOT RUN. Legacy elevation uses a separate approximation and remains open.

## Owner-approved clearance rule
- Horizontal adjacency involving aluminum: 5 mm, including mixed wood/aluminum leaves.
- Vertical gap between stacked fronts: 3 mm regardless of material. Do not propagate the 5 mm rule vertically.
- Wood-only horizontal gaps retain the existing settings.
- Supplier order specifies finished external door dimensions; no supplier profile cutting approval required.
- Validate upper and lower front geometry independently; do not force equal widths when different material gaps require different widths.

## Corner and vertical draft
Same-plane aluminum leaves on each L arm now adjust around the existing gap midpoint, preserving the outer envelope and original structural divider positions. The perpendicular meeting, folding corner hardware, hinge mounting and legacy corner panel UI remain unverified. Nonstandard gap geometry is reported rather than guessed. Shared straight overlay upper doors with matching lower datum now target 3 mm vertical clearance; independent, inset, split-box and interrupted ranges are excluded from this targeted change and require testing. This is a draft implementation; browser and syntax checks NOT RUN. Regression arithmetic case added. No contour cut guard removed.
