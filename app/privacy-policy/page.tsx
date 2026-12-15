import LegalPageLayout, { type LegalSection } from "@/components/LegalPageLayout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Taha El Maanaoui",
  description:
    "How Taha El Maanaoui collects, uses, and protects client project briefs, contact details, and raw footage.",
};

const SECTIONS: readonly LegalSection[] = [
  {
    number: "01",
    titleEn: "INFORMATION WE COLLECT",
    titleFr: "DONNÉES COLLECTÉES",
    bodyEn: [
      "When you submit a project quote through the Start a Project form or contact us directly by email, we collect only the information you voluntarily provide: your name, email address, brand or channel name, optional reference/footage links, selected editing services, estimated budget, timeline, and project brief.",
      "We do not sell, rent, or trade your personal information or project details to third parties.",
    ],
    bodyFr: [
      "Lorsque vous envoyez un brief via le formulaire Démarrer un Projet ou par e-mail, nous collectons uniquement les informations que vous fournissez volontairement : nom, adresse e-mail, marque ou chaîne, liens de référence/rushs optionnels, services choisis, budget estimé, délai et description du projet.",
      "Nous ne vendons, ne louons et ne partageons jamais vos données personnelles avec des tiers à des fins commerciales.",
    ],
  },
  {
    number: "02",
    titleEn: "HOW WE USE YOUR DATA",
    titleFr: "UTILISATION DE VOS DONNÉES",
    bodyEn: [
      "Your submitted details are stored securely in our studio database (Google Firebase Cloud Firestore) solely to review your inquiry, prepare an accurate quote, communicate with you about your edit, and deliver post-production services.",
      "Project briefs are accessible only to Taha El Maanaoui through authenticated studio admin access.",
    ],
    bodyFr: [
      "Vos informations sont enregistrées de manière sécurisée dans notre base studio (Google Firebase Cloud Firestore) uniquement pour étudier votre demande, établir un devis précis, communiquer avec vous et réaliser le montage.",
      "Seul Taha El Maanaoui a accès aux briefs via l'interface d'administration authentifiée.",
    ],
  },
  {
    number: "03",
    titleEn: "CONFIDENTIALITY OF CLIENT FOOTAGE",
    titleFr: "CONFIDENTIALITÉ DES RUSHS CLIENTS",
    bodyEn: [
      "All raw footage, audio stems, brand guidelines, unreleased product videos, and VSL scripts shared for editing are treated with strict studio discretion and NDA-level confidentiality.",
      "Finished projects are never published to our portfolio or social media without your explicit permission.",
    ],
    bodyFr: [
      "Tous les rushs bruts, pistes audio, chartes graphiques, vidéos produits inédites et scripts confiés pour le montage sont traités avec une discrétion absolue.",
      "Aucun projet livré n'est publié dans le portfolio ou sur nos réseaux sociaux sans votre accord explicite.",
    ],
  },
  {
    number: "04",
    titleEn: "DATA RETENTION & YOUR RIGHTS",
    titleFr: "CONSERVATION & VOS DROITS",
    bodyEn: [
      "We retain inquiry records only as long as necessary for active communication, project fulfillment, or legal accounting obligations. You may request access to, correction of, or deletion of your quote data and uploaded project files at any time by emailing tahaelmaanaoui@gmail.com.",
    ],
    bodyFr: [
      "Nous conservons les demandes uniquement le temps nécessaire à la communication, à l'exécution du projet ou aux obligations légales. Vous pouvez demander l'accès, la modification ou la suppression de vos données à tout moment via tahaelmaanaoui@gmail.com.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      activeSlug="privacy-policy"
      labelEn="LEGAL & PRIVACY"
      labelFr="LÉGAL & CONFIDENTIALITÉ"
      titleLine1En="PRIVACY"
      titleLine2En="POLICY"
      titleLine1Fr="POLITIQUE DE"
      titleLine2Fr="CONFIDENTIALITÉ"
      introEn="Your trust matters. This policy explains what information is collected when you request a video editing quote and how your briefs and footage are protected."
      introFr="Votre confiance est essentielle. Cette politique explique quelles données sont collectées lors d'une demande de devis et comment vos briefs et rushs sont protégés."
      lastUpdated="2026"
      sections={SECTIONS}
    />
  );
}
