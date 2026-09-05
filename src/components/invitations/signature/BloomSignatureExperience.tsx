"use client";

import ClassicInvitationRenderer, {
  type PublicInvitationRendererProps,
} from "@/components/invitations/ClassicInvitationRenderer";

/**
 * VELORA Signature — Bloom
 *
 * Step 4B is intentionally compatibility-only.
 * Bloom is now behind its own experience boundary, but delegates to
 * the proven renderer until Bloom 2.0 is rebuilt as a standalone story.
 *
 * Step 4C will replace ONLY this implementation.
 */
export default function BloomSignatureExperience(
  props: PublicInvitationRendererProps
) {
  return <ClassicInvitationRenderer {...props} />;
}
