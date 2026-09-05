"use client";

import ClassicInvitationRenderer, {
  type PublicInvitationRendererProps,
} from "@/components/invitations/ClassicInvitationRenderer";
import BloomSignatureExperience from "@/components/invitations/signature/BloomSignatureExperience";

import type { TemplateKey } from "@/lib/velora/invitation-themes";

export default function SignatureExperienceRenderer(
  props: PublicInvitationRendererProps
) {
  const templateKey = props.document.template.key as TemplateKey;

  switch (templateKey) {
    case "bloom":
      return <BloomSignatureExperience {...props} />;

    /**
     * Editorial / Maison will be added here only when they become
     * real persisted templates with their own experience components.
     */
    default:
      return <ClassicInvitationRenderer {...props} />;
  }
}
