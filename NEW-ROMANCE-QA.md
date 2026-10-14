# Alba, Solenne and Aria — design QA, 2026-10-14

Source truth: public/velora/collections/alba-reference.png, solenne-reference.png, aria-reference.png (the selected generated images).
Implementation: C:/Users/danib/Downloads/VELORA_RELUARE_SURSE/outputs/alba-implementation.png, solenne-implementation.png, aria-implementation.png.
Full comparison: corresponding alba-comparison.png, solenne-comparison.png and aria-comparison.png in that outputs directory. Each combines the actual source and actual browser capture, source left / implementation right.
Viewport: 390 x 844 CSS px, content only. Sources normalized proportionally to width 390 (heights 975, 968, 1054); implementation captures width 390 and include the additional functional sections below the mock. Additional 320px check passed without horizontal overflow; desktop naturally limits invitation width to 620px.
State: invitation opened after click. Source and rendered hero, story and program inspected together; focused name/date/button anchors checked separately. Development indicator is browser tooling and absent from production build.

## Comparison history
- P1: font line boxes pushed names into dates. Fixed with source-measured independent name anchors; long names scale within the same area. Browser verification shows no date overlap.
- P1: Alba story photo occupied the copy area. Regenerated artwork with ivory left area and couple on right; inspected replacement and browser capture.
- P2: title sizes/wrapping differed. Adjusted hero name sizes and default story line breaks per reference, retaining editable custom titles.
- P2: program backgrounds were missing. Added separate source-grounded raster backgrounds; program uses licensed Tabler/Phosphor icons instead of custom SVG drawings.

## Fidelity surfaces
Fonts: local Bodoni Moda and Cormorant Garamond with separate italic faces; Aria story body uses sans serif. Live text is independently editable. Exact font metadata cannot be recovered from generated raster mocks; small glyph/antialiasing differences remain.
Spacing: each model has its own hero aspect ratio, name/date/button anchors, story proportions and program layout. All main sections use saved order and visibility.
Colors: snow/amber/navy Alba, ivory/indigo/champagne Solenne, ivory/lilac/plum Aria, inherited by Guestbook and QR identity.
Images: distinct text-free hero, story, opening and program assets; no image stretched to device width. Personal photos are separate object-fit slots. Regenerated artwork preserves the composition but has minor texture/detail differences from the mock.
Copy: selected model names, couple names, dates, story and program are preserved in demo fixtures. Client fields remain live HTML; no duplicate baked names. RSVP deadlines follow the corresponding sample wedding date.

## Functional verification
All three entrances complete and reveal live content. Hero RSVP invokes the original five-step wizard in simulation mode. Aria long-name/date editing checked (Alexandra-Elisabeta / Alexandru-Mihai, 28 August 2027), no overflow. Gallery lightbox, location map links, optional section renderer and Guestbook reuse existing shared flows. No real RSVP or guest messages submitted. Existing wedding data untouched. Essential demo excludes story and Guestbook; richer demos retain them.
Both optimized webpack builds and TypeScript passed. Existing 17 account/section tests pass, now covering all twelve theme identities. Focused ESLint passed. Browser error log inspected; no application errors observed.

## Follow-up polish (P3)
Generated artwork and live font rasterization are visually close, not pixel-identical. Small decorative icon and texture details differ. Additional saved sections are intentionally below the selected primary composition. This is a functional faithful implementation, not a guarantee of bit-for-bit raster reproduction.

final result: passed

## Opening refinement — 2026-10-14
Alba, Solenne and Aria now use independent transparent physical cutouts. Scenery stays fixed; wax/flap, hinged glass leaves and ribbon loops/tails are animated separately. Fixed 2:3 artwork coordinates prevent mobile crops from misaligning the layers. Hero text enters during the final scene fade. Asset failures and reduced-motion requests bypass the opening; completion unlocks scrolling, with a watchdog fallback. Solenne perspective is clipped to its scene bounds.

Verified in the browser at 390x844: all three openings complete and restore body scrolling; replay is available. Alba RSVP still opens the five-step demo dialog without sending data. Production builds and TypeScript pass for site and app; focused component lint passes. Browser screenshots in root outputs record the opening phases. These are CSS perspective/deformation animations over separate raster assets, not a cloth simulation or generated video.

