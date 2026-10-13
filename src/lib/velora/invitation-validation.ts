import {videoSource} from "./invitation-sections";
type JsonRecord = Record<string, unknown>;

type ValidationIssue = {
  id: string;
  label: string;
};

function isRecord(value: unknown): value is JsonRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function validateInvitationDocument(document: unknown): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!isRecord(document) || document.schema_version !== 1) {
    return [{ id: "document", label: "Documentul invitației nu este valid." }];
  }

  const hero = isRecord(document.hero) ? document.hero : {};
  const sections = isRecord(document.sections) ? document.sections : {};
  const heroNames = text(hero.names);
  const heroDate = text(hero.date_text);

  if (
    heroNames.length < 3 ||
    /^(mire|mireasă)(\s*&\s*(mire|mireasă))?$/i.test(heroNames)
  ) {
    issues.push({ id: "couple-names", label: "Completează numele mirilor în Hero." });
  }

  if (heroDate.length < 3 || /data nunții/i.test(heroDate)) {
    issues.push({ id: "event-date", label: "Completează data evenimentului în Hero." });
  }

  const location = isRecord(sections.location) ? sections.location : null;
  if (location?.enabled === true) {
    const venueName = text(location.venue_name);
    if (
      venueName.length < 3 ||
      /locația evenimentului|completează locația/i.test(venueName)
    ) {
      issues.push({ id: "venue-name", label: "Completează numele real al locației." });
    }
  }

  const rsvp = isRecord(sections.rsvp) ? sections.rsvp : null;
  if (rsvp?.enabled === true && text(rsvp.button_text).length < 3) {
    issues.push({ id: "rsvp-button", label: "Completează textul butonului RSVP." });
  }

  const schedule = isRecord(sections.schedule) ? sections.schedule : null;
  if (schedule?.enabled === true) {
    const items = Array.isArray(schedule.items) ? schedule.items : [];
    const hasValidMoment = items.some(
      (item) => isRecord(item) && text(item.title).length >= 2
    );
    if (!hasValidMoment) {
      issues.push({ id: "schedule-content", label: "Păstrează cel puțin un moment valid în Program." });
    }
  }

  const extraSections = Array.isArray(document.extra_sections)
    ? document.extra_sections
    : [];

  for (const section of extraSections) {
    if (!isRecord(section) || section.enabled !== true) continue;
    if (section.type === "video") {
      const settings = isRecord(section.settings) ? section.settings : {};
      const url = text(settings.url);
      if (!videoSource(url)) {
        issues.push({
          id: `extra-video-${text(section.id)}`,
          label: "Completează linkul din secțiunea Video (YouTube, Vimeo sau MP4), ori ascunde secțiunea.",
        });
      }
    }
  }

  return issues;
}

