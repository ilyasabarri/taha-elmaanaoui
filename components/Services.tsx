"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/lib/lang-context";

gsap.registerPlugin(ScrollTrigger);

type ServiceCategory = "all" | "ads" | "story" | "brand";

interface ServiceMeta {
  group: Exclude<ServiceCategory, "all">;
  badgeEn: string;
  badgeFr: string;
  specsEn: readonly string[];
  specsFr: readonly string[];
}

const SERVICE_META: Record<string, ServiceMeta> = {
  "01": {
    group: "ads",
    badgeEn: "VIRAL SHORT-FORM",
    badgeFr: "FORMAT COURT VIRAL",
    specsEn: ["Hook Pacing", "Dynamic Captions", "SFX Design"],
    specsFr: ["Accroche Rythmée", "Sous-Titres Animés", "Design Sonore"],
  },
  "02": {
    group: "ads",
    badgeEn: "PAID SOCIAL",
    badgeFr: "PUBLICITÉ SOCIALE",
    specsEn: ["Native Hooks", "Scroll-Stoppers", "CTR Focus"],
    specsFr: ["Hooks Natifs", "Impact Immédiat", "Optimisé CTR"],
  },
  "03": {
    group: "ads",
    badgeEn: "E-COMMERCE",
    badgeFr: "E-COMMERCE",
    specsEn: ["Motion Badges", "Product Callouts", "ROAS Cut"],
    specsFr: ["Badges Animés", "Incrustations Produit", "Montage ROAS"],
  },
  "04": {
    group: "ads",
    badgeEn: "CONVERSION",
    badgeFr: "CONVERSION",
    specsEn: ["Kinetic Type", "Pattern Interrupts", "Retention"],
    specsFr: ["Typo Cinétique", "Ruptures Visuelles", "Rétention"],
  },
  "05": {
    group: "brand",
    badgeEn: "CINEMA SPOT",
    badgeFr: "SPOT CINÉMA",
    specsEn: ["Color Grading", "Soundscapes", "Brand Aura"],
    specsFr: ["Étalonnage", "Ambiance Sonore", "Image de Marque"],
  },
  "06": {
    group: "story",
    badgeEn: "CREATOR VLOG",
    badgeFr: "VLOG CRÉATEUR",
    specsEn: ["Rhythm Flow", "Audio Polish", "Story Arc"],
    specsFr: ["Rythme Fluide", "Mixage Audio", "Arc Narratif"],
  },
  "07": {
    group: "story",
    badgeEn: "EDUCATIONAL",
    badgeFr: "ÉDUCATIF",
    specsEn: ["B-Roll Layers", "Smooth Zooms", "Lower Thirds"],
    specsFr: ["Plans B-Roll", "Zooms Fluides", "Titrages"],
  },
  "08": {
    group: "story",
    badgeEn: "DOCUMENTARY",
    badgeFr: "DOCUMENTAIRE",
    specsEn: ["Archival Flow", "3D / Motion", "Deep Narrative"],
    specsFr: ["Archives Animées", "3D / Motion", "Narration Immersive"],
  },
  "09": {
    group: "story",
    badgeEn: "MULTI-CAM",
    badgeFr: "MULTI-CAMÉRA",
    specsEn: ["Angle Switching", "Studio Audio", "Clip Cuts"],
    specsFr: ["Changements d'Angle", "Audio Studio", "Extraits Courts"],
  },
  "10": {
    group: "brand",
    badgeEn: "SAAS & UI",
    badgeFr: "SAAS & UI",
    specsEn: ["3D UI Zooms", "Cursor Flow", "Feature Spotlight"],
    specsFr: ["Zooms UI 3D", "Suivi Curseur", "Focus Produit"],
  },
  "11": {
    group: "brand",
    badgeEn: "EXPLAINER",
    badgeFr: "EXPLICATION",
    specsEn: ["Motion Graphics", "Visual Metaphors", "Clarity"],
    specsFr: ["Motion Design", "Métaphores Visuelles", "Clarté"],
  },
  "12": {
    group: "brand",
    badgeEn: "CORPORATE",
    badgeFr: "ENTREPRISE",
    specsEn: ["Clean Branding", "Multi-Lang Subs", "Modular"],
    specsFr: ["Charte Propre", "Sous-Titres Multi-Langues", "Modulaire"],
  },
  "13": {
    group: "brand",
    badgeEn: "MUSIC & VFX",
    badgeFr: "MUSIQUE & VFX",
    specsEn: ["Beat Sync", "Speed Ramps", "Stylized Grade"],
    specsFr: ["Synchro Rythme", "Speed Ramps", "Étalonnage Stylisé"],
  },
};

