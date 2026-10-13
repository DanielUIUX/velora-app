import type {ExtraSection} from "./invitation-sections";
import type { SignatureExperienceConfigV1 } from "@/lib/velora/signature-experience";

export type InvitationSectionKey =
  | "story"
  | "schedule"
  | "gallery"
  | "location"
  | "rsvp"
  | "guestbook";

export type VeloraInvitationDocumentV1 = {
  schema_version: 1;
  extra_sections?: ExtraSection[];
  section_order?: string[];
  section_manager_version?: 1;

  template: {
    key: string;
    name: string;
    theme: string;

    style: {
      accent: string;
      decor: string;
      flow: string;
      layout: string;

      /**
       * VELORA Signature Experience settings.
       *
       * Optional by design so every existing V1 invitation remains valid.
       * Essential templates may ignore this field entirely.
       */
      experience?: SignatureExperienceConfigV1;
      story_collection?: string;
    };
  };

  hero: {
    kicker: string;
    names: string;
    date_text: string;
    event_date?: string;
    button_text: string;

    background: {
      type: "gradient" | "image" | "color";
      image: string;
      overlay: string;
      opacity: number;
      gradient_1: string;
      gradient_2: string;
      angle: string;
      position: string;
      fit: string;
      zoom: number;
      height: string;
    };
  };

  sections: {
    order: InvitationSectionKey[];

    story: {
      enabled: boolean;
      title: string;
      text: string;
      image: string;
      layout: string;
    };

    schedule: {
      enabled: boolean;
      title: string;
      description: string;

      items: Array<{
        time: string;
        title: string;
        note: string;
      }>;
    };

    gallery: {
      images?: string[];
      enabled: boolean;
      title: string;
      description: string;
      layout: number;
      gap: string;
    };

    location: {
      enabled: boolean;
      title: string;
      description: string;
      venue_name: string;
      venue_address: string;
      details: string;
      map_visible: boolean;
    };

    rsvp: {
      enabled: boolean;
      title: string;
      deadline_text: string;
      deadline_date: string;
      button_text: string;
    };

    guestbook: {
      enabled: boolean;
      title: string;
      description: string;
      auto_publish: boolean;
      media_enabled: boolean;
    };
  };

  branding: {
    show_velora_signature: boolean;
  };
};

export type WeddingInvitationSource = {
  partner_one_name: string | null;
  partner_two_name: string | null;
  event_date: string | null;
  event_time: string | null;
  city: string | null;
  venue_name: string | null;
  venue_address: string | null;
};

function capitalizeMonthLabel(value: string) {
  const parts = value.split(" ");

  if (parts[1]) {
    parts[1] =
      parts[1].charAt(0).toUpperCase() +
      parts[1].slice(1);
  }

  return parts.join(" ");
}

export function formatInvitationDate(
  date: string | null
) {
  if (!date) {
    return "Data nunții";
  }

  const formatted = new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));

  return capitalizeMonthLabel(formatted);
}

export function formatInvitationTime(
  time: string | null
) {
  if (!time) {
    return "";
  }

  return time.slice(0, 5);
}

function createDefaultRsvpDeadline(
  eventDate: string | null
) {
  if (!eventDate) {
    return {
      iso: "",
      label:
        "Te rugăm să confirmi prezența înainte de eveniment.",
    };
  }

  const date = new Date(`${eventDate}T12:00:00`);

  /*
   * Deadline implicit:
   * cu 14 zile înainte de nuntă.
   *
   * Mai târziu îl vom putea modifica din Builder.
   */
  date.setDate(date.getDate() - 14);

  const iso = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  const formatted = new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

  return {
    iso,
    label: `Te rugăm să confirmi până la ${capitalizeMonthLabel(
      formatted
    )}.`,
  };
}

