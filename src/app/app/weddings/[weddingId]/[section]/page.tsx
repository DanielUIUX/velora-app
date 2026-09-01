import { notFound } from "next/navigation";

type WeddingSectionPageProps = {
  params: Promise<{
    weddingId: string;
    section: string;
  }>;
};

type ModuleInfo = {
  eyebrow: string;
  title: string;
  description: string;
};

const modules: Record<string, ModuleInfo> = {
  invitation: {
    eyebrow: "Invitația nunții",
    title: "Invitation Builder",
    description:
      "Aici vom reconstrui builder-ul V54 și îl vom conecta la invitația reală din Supabase.",
  },

  guests: {
    eyebrow: "Invitați",
    title: "Invitați & RSVP",
    description:
      "Aici vom administra invitații reali, grupurile, numărul de persoane și răspunsurile RSVP.",
  },

  seating: {
    eyebrow: "Organizarea sălii",
    title: "Planul Meselor",
    description:
      "Aici vom crea mesele și vom așeza invitații confirmați folosind datele reale din Supabase.",
  },

  qr: {
    eyebrow: "Find Your Seat",
    title: "QR Seating",
    description:
      "Aici vom construi sistemul prin care invitații își pot găsi masa folosind QR Seating.",
  },

  guestbook: {
    eyebrow: "Mesaje",
    title: "Guestbook",
    description:
      "Aici vor putea fi administrate mesajele trimise de invitați pentru miri.",
  },

  gallery: {
    eyebrow: "Fotografii",
    title: "Galerie",
    description:
      "Aici vom conecta galeria nunții și fotografiile publicate pentru invitați.",
  },

  settings: {
    eyebrow: "Administrare",
    title: "Setări nuntă",
    description:
      "Aici vom modifica informațiile centrale ale nunții: cuplul, data, locația și celelalte setări.",
  },

  billing: {
    eyebrow: "VELORA",
    title: "Plan & Billing",
    description:
      "Aici vom implementa planurile FREE, PREMIUM și PRO și regulile de acces pentru această nuntă.",
  },
};

export default async function WeddingSectionPage({
  params,
}: WeddingSectionPageProps) {
  const { section } = await params;

  const moduleInfo = modules[section];

  if (!moduleInfo) {
    notFound();
  }

  return (
    <section className="px-6 py-8 md:px-10 lg:px-14 lg:py-10">
      <div className="mx-auto max-w-6xl">
        <div className="border-b border-[#ded7cc] pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#a78951]">
            {moduleInfo.eyebrow}
          </p>

          <h1 className="mt-2 font-serif text-5xl text-[#171714] md:text-6xl">
            {moduleInfo.title}
          </h1>
        </div>

        <div className="mt-10 rounded-[30px] border border-[#d9d2c8] bg-white p-8 md:p-10">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#f6f3ed] px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#8d7955]">
              Modul pregătit
            </span>

            <h2 className="mt-6 font-serif text-3xl text-[#171714]">
              Structura dashboard-ului este gata.
            </h2>

            <p className="mt-4 text-lg leading-8 text-[#77736d]">
              {moduleInfo.description}
            </p>

            <p className="mt-6 text-sm leading-7 text-[#99938a]">
              Momentan această pagină este doar un placeholder. O vom înlocui
              cu modulul real atunci când ajungem la această etapă.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}