"use client";

import ClassicInvitationRenderer, {
  type PublicInvitationRendererProps,
} from "@/components/invitations/ClassicInvitationRenderer";
import BloomSignatureExperience from "@/components/invitations/signature/BloomSignatureExperience";
import MaisonSignatureExperience from "@/components/invitations/signature/MaisonSignatureExperience";

import type { TemplateKey } from "@/lib/velora/invitation-themes";

export default function SignatureExperienceRenderer(
  props: PublicInvitationRendererProps
) {
  const templateKey = props.document.template.key as TemplateKey;

  switch (templateKey) {
    case "bloom":
      return <BloomSignatureExperience {...props} />;

    case "maison":
      return <MaisonSignatureExperience {...props} />;

    /**
     * Editorial will be added here only when it becomes
     * a real persisted template with its own experience component.
     */
    default:
      return <ClassicInvitationRenderer {...props} />;
  }
}
