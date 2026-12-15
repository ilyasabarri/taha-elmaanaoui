import LegalPageLayout, { type LegalSection } from "@/components/LegalPageLayout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refund Policy — Taha El Maanaoui",
  description:
    "Clear cancellation, deposit, and refund guidelines for custom video editing and post-production projects with Taha El Maanaoui.",
};

const SECTIONS: readonly LegalSection[] = [
  {
    number: "01",
    titleEn: "CUSTOM CREATIVE SERVICES",
    titleFr: "PRESTATIONS CRÉATIVES SUR MESURE",
    bodyEn: [
      "Every video edit, motion graphics package, and 3D sequence is custom post-production work tailored specifically to your footage and brand—requiring dedicated editing hours booked exclusively for your project.",
      "Because creative labor and reserved studio time cannot be recovered once spent, refunds depend on the current production stage at the time of cancellation.",
    ],
    bodyFr: [
      "Chaque montage vidéo, habillage motion et séquence 3D est une création sur mesure nécessitant des heures de post-production dédiées exclusivement à votre projet.",
      "Le temps de montage engagé n'étant pas récupérable, les conditions de remboursement dépendent de l'avancement du projet lors de l'annulation.",
    ],
  },
  {
    number: "02",
    titleEn: "BEFORE WORK BEGINS (100% ELIGIBLE)",
    titleFr: "AVANT LE DÉBUT DU MONTAGE (100 %)",
    bodyEn: [
      "If you cancel your project before editing has started and before raw asset ingest/organization begins, any upfront payment or deposit is eligible for a full 100% refund (minus any non-refundable payment processor fees, if applicable).",
    ],
    bodyFr: [
      "Si vous annulez votre commande avant le démarrage effectif du montage et avant l'importation des rushs, l'acompte versé est intégralement remboursable (hors éventuels frais bancaires non récupérables).",
    ],
  },
  {
    number: "03",
    titleEn: "DURING ACTIVE EDITING",
    titleFr: "EN COURS DE PRODUCTION",
    bodyEn: [
      "Once editing has commenced, deposits cover the initial creative assembly, timeline structuring, sound design, and reserved studio schedule. If you decide to cancel mid-project before final delivery, any refund is prorated strictly for uncompleted work beyond the work already performed.",
      "If a first cut or preview draft has already been delivered, the initial 50% booking deposit is non-refundable, while remaining unpaid balances are waived.",
    ],
    bodyFr: [
      "Une fois le montage entamé, l'acompte couvre la préparation de la timeline, le dérushage, le design sonore et le créneau réservé. En cas d'annulation avant livraison, seul le travail non encore réalisé peut être ajusté au prorata.",
      "Dès lors qu'une première version ou prévisualisation a été livrée, l'acompte de réservation de 50 % reste acquis au studio.",
    ],
  },
  {
    number: "04",
    titleEn: "AFTER FINAL DELIVERY & REVISIONS FIRST",
    titleFr: "APRÈS LIVRAISON FINALE",
    bodyEn: [
      "Once final unwatermarked video files have been approved and delivered, the project is considered complete and non-refundable.",
      "Your satisfaction comes first: if something in a draft isn't hitting the mark, please use your included revision rounds so we can refine the cut until it aligns with your original brief.",
    ],
    bodyFr: [
      "Une fois les fichiers vidéo finaux validés et livrés sans filigrane, la prestation est considérée comme achevée et non remboursable.",
      "Votre satisfaction reste prioritaire : si un premier rendu ne correspond pas exactement à vos attentes, les séries de révisions incluses permettent d'ajuster le montage selon votre brief initial.",
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      activeSlug="refund-policy"
      labelEn="BILLING & REFUNDS"
      labelFr="FACTURATION & REMBOURSEMENTS"
      titleLine1En="REFUND"
      titleLine2En="POLICY"
      titleLine1Fr="POLITIQUE DE"
      titleLine2Fr="REMBOURSEMENT"
      introEn="Fair and transparent cancellation terms for custom video editing, retainers, and post-production bookings."
      introFr="Des conditions claires et transparentes concernant les annulations, acomptes et remboursements pour vos projets de montage vidéo."
      lastUpdated="2026"
      sections={SECTIONS}
    />
  );
}
