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


## Recipient journey and public sharing (production requirements)

1. Recipient opens a private gift URL and sees a personalised welcome and the sender's complete gift message. The private link remains private and is not used for sharing.
2. Recipient discovers their star via the guided search, then sees astronomical details, verified curiosities and the private message or an optional short excerpt of the same message.
3. At the end of the closer-to-my-star zoom, the information sheet opens automatically. Dismissal allows the recipient to reopen it by tapping the star.
4. A deliberate Share my gift action shows that the dedicated star name will be public, and opens the native sharing sheet (WhatsApp, Messenger, Instagram or other available apps), with a copy-link fallback. Generate a separate, revocable public link only with recipient approval. Never expose the private token or message in the URL, image, HTML, metadata, API response or analytics.
5. The public page includes the dedicated name, verified astronomical details, curiosities, a demonstration of the experience, and a purchase CTA when checkout is implemented. No sender information, personal message, certificate, or private registration identifier.
6. Stories export includes the dedicated name, public sky view, public facts and confirmed official Instagram handle. No private text or imagery. Native share or save-to-photos fallback; Instagram mentions and link stickers must be added by the user.

The static public prototype uses the fictional dedicated name Aurora. It is not connected to any real recipient or registration. Individual secure public links, first-contact private message, and storefront checkout remain pending. Do not put customer data in this public fork.

## Constellation imagery

Use one licensed real-sky photograph per IAU constellation, shared by all stars in that constellation, with visible attribution, source, licence and disclosure of display cropping. Aries prototype uses E. Slawik/NOIRLab/NSF/AURA/M. Zamani, CC BY 4.0: https://commons.wikimedia.org/wiki/File:Photo_of_the_constellation_Aries_produced_by_NOIRLab_in_collaboration_with_Eckhard_Slawik,_a_German_astrophotographer_(aries).jpg. This photo is of the constellation region, not a verified close-up of the dedicated star. Store production images locally with a constellation-code asset manifest; verify all 88 individually before launch. Keep facts concise and specific to the actual star.


## Permanent dedication commitment (owner-approved product requirement)

LOOK UP! is intended as an ongoing service, not a limited-term campaign. A purchased dedication has no expiration or renewal fee. Each allocated star is reserved exclusively for its original dedication in the LOOK UP! registry and must never be resold or reassigned to another gift. This is an internal dedication, not ownership of the physical star or an official scientific name. The public example record remains a demo.

Before accepting paid orders, implement transactional allocation and a durable non-reassignment ledger (including after deletion or anonymisation of personal data), durable backups, tested recovery, portable recipient certificate/record, continuity and migration plans, and privacy controls. Public sharing can be revoked without releasing the star back into inventory. Distinguish permanent reservation of the star from indefinite retention or publication of identifiable personal data and uninterrupted hosting guarantees. Final customer terms and privacy policy must reflect the implemented service, applicable law, and a transparent continuity plan; do not promise guaranteed eternal operation beyond the company's ability to deliver.


## All-constellation review (v18)

- `lookup-atlas.html` is an internal searchable preview directory. `lookup-preview.html?constellation=Ori` and the corresponding public demo select from `lookup-constellations.js`.
- 88 distinct IAU constellation codes and 88 unique real HIP catalogue sample stars were derived from the repository's magnitude-limited sky catalogue and boundary polygons. These are demonstrations, not commercial allocations. Serpens uses the region of the sample star.
- The original Aries SVG remains. Other reference artwork uses the verified upstream Stellarium western art manifest, Johan Meuris / Stellarium, Free Art License (https://artlibre.org/licence/lal/en/), with golden tint. Pup/Vel share Argo Navis and Ser shares Ophiuchus; these require separate final illustrations if exclusive artwork is desired. Source URLs are included in the manifest and credits in the interface. The artwork placement is approximate; exact sky anchoring and final artistic QA are pending. Full artwork rendering, remote CORS and Story export require browser checks.
- NOIRLab photography URLs are candidate references, not a fully verified downloaded collection. Aries has documented provenance; all other assets require individual source/rights/load checks. A failed image displays an explicitly labelled catalogue-based chart, never a fake photograph. Production needs local optimised assets and per-image verified credit.
- Production is not connected to this public demo. Resolve private gift records server-side, issue separate public IDs, use permanent reservation ledger, never expose private messages, tokens or personal records. The preview name Aurora and message are fictional; no paid registrations are made here.
