"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import CustomCursor from "@/components/CustomCursor";
import DeveloperCredit from "@/components/DeveloperCredit";
import { useLang } from "@/lib/lang-context";
import { submitQuoteToFirestore } from "@/lib/quotes-store";

const SERVICES_OPTIONS = {
  en: [
    "Shorts / Reels / TikTok",
    "UGC & Product Ads",
    "Video Sales Letters (VSL)",
    "Brand Commercials",
    "YouTube Vlogs & Talking Head",
    "Video Essays & Documentaries",
    "Podcasts & SaaS Demos",
    "Custom Video Edit On Demand",
  ],
  fr: [
    "Shorts / Reels / TikTok",
    "Publicités UGC & Produit",
    "Video Sales Letters (VSL)",
    "Publicités de Marque",
    "Vlogs YouTube & Face Cam",
    "Documentaires & Essais Vidéo",
    "Podcasts & Démos SaaS",
    "Montage Sur Commande",
  ],
} as const;

const BUDGET_OPTIONS = {
  en: ["Under $500", "$500 – $1,500", "$1,500 – $3,000", "$3,000 – $5,000", "$5,000+", "Let's discuss"],
  fr: ["Moins de 500 $", "500 $ – 1 500 $", "1 500 $ – 3 000 $", "3 000 $ – 5 000 $", "5 000 $+", "À discuter"],
} as const;

const TIMELINE_OPTIONS = {
  en: ["ASAP (48–72h)", "1 – 2 Weeks", "1 Month", "Ongoing Retainer", "Flexible"],
  fr: ["Urgent (48–72h)", "1 – 2 Semaines", "1 Mois", "Collaboration Continue", "Flexible"],
} as const;

type FormData = {
  name: string;
  email: string;
  company: string;
  referenceUrl: string;
  services: string[];
  brief: string;
  budget: string;
  timeline: string;
};

