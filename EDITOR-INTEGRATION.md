# VELORA account editor integration — 13 October 2026

The default invitation editor has four steps: model, details, photos, preview. Existing advanced editor remains available. Content uses Invitation Document V1 and existing authenticated init/save/media/publish endpoints. Changes preserve unrelated V1 extensions and existing published snapshots until explicit publication.

Collection artwork and animation source are synchronized from velora-site. Preview and live invitations dispatch through PublicInvitationRenderer; local demo forms are replaced by the existing live PublicRsvpFlow and canonical Guestbook page. Photos persist as velora-media references, resolved to signed URLs in the editor and protected public media at publication. Browser-only blob/data URLs cannot be saved. Account ownership remains protected by existing Supabase RLS.

To avoid a database-key migration, style.story_collection stores the visual collection while template.key retains an existing billing key: maison uses maison/PRO, sage uses sage/FREE, other story collections use bloom/PREMIUM. Server checks this relationship to prevent a billing-key downgrade. Existing classic templates remain selectable. No new Stripe product or price is invented.

The invitation date can be stored as optional hero.event_date and is used by the collection countdown/public renderer; it does not mutate the wedding settings used by other modules. Hero typography/CTA remain HTML. Decorative scenes remain raster art.

Validation: production webpack/TypeScript builds, focused ESLint, 8 save-route tests (authentication, malformed document, billing association, temporary photo URL, photo ownership, stale version, successful atomic save, concurrent conflict). Real authenticated save and page reload verified for the user-selected wedding, with Serata persisted and existing story/gallery photos resolved. Public snapshot was not republished during this test. Visual testing found and fixed editor CSS interference and percentage-position compression when cropping the customized hero.

Release checks: local mobile preview, authenticated persistence, source/asset provenance. Public RSVP storage and publication reuse existing endpoints; no test RSVP was submitted to the actual wedding.

## Complete sections and coordinated event design — 2026-10-13
The simple editor exposes all six core sections and eight optional sections using the original builder field keys and plan tiers. Draft saving is separate from publication validation; enabled video requires a supported URL to publish. Section order and disabled states are preserved.
The collection preview uses the original RSVP wizard in simulation mode; production retains the real RSVP endpoints. Guestbook covers/viewers and QR Seating posters inherit collection artwork, typography and palette. Dashboard previews use the saved draft; public experiences use only the published snapshot. Existing guest messages, moderation, seating assignments and QR tokens remain unchanged.
Validation: 17 focused tests passed; optimized webpack build and TypeScript passed. Authenticated browser checks verified real draft persistence, full simulated RSVP, Serata Guestbook cover and QR poster PDF download. The selected draft's empty active Video is correctly reported as a publication requirement.
