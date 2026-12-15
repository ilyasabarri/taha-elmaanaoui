import LegalPageLayout, { type LegalSection } from "@/components/LegalPageLayout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — Taha El Maanaoui",
  description:
    "Terms governing video editing, motion graphics, 3D post-production, revisions, timelines, and usage rights with Taha El Maanaoui.",
};

const SECTIONS: readonly LegalSection[] = [
  {
    number: "01",
    titleEn: "SCOPE OF POST-PRODUCTION SERVICES",
    titleFr: "PORTÉE DES SERVICES DE MONTAGE",
    bodyEn: [
      "Taha El Maanaoui provides bespoke video editing, motion graphics, sound design, color grading, and 3D visual post-production on a per-project or retainer basis.",
      "Every project begins only after written confirmation of the agreed deliverables, format (e.g., 9:16 vertical or 16:9 horizontal), pricing, and turnaround timeline.",
    ],
    bodyFr: [
      "Taha El Maanaoui propose des services sur mesure de montage vidéo, motion design, design sonore, étalonnage et post-production 3D au projet ou par abonnement mensuel.",
      "Chaque production démarre uniquement après validation écrite des livrables, du format, du tarif et du délai convenus.",
    ],
  },
  {
    number: "02",
    titleEn: "CLIENT MATERIALS & COPYRIGHT",
    titleFr: "CONTENUS FOURNIS & DROITS D'AUTEUR",
    bodyEn: [
      "Clients are responsible for ensuring they hold the necessary rights or licenses to all raw footage, logos, fonts, voiceovers, and music supplied for editing.",
      "Upon full payment, the client receives full commercial usage rights to the final exported video deliverables. Native project source files (.prproj, .aep, .drp, .blend) remain studio working files unless explicitly purchased as an add-on.",
    ],
    bodyFr: [
      "Le client garantit disposer des droits et licences nécessaires sur tous les rushs, logos, polices, voix off et musiques transmis.",
      "Après paiement intégral, le client obtient les droits d'exploitation commerciale sur les exports vidéo finaux. Les fichiers sources natifs restent propriété du studio sauf accord contraire.",
    ],
  },
  {
    number: "03",
    titleEn: "REVISIONS & APPROVAL WORKFLOW",
    titleFr: "RÉVISIONS & VALIDATION",
    bodyEn: [
      "Unless otherwise stated in your quote, each project includes up to two (2) consolidated rounds of revisions covering pacing adjustments, text tweaks, color refinements, and audio balancing.",
      "Complete creative re-directions, newly supplied footage after edit lock, or additional deliverables outside the original brief are quoted separately.",
    ],
    bodyFr: [
      "Sauf mention contraire sur le devis, chaque projet inclut jusqu'à deux (2) séries de révisions consolidées portant sur le rythme, les textes, l'étalonnage et le mixage.",
      "Tout changement complet de direction artistique ou ajout de nouveaux rushs après validation fait l'objet d'un devis complémentaire.",
    ],
  },
  {
    number: "04",
    titleEn: "PAYMENT TERMS & DELIVERY",
    titleFr: "PAIEMENT & LIVRAISON",
    bodyEn: [
      "New project bookings typically require an upfront deposit (commonly 50%) before editing begins, with the remaining balance due upon final review before unwatermarked 4K/HD master delivery.",
      "Turnaround clocks start once all required raw footage, scripts, and brand assets have been received.",
    ],
    bodyFr: [
      "Le lancement d'un projet requiert généralement un acompte initial (souvent 50 %) avant le début du montage, le solde étant dû avant la livraison finale des exports sans filigrane.",
      "Les délais annoncés démarrent dès réception complète de l'ensemble des rushs et éléments nécessaires.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      activeSlug="terms-of-service"
      labelEn="LEGAL & TERMS"
      labelFr="CONDITIONS GÉNÉRALES"
      titleLine1En="TERMS OF"
      titleLine2En="SERVICE"
      titleLine1Fr="CONDITIONS"
      titleLine2Fr="D'UTILISATION"
      introEn="Clear expectations make great edits. These terms outline how projects are scoped, revised, paid, and delivered when working with Taha El Maanaoui."
      introFr="Un cadre clair garantit les meilleurs montages. Ces conditions définissent le déroulement des commandes, des révisions, des paiements et des livraisons."
      lastUpdated="2026"
      sections={SECTIONS}
    />
  );
}
