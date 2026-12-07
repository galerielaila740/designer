# Aluminum supplier workflow
Order complete aluminum doors by finished external width and height. The supplier determines profile cuts, joints and internal glass deductions. The complete-door order lists finished dimensions to 0.1 mm and omits component glazing cuts for those doors.

## Owner-approved clearance rule
- Horizontal adjacency involving aluminum: 5 mm, including mixed wood/aluminum leaves.
- Vertical gap between stacked fronts: 3 mm regardless of material. Do not propagate the 5 mm rule vertically.
- Wood-only horizontal gaps retain the existing settings.
- Supplier order specifies finished external door dimensions; no supplier profile cutting approval required.
- Validate upper and lower front geometry independently; do not force equal widths when different material gaps require different widths.

## Verified configurations

The focused suite checks mixed straight hinged leaves, shared and independently divided upper fronts, an L arm, and the finished dimensions of sliding aluminum leaves. On an L arm the gap is centered on the original joint between coplanar leaves. Inset separators and sliding-track hardware require room for their physical profiles. Perpendicular corner meetings and folding hardware still require a physical fit check. See TEST_CASES.md for the executable fixture IDs.
