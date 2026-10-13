"use client";

import CollectionInvitationRenderer from "./CollectionInvitationRenderer";
import {isStoryCollection} from "@/lib/velora/story-collections";
import ClassicInvitationRenderer, {
  type PublicInvitationRendererProps,
} from "@/components/invitations/ClassicInvitationRenderer";
import SignatureExperienceRenderer from "@/components/invitations/signature/SignatureExperienceRenderer";

import {
  getRegisteredTemplate,
  type TemplateKey,
} from "@/lib/velora/invitation-themes";

export type { PublicInvitationRendererProps } from "@/components/invitations/ClassicInvitationRenderer";

/**
 * VELORA Invitation Experience 2.0
 *
 * Public entry point:
 * - Essential / classic templates keep the proven renderer unchanged.
 * - Signature templates get an independent experience renderer.
 *
 * The wedding document remains the source of content/data.
 */
export default function PublicInvitationRenderer(
  props: PublicInvitationRendererProps
) {
  if(isStoryCollection(props.document.template.style.story_collection||"")) return <CollectionInvitationRenderer {...props}/>;
  const templateKey = props.document.template.key as TemplateKey;
  const registeredTemplate = getRegisteredTemplate(templateKey);

  if (registeredTemplate.collection === "signature") {
    return <SignatureExperienceRenderer {...props} />;
  }

  return <ClassicInvitationRenderer {...props} />;
}