export default function Services() {
  const { t, locale } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>("all");

  const categories = useMemo(
    () => [
      { id: "all" as const, label: locale === "fr" ? "TOUT VOIR" : "ALL DISCIPLINES" },
      { id: "ads" as const, label: locale === "fr" ? "SHORTS & PUBS" : "SHORTS & ADS" },
      { id: "story" as const, label: locale === "fr" ? "YOUTUBE & STORY" : "YOUTUBE & STORY" },
      { id: "brand" as const, label: locale === "fr" ? "MARQUE & TECH" : "BRAND & TECH" },
    ],
    [locale]
  );

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") return t.services.items;
    return t.services.items.filter(
      (item) => SERVICE_META[item.number]?.group === activeCategory
    );
  }, [activeCategory, t.services.items]);

  // Initial scroll entrance
  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".srv-header-reveal"),
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
          },
        }
      );

      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".service-reveal"),
        { y: 28, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          stagger: 0.045,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 72%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Crisp stagger transition when switching category tabs
  const handleFilterChange = (next: ServiceCategory) => {
    if (next === activeCategory) return;
    setActiveCategory(next);
    requestAnimationFrame(() => {
      if (!gridRef.current) return;
      gsap.fromTo(
        gridRef.current.querySelectorAll(".service-reveal"),
        { y: 18, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.42,
          stagger: 0.035,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    });
  };

  // Spotlight cursor tracking via CSS vars (zero React re-renders)
  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative pt-24 pb-32 md:pt-32 md:pb-40 px-6 md:px-12 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #3d0706 0%, #68100e 42%, #340504 82%, #030101 100%)",
      }}
    >
      {/* Subtle studio grid & ambient spotlight */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255, 90, 77, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 90, 77, 0.045) 1px, transparent 1px)",
          backgroundSize: "76px 76px",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 20%, rgba(255, 90, 77, 0.14) 0%, transparent 62%)",
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 gap-6">
          <div className="srv-header-reveal">
            <div className="section-label mb-3">{t.services.label}</div>
            <h2
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: "clamp(3.5rem, 8vw, 6.8rem)",
                color: "#ffffff",
                lineHeight: 0.9,
                textShadow: "0 10px 30px rgba(0, 0, 0, 0.45)",
              }}
            >
              {t.services.title}
            </h2>
          </div>

          <div className="srv-header-reveal flex flex-col items-start md:items-end gap-2">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.6rem",
                letterSpacing: "0.22em",
                color: "#ffffff",
                background: "rgba(0, 0, 0, 0.45)",
                border: "1px solid rgba(255, 90, 77, 0.4)",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: "#FF5A4D", boxShadow: "0 0 8px #FF5A4D" }}
              />
              {t.services.items.length} {locale === "fr" ? "DISCIPLINES" : "DISCIPLINES"}
            </div>
            <p
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.68rem",
                letterSpacing: "0.24em",
                color: "rgba(255,255,255,0.8)",
                maxWidth: "280px",
                lineHeight: 1.6,
              }}
              className="md:text-right"
            >
              {t.services.subtitle}
            </p>
          </div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div className="srv-header-reveal flex flex-wrap items-center gap-2.5 mb-10">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            const count =
              cat.id === "all"
                ? t.services.items.length
                : t.services.items.filter(
                    (it) => SERVICE_META[it.number]?.group === cat.id
                  ).length;

            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => handleFilterChange(cat.id)}
                data-cursor
                className={`pill-btn ${isActive ? "is-active" : "text-white/75 hover:text-white"}`}
                style={{
                  cursor: "none",
                  background: isActive
                    ? "linear-gradient(135deg, rgba(226, 56, 41, 0.38) 0%, rgba(255, 90, 77, 0.2) 100%)"
                    : "rgba(10, 2, 2, 0.55)",
                  boxShadow: isActive ? "0 0 22px rgba(226, 56, 41, 0.35)" : "none",
                }}
              >
                <span>{cat.label}</span>
                <span
                  style={{
                    fontSize: "0.6rem",
                    color: isActive ? "#FF5A4D" : "rgba(255,255,255,0.45)",
                  }}
                >
                  {String(count).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        {/* Showcase Bento Grid */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {filteredItems.map((service, i) => {
            const meta = SERVICE_META[service.number];
            const isSpanFullOnDesktop =
              filteredItems.length % 3 === 1 && i === filteredItems.length - 1;
            const isSpanTwoOnMd =
              filteredItems.length % 2 === 1 && i === filteredItems.length - 1;

            return (
              <div
                key={service.number}
                onMouseMove={handleCardMove}
                data-cursor
                className={`service-item service-reveal group p-6 md:p-7 flex flex-col justify-between gap-5 ${
                  isSpanFullOnDesktop
                    ? "lg:col-span-3"
                    : isSpanTwoOnMd
                    ? "md:col-span-2 lg:col-span-1"
                    : ""
                }`}
              >
                {/* Animated diagonal sheen */}
                <div className="service-sheen" />

                {/* Viewfinder corner reticles on hover */}
                <span
                  className="editor-bracket-corner top-2.5 right-2.5 border-t border-r border-[#FF5A4D]/80"
                  aria-hidden="true"
                />
                <span
                  className="editor-bracket-corner bottom-2.5 left-2.5 border-b border-l border-[#FF5A4D]/80"
                  aria-hidden="true"
                />

                {/* Top row: number + category tag + animated audio/waveform bars */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="px-2.5 py-0.5 rounded-full transition-colors duration-300 group-hover:border-[#FF5A4D]/70 group-hover:text-white"
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.62rem",
                        letterSpacing: "0.18em",
                        color: "#FF5A4D",
                        background: "rgba(226, 56, 41, 0.14)",
                        border: "1px solid rgba(255, 90, 77, 0.35)",
                      }}
                    >
                      {service.number}
                    </span>
                    {meta && (
                      <span
                        style={{
                          fontFamily: "var(--font-space-mono), monospace",
                          fontSize: "0.58rem",
                          letterSpacing: "0.2em",
                          color: "rgba(255,255,255,0.58)",
                        }}
                      >
                        {locale === "fr" ? meta.badgeFr : meta.badgeEn}
                      </span>
                    )}
                  </div>

                  {/* Animated Timeline / Equalizer Visualizer */}
                  <div className="flex items-end gap-[3px] h-4" aria-hidden="true">
                    <span className="service-eq-bar h-2.5" style={{ animationDelay: "0s" }} />
                    <span className="service-eq-bar h-4" style={{ animationDelay: "0.18s" }} />
                    <span className="service-eq-bar h-3" style={{ animationDelay: "0.35s" }} />
                    <span className="service-eq-bar h-3.5" style={{ animationDelay: "0.12s" }} />
                  </div>
                </div>

                {/* Middle: Title + Description */}
                <div className="relative z-10">
                  <h3
                    className="transition-transform duration-300 group-hover:translate-x-1"
                    style={{
                      fontFamily: '"Bebas Neue", sans-serif',
                      fontSize: "clamp(1.7rem, 2.4vw, 2.2rem)",
                      color: "#ffffff",
                      letterSpacing: "0.04em",
                      lineHeight: 1.02,
                      marginBottom: "0.55rem",
                    }}
                  >
                    {service.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: "var(--font-space-grotesk), sans-serif",
                      fontSize: "0.88rem",
                      color: "rgba(255,255,255,0.74)",
                      lineHeight: 1.6,
                    }}
                    className="group-hover:text-white/90 transition-colors duration-300"
                  >
                    {service.desc}
                  </p>
                </div>

                {/* Bottom: Deliverable Spec Pills */}
                {meta && (
                  <div
                    className="relative z-10 flex flex-wrap items-center gap-1.5 pt-3.5"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
                  >
                    {(locale === "fr" ? meta.specsFr : meta.specsEn).map((spec) => (
                      <span
                        key={spec}
                        className="px-2.5 py-1 rounded-md transition-colors duration-300 group-hover:border-[#FF5A4D]/35 group-hover:text-white/90"
                        style={{
                          fontFamily: "var(--font-space-mono), monospace",
                          fontSize: "0.56rem",
                          letterSpacing: "0.14em",
                          color: "rgba(255,255,255,0.62)",
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.09)",
                        }}
                      >
                        {spec.toUpperCase()}
                      </span>
                    ))}
                  </div>
                )}

                {/* Bottom expanding crimson bar */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out z-20"
                  style={{
                    background: "linear-gradient(90deg, #E23829 0%, #FF5A4D 100%)",
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Bottom Studio Showcase CTA Banner */}
        <div
          className="srv-header-reveal mt-10 rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          style={{
            background:
              "linear-gradient(135deg, rgba(226, 56, 41, 0.16) 0%, rgba(10, 2, 2, 0.9) 100%)",
            border: "1px solid rgba(255, 90, 77, 0.32)",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.62rem",
                letterSpacing: "0.24em",
                color: "#FF5A4D",
                marginBottom: "0.35rem",
              }}
            >
              {locale === "fr" ? "PRÊT POUR LE MONTAGE" : "READY FOR POST-PRODUCTION"}
            </div>
            <div
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
                color: "#ffffff",
                lineHeight: 1,
                letterSpacing: "0.03em",
              }}
            >
              {locale === "fr"
                ? "BESOIN D'UN MONTAGE SUR MESURE ?"
                : "NEED A CUSTOM EDIT BUILT FOR RETENTION?"}
            </div>
          </div>

          <Link href="/start-a-project" data-cursor className="btn-primary-glow shrink-0">
            {t.contact.cta} <span>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