export default function StartAProjectPage() {
  const { locale, toggleLocale } = useLang();
  const pageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    company: "",
    referenceUrl: "",
    services: [],
    brief: "",
    budget: "",
    timeline: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedQuoteId, setSavedQuoteId] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.08 });
      tl.fromTo(
        ".hero-word",
        { y: "105%", opacity: 0 },
        { y: "0%", opacity: 1, duration: 0.95, stagger: 0.09, ease: "power4.out" }
      ).fromTo(
        ".form-reveal",
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, stagger: 0.07, ease: "power3.out", clearProps: "transform" },
        "-=0.45"
      );
    }, pageRef);

    let rafId = 0;
    let nx = 0;
    let ny = 0;
    const applyGlow = () => {
      rafId = 0;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(calc(-50% + ${nx * 24}px), ${ny * 18}px, 0)`;
      }
    };
    const handleMouse = (e: MouseEvent) => {
      nx = (e.clientX / window.innerWidth - 0.5) * 2;
      ny = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!rafId) {
        rafId = requestAnimationFrame(applyGlow);
      }
    };
    window.addEventListener("mousemove", handleMouse, { passive: true });
    return () => {
      ctx.revert();
      window.removeEventListener("mousemove", handleMouse);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const toggleService = (service: string) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter((s) => s !== service)
        : [...prev.services, service],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const quote = await submitQuoteToFirestore(formData);
      setSavedQuoteId(quote.id);
      setSubmitting(false);
      setSubmitted(true);
    } catch {
      setSubmitError(
        locale === "fr"
          ? "Impossible d'enregistrer votre brief dans Firebase. Vérifiez les règles Firestore."
          : "Could not save your brief. Please check your connection or Firestore rules."
      );
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <SuccessState
        locale={locale}
        formData={formData}
        quoteId={savedQuoteId}
        onReset={() => setSubmitted(false)}
      />
    );
  }

  const serviceList = SERVICES_OPTIONS[locale];
  const budgetList = BUDGET_OPTIONS[locale];
  const timelineList = TIMELINE_OPTIONS[locale];

  const stats =
    locale === "fr"
      ? [
          { num: "500+", label: "PROJETS LIVRÉS" },
          { num: "60+", label: "CLIENTS MONDIAUX" },
          { num: "24H", label: "RÉPONSE GARANTIE" },
        ]
      : [
          { num: "500+", label: "PROJECTS DELIVERED" },
          { num: "60+", label: "GLOBAL CLIENTS" },
          { num: "24H", label: "RESPONSE TIME" },
        ];

  return (
    <div
      ref={pageRef}
      className="min-h-screen text-white overflow-x-hidden"
      style={{
        background:
          "linear-gradient(180deg, #040101 0%, #1c0303 28%, #0c0202 68%, #000000 100%)",
      }}
    >
      <CustomCursor />
      <div className="noise-overlay" aria-hidden="true" />

      <ProjectNav locale={locale} toggleLocale={toggleLocale} />

      {/* ══════════════ HERO ══════════════ */}
      <section className="relative pt-28 md:pt-36 pb-12 px-6 md:px-12 overflow-hidden">
        {/* Studio blueprint grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(226,56,41,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(226,56,41,0.055) 1px, transparent 1px)",
            backgroundSize: "76px 76px",
          }}
        />

        {/* Ambient Crimson Spotlight */}
        <div
          ref={glowRef}
          className="absolute pointer-events-none"
          style={{
            top: "-15%",
            left: "50%",
            transform: "translate3d(-50%, 0, 0)",
            width: "85vw",
            height: "65vh",
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse, rgba(226,56,41,0.26) 0%, rgba(117,18,16,0.12) 40%, transparent 72%)",
          }}
        />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="form-reveal glass-pill inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full">
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: "#FF5A4D", boxShadow: "0 0 8px #FF5A4D" }}
              />
              <span
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.62rem",
                  letterSpacing: "0.24em",
                  color: "rgba(255,255,255,0.9)",
                }}
              >
                {locale === "fr"
                  ? "OUVERT AUX NOUVEAUX PROJETS · SUR COMMANDE"
                  : "BOOKING NEW PROJECTS · ON COMMAND"}
              </span>
            </div>

            <div
              className="form-reveal section-label"
              style={{ opacity: 0 }}
            >
              {locale === "fr" ? "DÉMARRER UN PROJET" : "START A PROJECT"}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <h1
                style={{
                  fontFamily: '"Bebas Neue", sans-serif',
                  fontSize: "clamp(3.8rem, 10.5vw, 9.2rem)",
                  lineHeight: 0.87,
                }}
              >
                {(locale === "fr"
                  ? ["CRÉONS", "QUELQUE", "CHOSE D'UNIQUE"]
                  : ["LET'S", "EDIT", "SOMETHING ICONIC"]
                ).map((word, i) => (
                  <span key={word} className="block overflow-hidden">
                    <span
                      className={`hero-word block ${i === 1 ? "text-gradient-red" : ""}`}
                      style={{
                        opacity: 0,
                        color: i === 2 ? "#FF5A4D" : "#ffffff",
                        textShadow:
                          i === 2 ? "0 0 36px rgba(226, 56, 41, 0.4)" : "none",
                        transform: "translateY(105%)",
                      }}
                    >
                      {word}
                    </span>
                  </span>
                ))}
              </h1>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-5">
              <p
                className="form-reveal"
                style={{
                  fontFamily: "var(--font-space-grotesk), sans-serif",
                  fontSize: "clamp(0.95rem, 1.25vw, 1.08rem)",
                  color: "rgba(255,255,255,0.82)",
                  lineHeight: 1.7,
                  opacity: 0,
                }}
              >
                {locale === "fr"
                  ? "Partagez votre vision, vos rushs et vos objectifs. Je travaille directement avec vous sans intermédiaires et vous réponds sous 24h."
                  : "Share your vision, footage, and goals. I work 1-on-1 with zero middle-men and reply within 24 hours with a clear production plan."}
              </p>

              {/* Compact 3-stat strip matching Homepage About cards */}
              <div className="form-reveal grid grid-cols-3 gap-2.5" style={{ opacity: 0 }}>
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="stat-card"
                    style={{ padding: "0.9rem 0.75rem" }}
                  >
                    <div
                      style={{
                        fontFamily: '"Bebas Neue", sans-serif',
                        fontSize: "1.9rem",
                        color: "#ffffff",
                        lineHeight: 1,
                        textShadow: "0 0 18px rgba(255, 90, 77, 0.35)",
                      }}
                    >
                      {s.num}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.52rem",
                        letterSpacing: "0.14em",
                        color: "rgba(255,255,255,0.74)",
                        marginTop: "0.3rem",
                        lineHeight: 1.35,
                      }}
                    >
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════ FORM & LIVE PRODUCTION BRIEF ══════════════ */}
      <section className="py-10 md:py-16 px-6 md:px-12 relative z-10">
        <div className="max-w-7xl mx-auto">
          <form
            id="project-brief-form"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start"
          >
            {/* Left 8 Columns: Structured Studio Form Cards */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              {/* Step 01: Contact & Brand Details */}
              <div
                className="form-reveal rounded-2xl p-6 md:p-8"
                style={{
                  background:
                    "linear-gradient(155deg, rgba(28, 6, 6, 0.88) 0%, rgba(10, 2, 2, 0.94) 100%)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  borderTop: "2px solid rgba(255, 90, 77, 0.55)",
                  opacity: 0,
                }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <span
                      className="px-2.5 py-0.5 rounded-full"
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.62rem",
                        letterSpacing: "0.18em",
                        color: "#FF5A4D",
                        background: "rgba(226, 56, 41, 0.14)",
                        border: "1px solid rgba(255, 90, 77, 0.38)",
                      }}
                    >
                      01
                    </span>
                    <h2
                      style={{
                        fontFamily: '"Bebas Neue", sans-serif',
                        fontSize: "1.9rem",
                        letterSpacing: "0.04em",
                        color: "#ffffff",
                        lineHeight: 1,
                      }}
                    >
                      {locale === "fr" ? "VOS COORDONNÉES" : "YOUR DETAILS"}
                    </h2>
                  </div>
                  <span
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.56rem",
                      letterSpacing: "0.2em",
                      color: "rgba(255,255,255,0.48)",
                    }}
                  >
                    {locale === "fr" ? "REQUIS *" : "REQUIRED *"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <StudioInput
                    label={locale === "fr" ? "VOTRE NOM *" : "YOUR NAME *"}
                    id="name"
                    type="text"
                    required
                    placeholder={locale === "fr" ? "Nom complet" : "Full Name"}
                    value={formData.name}
                    onChange={(v) => setFormData((p) => ({ ...p, name: v }))}
                    focused={focusedField === "name"}
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                  />
                  <StudioInput
                    label={locale === "fr" ? "VOTRE EMAIL *" : "YOUR EMAIL *"}
                    id="email"
                    type="email"
                    required
                    placeholder="hello@yourbrand.com"
                    value={formData.email}
                    onChange={(v) => setFormData((p) => ({ ...p, email: v }))}
                    focused={focusedField === "email"}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                  />
                  <StudioInput
                    label={locale === "fr" ? "MARQUE / CHAÎNE" : "COMPANY / CHANNEL"}
                    id="company"
                    type="text"
                    placeholder={locale === "fr" ? "Optionnel" : "Brand, agency, or channel"}
                    value={formData.company}
                    onChange={(v) => setFormData((p) => ({ ...p, company: v }))}
                    focused={focusedField === "company"}
                    onFocus={() => setFocusedField("company")}
                    onBlur={() => setFocusedField(null)}
                  />
                  <StudioInput
                    label={locale === "fr" ? "LIEN RÉFÉRENCE / RUSHS" : "REFERENCE / FOOTAGE LINK"}
                    id="referenceUrl"
                    type="url"
                    placeholder="https://drive.google.com/... or YouTube"
                    value={formData.referenceUrl}
                    onChange={(v) => setFormData((p) => ({ ...p, referenceUrl: v }))}
                    focused={focusedField === "referenceUrl"}
                    onFocus={() => setFocusedField("referenceUrl")}
                    onBlur={() => setFocusedField(null)}
                  />
                </div>
              </div>

              {/* Step 02: Services Needed */}
              <div
                className="form-reveal rounded-2xl p-6 md:p-8"
                style={{
                  background:
                    "linear-gradient(155deg, rgba(28, 6, 6, 0.88) 0%, rgba(10, 2, 2, 0.94) 100%)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  opacity: 0,
                }}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <span
                      className="px-2.5 py-0.5 rounded-full"
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.62rem",
                        letterSpacing: "0.18em",
                        color: "#FF5A4D",
                        background: "rgba(226, 56, 41, 0.14)",
                        border: "1px solid rgba(255, 90, 77, 0.38)",
                      }}
                    >
                      02
                    </span>
                    <h2
                      style={{
                        fontFamily: '"Bebas Neue", sans-serif',
                        fontSize: "1.9rem",
                        letterSpacing: "0.04em",
                        color: "#ffffff",
                        lineHeight: 1,
                      }}
                    >
                      {locale === "fr" ? "DISCIPLINES SOUHAITÉES" : "SERVICES NEEDED"}
                    </h2>
                  </div>
                  <span
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.56rem",
                      letterSpacing: "0.18em",
                      color: formData.services.length > 0 ? "#FF5A4D" : "rgba(255,255,255,0.48)",
                    }}
                  >
                    {formData.services.length > 0
                      ? `${formData.services.length} ${locale === "fr" ? "SÉLECTIONNÉ(S)" : "SELECTED"}`
                      : locale === "fr"
                      ? "CHOIX MULTIPLES"
                      : "MULTI-SELECT"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {serviceList.map((service) => {
                    const selected = formData.services.includes(service);
                    return (
                      <button
                        key={service}
                        type="button"
                        data-cursor
                        onClick={() => toggleService(service)}
                        className="transition-all duration-300 hover:-translate-y-0.5"
                        style={{
                          fontFamily: "var(--font-space-mono), monospace",
                          fontSize: "0.64rem",
                          letterSpacing: "0.16em",
                          padding: "0.68rem 1.25rem",
                          borderRadius: "9999px",
                          border: selected
                            ? "1px solid rgba(255, 130, 120, 0.7)"
                            : "1px solid rgba(255,255,255,0.18)",
                          background: selected
                            ? "linear-gradient(135deg, #E23829 0%, #FF5A4D 100%)"
                            : "rgba(255,255,255,0.04)",
                          boxShadow: selected
                            ? "0 0 22px rgba(226, 56, 41, 0.45)"
                            : "none",
                          color: selected ? "#ffffff" : "rgba(255,255,255,0.8)",
                          cursor: "none",
                        }}
                      >
                        {selected ? "✓ " : "+ "}
                        {service}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 03: Budget, Timeline & Brief */}
              <div
                className="form-reveal rounded-2xl p-6 md:p-8"
                style={{
                  background:
                    "linear-gradient(155deg, rgba(28, 6, 6, 0.88) 0%, rgba(10, 2, 2, 0.94) 100%)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  opacity: 0,
                }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <span
                    className="px-2.5 py-0.5 rounded-full"
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.62rem",
                      letterSpacing: "0.18em",
                      color: "#FF5A4D",
                      background: "rgba(226, 56, 41, 0.14)",
                      border: "1px solid rgba(255, 90, 77, 0.38)",
                    }}
                  >
                    03
                  </span>
                  <h2
                    style={{
                      fontFamily: '"Bebas Neue", sans-serif',
                      fontSize: "1.9rem",
                      letterSpacing: "0.04em",
                      color: "#ffffff",
                      lineHeight: 1,
                    }}
                  >
                    {locale === "fr" ? "BUDGET, DÉLAI & BRIEF" : "SCOPE & PROJECT BRIEF"}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-7">
                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.58rem",
                        letterSpacing: "0.24em",
                        color: "rgba(255,255,255,0.72)",
                        marginBottom: "0.85rem",
                      }}
                    >
                      {locale === "fr" ? "BUDGET ESTIMÉ" : "BUDGET RANGE"}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {budgetList.map((opt) => {
                        const active = formData.budget === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            data-cursor
                            onClick={() =>
                              setFormData((p) => ({
                                ...p,
                                budget: p.budget === opt ? "" : opt,
                              }))
                            }
                            style={{
                              fontFamily: "var(--font-space-mono), monospace",
                              fontSize: "0.58rem",
                              letterSpacing: "0.14em",
                              padding: "0.52rem 0.95rem",
                              borderRadius: "9999px",
                              border: active
                                ? "1px solid #FF5A4D"
                                : "1px solid rgba(255,255,255,0.18)",
                              background: active
                                ? "rgba(226, 56, 41, 0.24)"
                                : "rgba(255,255,255,0.03)",
                              color: active ? "#ffffff" : "rgba(255,255,255,0.75)",
                              cursor: "none",
                              transition: "all 0.25s ease",
                            }}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.58rem",
                        letterSpacing: "0.24em",
                        color: "rgba(255,255,255,0.72)",
                        marginBottom: "0.85rem",
                      }}
                    >
                      {locale === "fr" ? "DÉLAI SOUHAITÉ" : "TIMELINE"}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {timelineList.map((opt) => {
                        const active = formData.timeline === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            data-cursor
                            onClick={() =>
                              setFormData((p) => ({
                                ...p,
                                timeline: p.timeline === opt ? "" : opt,
                              }))
                            }
                            style={{
                              fontFamily: "var(--font-space-mono), monospace",
                              fontSize: "0.58rem",
                              letterSpacing: "0.14em",
                              padding: "0.52rem 0.95rem",
                              borderRadius: "9999px",
                              border: active
                                ? "1px solid #FF5A4D"
                                : "1px solid rgba(255,255,255,0.18)",
                              background: active
                                ? "rgba(226, 56, 41, 0.24)"
                                : "rgba(255,255,255,0.03)",
                              color: active ? "#ffffff" : "rgba(255,255,255,0.75)",
                              cursor: "none",
                              transition: "all 0.25s ease",
                            }}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Project Brief Textarea */}
                <div>
                  <label
                    htmlFor="brief"
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.58rem",
                      letterSpacing: "0.24em",
                      color: focusedField === "brief" ? "#FF5A4D" : "rgba(255,255,255,0.75)",
                      display: "block",
                      marginBottom: "0.75rem",
                      transition: "color 0.3s ease",
                    }}
                  >
                    {locale === "fr" ? "BRIEF DU PROJET *" : "PROJECT BRIEF *"}
                  </label>
                  <textarea
                    id="brief"
                    required
                    placeholder={
                      locale === "fr"
                        ? "Décrivez votre projet : format, durée souhaitée, style de montage, références ou objectifs..."
                        : "Tell me about your edit — target platform, duration, pacing style, references, or goals..."
                    }
                    rows={5}
                    value={formData.brief}
                    onChange={(e) => setFormData((p) => ({ ...p, brief: e.target.value }))}
                    onFocus={() => setFocusedField("brief")}
                    onBlur={() => setFocusedField(null)}
                    style={{
                      width: "100%",
                      background: "rgba(0, 0, 0, 0.42)",
                      border: `1px solid ${
                        focusedField === "brief" ? "#FF5A4D" : "rgba(255,255,255,0.14)"
                      }`,
                      borderRadius: "12px",
                      boxShadow:
                        focusedField === "brief"
                          ? "0 0 22px rgba(226, 56, 41, 0.2)"
                          : "none",
                      color: "#ffffff",
                      fontFamily: "var(--font-space-grotesk), sans-serif",
                      fontSize: "0.98rem",
                      lineHeight: 1.65,
                      padding: "1rem 1.15rem",
                      resize: "vertical",
                      outline: "none",
                      transition: "border-color 0.3s ease, box-shadow 0.3s ease",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Right 4 Columns: Sticky Live Production Summary & Submit */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-5">
              <div
                className="form-reveal rounded-2xl p-6 md:p-7"
                style={{
                  background:
                    "linear-gradient(155deg, rgba(226, 56, 41, 0.16) 0%, rgba(14, 3, 3, 0.96) 55%, #070101 100%)",
                  border: "1px solid rgba(255, 90, 77, 0.35)",
                  boxShadow: "0 24px 60px rgba(0, 0, 0, 0.65), 0 0 36px rgba(226, 56, 41, 0.14)",
                  opacity: 0,
                }}
              >
                <div className="flex items-center justify-between mb-5 pb-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                  <div className="section-label" style={{ fontSize: "0.62rem" }}>
                    {locale === "fr" ? "RÉSUMÉ PRODUCTION" : "LIVE BRIEF SUMMARY"}
                  </div>
                  <span
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ background: "#FF5A4D", boxShadow: "0 0 10px #FF5A4D" }}
                  />
                </div>

                <div className="space-y-4 mb-6">
                  <SummaryRow
                    label={locale === "fr" ? "CLIENT" : "CLIENT"}
                    value={formData.name || (locale === "fr" ? "Non renseigné" : "Not entered yet")}
                    active={Boolean(formData.name)}
                  />
                  <SummaryRow
                    label={locale === "fr" ? "DISCIPLINES" : "SERVICES"}
                    value={
                      formData.services.length > 0
                        ? formData.services.join(" · ")
                        : locale === "fr"
                        ? "Aucune sélectionnée"
                        : "Select above"
                    }
                    active={formData.services.length > 0}
                  />
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <SummaryRow
                      label={locale === "fr" ? "BUDGET" : "BUDGET"}
                      value={formData.budget || "—"}
                      active={Boolean(formData.budget)}
                    />
                    <SummaryRow
                      label={locale === "fr" ? "DÉLAI" : "TIMELINE"}
                      value={formData.timeline || "—"}
                      active={Boolean(formData.timeline)}
                    />
                  </div>
                </div>

                {submitError && (
                  <div
                    className="mb-4 rounded-xl px-4 py-3 text-xs"
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      background: "rgba(226, 56, 41, 0.16)",
                      border: "1px solid rgba(255, 90, 77, 0.55)",
                      color: "#ffb4ad",
                    }}
                  >
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  data-cursor
                  className="btn-primary-glow w-full justify-center"
                  style={{
                    padding: "1.1rem 1.8rem",
                    fontSize: "0.74rem",
                    cursor: "none",
                    opacity: submitting ? 0.65 : 1,
                  }}
                >
                  {submitting
                    ? locale === "fr"
                      ? "ENVOI EN COURS..."
                      : "PREPARING BRIEF..."
                    : locale === "fr"
                    ? "ENVOYER VOTRE BRIEF"
                    : "SEND YOUR BRIEF"}
                  {!submitting && <span>→</span>}
                </button>

                <p
                  className="mt-4 text-center"
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    fontSize: "0.56rem",
                    letterSpacing: "0.16em",
                    color: "rgba(255,255,255,0.58)",
                    lineHeight: 1.7,
                  }}
                >
                  {locale === "fr"
                    ? "RÉPONSE SOUS 24H · CONFIDENTIALITÉ TOTALE"
                    : "24H RESPONSE · FULL NDA DISCRETION"}
                </p>
              </div>

              {/* Direct Email Card */}
              <div
                className="form-reveal rounded-2xl p-5 flex items-center justify-between gap-4"
                style={{
                  background: "rgba(12, 3, 3, 0.85)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  opacity: 0,
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.56rem",
                      letterSpacing: "0.22em",
                      color: "#FF5A4D",
                      marginBottom: "0.25rem",
                    }}
                  >
                    {locale === "fr" ? "EMAIL DIRECT" : "DIRECT EMAIL"}
                  </div>
                  <a
                    href="mailto:tahaelmaanaoui@gmail.com"
                    data-cursor
                    className="hover:text-[#FF5A4D] transition-colors"
                    style={{
                      fontFamily: "var(--font-space-grotesk), sans-serif",
                      fontSize: "0.92rem",
                      color: "#ffffff",
                      textDecoration: "none",
                    }}
                  >
                    tahaelmaanaoui@gmail.com
                  </a>
                </div>
                <span className="text-[#FF5A4D] text-lg">↗</span>
              </div>
            </aside>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="px-6 md:px-12 py-8 mt-8"
        style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <p
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.58rem",
                letterSpacing: "0.2em",
                color: "rgba(255,255,255,0.58)",
              }}
            >
              © 2026 TAHA EL MAANAOUI — {locale === "fr" ? "TOUS DROITS RÉSERVÉS" : "ALL RIGHTS RESERVED"}
            </p>
            <DeveloperCredit align="center" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/privacy-policy"
              data-cursor
              className="hover:text-[#FF5A4D] transition-colors"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.56rem",
                letterSpacing: "0.18em",
                color: "rgba(255,255,255,0.68)",
                textDecoration: "none",
              }}
            >
              {locale === "fr" ? "CONFIDENTIALITÉ" : "PRIVACY POLICY"}
            </Link>
            <Link
              href="/terms-of-service"
              data-cursor
              className="hover:text-[#FF5A4D] transition-colors"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.56rem",
                letterSpacing: "0.18em",
                color: "rgba(255,255,255,0.68)",
                textDecoration: "none",
              }}
            >
              {locale === "fr" ? "CONDITIONS" : "TERMS OF SERVICE"}
            </Link>
            <Link
              href="/refund-policy"
              data-cursor
              className="hover:text-[#FF5A4D] transition-colors"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.56rem",
                letterSpacing: "0.18em",
                color: "rgba(255,255,255,0.68)",
                textDecoration: "none",
              }}
            >
              {locale === "fr" ? "REMBOURSEMENT" : "REFUND POLICY"}
            </Link>
          </div>
          <Link
            href="/"
            data-cursor
            className="pill-btn text-white/80 hover:text-white"
            style={{ textDecoration: "none", cursor: "none" }}
          >
            ← {locale === "fr" ? "RETOUR À L'ACCUEIL" : "BACK TO HOME"}
          </Link>
        </div>
      </footer>
    </div>
  );
}

/* ─── Sub-components ─────────────────────────────────────────── */

function ProjectNav({
  locale,
  toggleLocale,
}: {
  locale: "en" | "fr";
  toggleLocale: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let rafPending = false;
    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          const next = window.scrollY > 40;
          setScrolled((prev) => (prev === next ? prev : next));
        });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 py-3.5 transition-all duration-500"
      style={{
        background: scrolled ? "rgba(5, 2, 2, 0.85)" : "transparent",
        backdropFilter: scrolled ? "blur(14px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(14px)" : "none",
        borderBottom: scrolled
          ? "1px solid rgba(255, 255, 255, 0.08)"
          : "1px solid transparent",
      }}
    >
      <Link
        href="/"
        data-cursor
        className="pill-btn glass-pill text-white/85 hover:text-white"
        style={{ textDecoration: "none", cursor: "none" }}
      >
        ← {locale === "fr" ? "ACCUEIL" : "HOME"}
      </Link>

      <Link
        href="/"
        data-cursor
        className="hidden sm:flex items-center gap-2.5"
        style={{ textDecoration: "none", cursor: "none" }}
      >
        <span
          className="w-2 h-2 rounded-full"
          style={{
            background: "#FF5A4D",
            boxShadow: "0 0 10px rgba(255, 90, 77, 0.8)",
          }}
        />
        <span
          style={{
            fontFamily: '"Bebas Neue", sans-serif',
            fontSize: "1.15rem",
            letterSpacing: "0.22em",
            color: "#ffffff",
          }}
        >
          TAHA EL MAANAOUI
        </span>
      </Link>

      <button
        type="button"
        onClick={toggleLocale}
        data-cursor
        className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-mono transition-all duration-300 hover:border-[#FF5A4D]"
        style={{
          border: "1px solid rgba(255,90,77,0.45)",
          color: "#FF5A4D",
          letterSpacing: "0.15em",
          background: "rgba(226,56,41,0.12)",
          cursor: "none",
        }}
      >
        <span className={locale === "en" ? "opacity-100 font-bold" : "opacity-45"}>EN</span>
        <span className="opacity-35">/</span>
        <span className={locale === "fr" ? "opacity-100 font-bold" : "opacity-45"}>FR</span>
      </button>
    </nav>
  );
}

function StudioInput({
  label,
  id,
  type,
  required,
  placeholder,
  value,
  onChange,
  focused,
  onFocus,
  onBlur,
}: {
  label: string;
  id: string;
  type: string;
  required?: boolean;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        style={{
          fontFamily: "var(--font-space-mono), monospace",
          fontSize: "0.58rem",
          letterSpacing: "0.24em",
          color: focused ? "#FF5A4D" : "rgba(255,255,255,0.75)",
          display: "block",
          marginBottom: "0.6rem",
          transition: "color 0.25s ease",
        }}
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        style={{
          width: "100%",
          background: "rgba(0, 0, 0, 0.42)",
          border: `1px solid ${focused ? "#FF5A4D" : "rgba(255,255,255,0.14)"}`,
          borderRadius: "10px",
          boxShadow: focused ? "0 0 20px rgba(226, 56, 41, 0.2)" : "none",
          color: "#ffffff",
          fontFamily: "var(--font-space-grotesk), sans-serif",
          fontSize: "0.98rem",
          padding: "0.85rem 1rem",
          outline: "none",
          transition: "border-color 0.25s ease, box-shadow 0.25s ease",
        }}
      />
    </div>
  );
}

function SummaryRow({
  label,
  value,
  active,
}: {
  label: string;
  value: string;
  active: boolean;
}) {
  return (
    <div
      className="rounded-xl p-3"
      style={{
        background: "rgba(0, 0, 0, 0.35)",
        border: `1px solid ${active ? "rgba(255, 90, 77, 0.35)" : "rgba(255,255,255,0.07)"}`,
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-space-mono), monospace",
          fontSize: "0.52rem",
          letterSpacing: "0.2em",
          color: "#FF5A4D",
          marginBottom: "0.25rem",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: "var(--font-space-grotesk), sans-serif",
          fontSize: "0.84rem",
          color: active ? "#ffffff" : "rgba(255,255,255,0.48)",
          lineHeight: 1.4,
          wordBreak: "break-word",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function SuccessState({
  locale,
  formData,
  quoteId,
  onReset,
}: {
  locale: "en" | "fr";
  formData: FormData;
  quoteId: string | null;
  onReset: () => void;
}) {
  const mailtoHref = `mailto:tahaelmaanaoui@gmail.com?subject=${encodeURIComponent(
    `Project Quote ${quoteId ? `[${quoteId}] ` : ""}— ${formData.name}`
  )}&body=${encodeURIComponent(
    `Reference: ${quoteId || "N/A"}\nName: ${formData.name}\nServices: ${
      formData.services.join(", ") || "N/A"
    }\nBudget: ${formData.budget || "N/A"}\nTimeline: ${
      formData.timeline || "N/A"
    }\n\nBrief:\n${formData.brief}`
  )}`;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 50% 45%, rgba(226,56,41,0.22) 0%, #140202 45%, #000000 100%)",
      }}
    >
      <CustomCursor />
      <div className="noise-overlay" aria-hidden="true" />

      <div className="relative z-10 max-w-2xl">
        <div className="glass-pill inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full mb-7">
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: "#FF5A4D", boxShadow: "0 0 10px #FF5A4D" }}
          />
          <span
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.62rem",
              letterSpacing: "0.24em",
              color: "#ffffff",
            }}
          >
            {quoteId
              ? `${locale === "fr" ? "DEVIS ENREGISTRÉ" : "QUOTE SAVED"} · ${quoteId}`
              : locale === "fr"
              ? "BRIEF ENREGISTRÉ"
              : "BRIEF SAVED"}
          </span>
        </div>

        <h1
          style={{
            fontFamily: '"Bebas Neue", sans-serif',
            fontSize: "clamp(3.6rem, 10vw, 8rem)",
            lineHeight: 0.9,
            color: "#ffffff",
            marginBottom: "1.25rem",
          }}
        >
          {locale === "fr" ? "VOTRE BRIEF " : "YOUR BRIEF "}
          <span className="text-gradient-radiant">
            {locale === "fr" ? "EST ENREGISTRÉ" : "IS SAVED"}
          </span>
        </h1>

        <p
          style={{
            fontFamily: "var(--font-space-grotesk), sans-serif",
            fontSize: "1rem",
            color: "rgba(255,255,255,0.78)",
            marginBottom: "2.25rem",
            lineHeight: 1.7,
          }}
        >
          {locale === "fr"
            ? `Merci ${formData.name || ""} — votre demande (${quoteId || ""}) a été transmise au studio. Taha vous répondra sous 24 heures.`
            : `Thank you ${formData.name || ""} — your project quote (${quoteId || ""}) has been saved to the studio dashboard. Taha will reply within 24 hours.`}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/" data-cursor className="btn-primary-glow" style={{ cursor: "none" }}>
            ← {locale === "fr" ? "RETOUR À L'ACCUEIL" : "BACK TO HOME"}
          </Link>
          <a
            href={mailtoHref}
            data-cursor
            className="pill-btn glass-pill text-white/85 hover:text-white"
            style={{ padding: "0.85rem 1.5rem", textDecoration: "none", cursor: "none" }}
          >
            {locale === "fr" ? "ENVOYER AUSSI PAR EMAIL ↗" : "ALSO OPEN IN EMAIL ↗"}
          </a>
          <button
            type="button"
            onClick={onReset}
            data-cursor
            className="pill-btn glass-pill text-white/75 hover:text-white"
            style={{ padding: "0.85rem 1.4rem", cursor: "none" }}
          >
            {locale === "fr" ? "NOUVEAU BRIEF" : "NEW BRIEF"}
          </button>
        </div>
      </div>
    </div>
  );
}