## Complete invitation continuity — 2026-10-14
Final result: passed for the implemented design iteration.

Scope: all 12 catalog collections (Alba, Aria, Solenne, Maison, Bloom, Sage Voyage, Serata, Limona, Perla, Sylva, Herbarium, La Serre). Core document sections and every optional-section type inherit a collection-specific visual direction. Customer titles, section settings, ordering, enabled state and content remain document-driven. New shared InvitationArtDirection.module.css is consumed by the three collection renderers in both repositories.

The opaque opening veil is removed from the active NewRomance entrance and scene, and from Bloom. Hero artwork loads before opening; NewRomance typography begins during the transition rather than after a long delay. A browser check confirmed both NewRomance covering layers are transparent during playback, with the hero image loaded. Countdown displays a valid target before entering the viewport, then counts up when visible.

Verified in browser: all 12 opened and completed at 390x844, without horizontal overflow or failed images. Full-page captures and per-section geometry are stored in root outputs/*-complete-mobile.png and invitation-body-qa.json. Aria plus Bloom, Serata, Sylva and La Serre were also checked at 1280x900. Gallery lightbox, FAQ expansion, Guestbook open/close and five-step RSVP opening/closing were verified in Perla. RSVP now uses the model paper and dialog geometry. Aria local personalization updates both hero and Guestbook names. No live responses, messages or wedding changes were submitted.

Visual corrections during review: preserve background artwork aspect ratio; increase supporting text readability; keep Bloom programme text on an opaque stationery panel; register Gallery/Location/Guestbook IDs in Trilogy; suppress duplicate legacy practical sections in managed previews. Reference heroes keep their original layout anchors. Existing raster material is reused; this iteration adds no generated video or cloth simulation.

Validation: optimized production builds and TypeScript pass in both projects. Focused changed-renderer lint has no errors, with an existing spread-img alt warning. PublicRsvpFlow's pre-existing synchronous setActiveGuestToken effect still produces a strict lint error; the change to that file is limited to optional paper and card/header styling. Backend save/publish routes and persistence schema are unchanged. Production was not promoted.

## Full section / plan coverage — 2026-10-14
Final result: passed.

Browser matrix: all 12 catalog models x Esential, Signature, Exclusiv = 36 successful mobile previews at 390x844. Every Esential preview contains hero, schedule, gallery, location/map and RSVP, and excludes story/Guestbook. Signature adds story, Guestbook and 3 optional types. Exclusiv contains all 8 editor-supported optional types: countdown, dress code, accommodation, transport, FAQ, video, quote and contacts. Core section presence and dress-code palettes were checked from the captured DOM. No horizontal overflow in any combination.

Added video to Exclusiv collection demos and public package features. Its empty state is explicitly a design preview, with original collection artwork and a themed frame; it is not a playable sample film. Valid MP4/WebM and YouTube/Vimeo URLs retain native/embed players inside that themed frame. A final browser capture confirmed the Bloom poster loaded. Frames use the same paper, color, geometry and border treatment as the parent model. Extra sections receive collection context regardless of custom section ID or position.

Older Flora, Epoque and Noir previews now expose the complete optional section set through the existing package query. All 8 types inherit the existing whole-document floral/botanical decor and model colors; their old black video empty frame is replaced by theme paper and border. Legacy botanical Sage's existing .section-wide theme remains intact. Basic remains outside the shop catalog.

Also corrected the Esential story-link decision in StoryCollectionExperience: when story is disabled, the hero points to the existing schedule instead of an absent story. Customer content, saved enabled states, plan prices, billing tiers and persistence routes remain unchanged. Production was not promoted.

Evidence: root outputs/invitation-plan-coverage.json, legacy-section-coverage.json, *-all-sections.png and all-tier-video-preview.png. Both production builds / TypeScript pass. Focused updated renderer lint passes with the existing spread-img alt warning in StoryCollectionExperience. Video playback against a customer film was not tested because no source film was supplied.