export function createDefaultInvitationDocument(
  wedding: WeddingInvitationSource
): VeloraInvitationDocumentV1 {
  const partnerOne =
    wedding.partner_one_name?.trim() || "Mire";

  const partnerTwo =
    wedding.partner_two_name?.trim() || "Mireasă";

  const coupleName = `${partnerOne} & ${partnerTwo}`;

  const dateLabel = formatInvitationDate(
    wedding.event_date
  );

  const eventTime = formatInvitationTime(
    wedding.event_time
  );

  const heroDateText = [
    dateLabel,
    wedding.city?.trim(),
  ]
    .filter(Boolean)
    .join(" · ");

  const locationDetails = [
    wedding.city?.trim(),
    dateLabel,
    eventTime,
  ]
    .filter(Boolean)
    .join(" · ");

  const rsvpDeadline = createDefaultRsvpDeadline(
    wedding.event_date
  );

  return {
    schema_version: 1,

    template: {
      key: "basic",
      name: "VELORA Basic",
      theme: "basic-photo",

      style: {
        accent: "#b99b67",
        decor: "full",
        flow: "continuous",
        layout: "classic",
      },
    },

    hero: {
      kicker: "ÎMPREUNĂ PENTRU TOTDEAUNA",
      names: coupleName,
      date_text: heroDateText,
      button_text: "Confirmă prezența",

      background: {
        type: "gradient",
        image: "",
        overlay: "#171717",
        opacity: 0.45,
        gradient_1: "#9c8366",
        gradient_2: "#4f4337",
        angle: "135deg",
        position: "center center",
        fit: "smart",
        zoom: 100,
        height: "620px",
      },
    },

    sections: {
      order: [
        "story",
        "schedule",
        "gallery",
        "location",
        "rsvp",
        "guestbook",
      ],

      story: {
        enabled: true,
        title: "Povestea noastră",
        text:
          "Din două drumuri diferite s-a născut o poveste pe care vrem să o sărbătorim alături de oamenii dragi nouă.",
        image: "",
        layout: "stacked",
      },

      schedule: {
        enabled: true,
        title: "Programul zilei",
        description:
          "Momentele importante ale evenimentului.",

        items: [
          {
            time: "15:00",
            title: "Cununia religioasă",
            note: "Completează locația",
          },
          {
            time: eventTime || "18:00",
            title: "Recepția",
            note:
              wedding.venue_name?.trim() ||
              "Completează locația",
          },
          {
            time: "20:00",
            title: "Cina & petrecerea",
            note:
              wedding.venue_name?.trim() ||
              "Sala principală",
          },
        ],
      },

      gallery: {
        enabled: true,
        title: "Galerie",
        description:
          "Câteva momente din povestea noastră.",
        layout: 3,
        gap: "medium",
      },

      location: {
        enabled: true,
        title: "Unde ne vedem",
        description:
          "Ne bucurăm să fim împreună în ziua aceasta.",
        venue_name:
          wedding.venue_name?.trim() ||
          "Locația evenimentului",
        venue_address:
          wedding.venue_address?.trim() || "",
        details: locationDetails,
        map_visible: true,
      },

      rsvp: {
        enabled: true,
        title: "Confirmă prezența",
        deadline_text: rsvpDeadline.label,
        deadline_date: rsvpDeadline.iso,
        button_text: "Completează RSVP",
      },

      guestbook: {
        enabled: true,
        title: "Guestbook",
        description:
          "Lasă-ne un mesaj în ziua evenimentului.",
        auto_publish: false,
        media_enabled: false,
      },
    },

    branding: {
      show_velora_signature: true,
    },
  };
}

export function isVeloraInvitationDocumentV1(
  value: unknown
): value is VeloraInvitationDocumentV1 {
  if (!value || typeof value !== "object") {
    return false;
  }

  const document =
    value as Partial<VeloraInvitationDocumentV1>;

  return (
    document.schema_version === 1 &&
    typeof document.template === "object" &&
    typeof document.hero === "object" &&
    typeof document.sections === "object"
  );
}
