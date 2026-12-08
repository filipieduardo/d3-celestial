# LOOK UP! — constellation experience prototype

Development notes for an isolated, public demonstration using D3-Celestial. No customer information, access tokens or credentials belong in this repository.

## Prototype requirements

- Full-screen celestial sphere; a blurred starfield under the opening interface.
- One start action requesting browser location and motion permissions, where supported.
- Real-sky orientation with 360-degree azimuth and vertical pointing; manual fallback.
- Highlight the target constellation; reveal its real star-pattern lines and a clearly artistic illustration when selected.
- Gently highlight the dedicated star at its astronomical coordinates.
- Limited, smooth zoom towards that star; fade the artwork as the view approaches it.
- Tap the target to reveal an information panel without leaving the map.
- Separate virtual exploration from actual sky visibility. Do not imply physical proximity or unaided visibility.
- Preserve D3-Celestial attribution and verify data/artwork licensing separately.

The production server and private gift registry remain separate. This document does not deploy or modify the existing map demo.
