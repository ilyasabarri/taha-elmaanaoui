"use client";
import Link from "next/link";
import CustomCursor from "@/components/CustomCursor";
import DeveloperCredit from "@/components/DeveloperCredit";
import { useLang } from "@/lib/lang-context";

export interface LegalSection {
  number: string;
  titleEn: string;
  titleFr: string;
  bodyEn: readonly string[];
  bodyFr: readonly string[];
}

interface LegalPageLayoutProps {
  activeSlug: "privacy-policy" | "terms-of-service" | "refund-policy";
  labelEn: string;
  labelFr: string;
  titleLine1En: string;
  titleLine2En: string;
  titleLine1Fr: string;
  titleLine2Fr: string;
  introEn: string;
  introFr: string;
  lastUpdated: string;
  sections: readonly LegalSection[];
}

const LEGAL_TABS = [
  { slug: "privacy-policy" as const, en: "PRIVACY POLICY", fr: "CONFIDENTIALITÉ" },
  { slug: "terms-of-service" as const, en: "TERMS OF SERVICE", fr: "CONDITIONS" },
  { slug: "refund-policy" as const, en: "REFUND POLICY", fr: "REMBOURSEMENT" },
];

export default function LegalPageLayout({
  activeSlug,
  labelEn,
  labelFr,
  titleLine1En,
  titleLine2En,
  titleLine1Fr,
  titleLine2Fr,
  introEn,
  introFr,
  lastUpdated,
  sections,
}: LegalPageLayoutProps) {
  const { locale, toggleLocale } = useLang();

  return (
    <div
      className="min-h-screen text-white overflow-x-hidden"
      style={{
        background:
          "linear-gradient(180deg, #040101 0%, #1c0303 28%, #0a0202 72%, #000000 100%)",
      }}
    >
      <CustomCursor />
      <div className="noise-overlay" aria-hidden="true" />

      {/* ── Top Navbar ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 py-3.5"
        style={{
          background: "rgba(5, 2, 2, 0.85)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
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

      {/* ── Hero Header ── */}
      <section className="relative pt-28 md:pt-36 pb-10 px-6 md:px-12 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(226,56,41,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(226,56,41,0.05) 1px, transparent 1px)",
            backgroundSize: "76px 76px",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 50% 25%, rgba(226,56,41,0.22) 0%, transparent 62%)",
          }}
        />

        <div className="max-w-5xl mx-auto relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="section-label">
              {locale === "fr" ? labelFr : labelEn}
            </div>
            <div
              className="glass-pill px-3.5 py-1 rounded-full"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.58rem",
                letterSpacing: "0.2em",
                color: "rgba(255,255,255,0.75)",
              }}
            >
              {locale === "fr" ? "MISE À JOUR" : "UPDATED"} · {lastUpdated}
            </div>
          </div>

          <h1
            style={{
              fontFamily: '"Bebas Neue", sans-serif',
              fontSize: "clamp(3.6rem, 9vw, 7.6rem)",
              lineHeight: 0.88,
              color: "#ffffff",
            }}
          >
            {locale === "fr" ? titleLine1Fr : titleLine1En}{" "}
            <span className="text-gradient-radiant">
              {locale === "fr" ? titleLine2Fr : titleLine2En}
            </span>
          </h1>

          <p
            className="mt-6 max-w-2xl"
            style={{
              fontFamily: "var(--font-space-grotesk), sans-serif",
              fontSize: "clamp(0.95rem, 1.3vw, 1.08rem)",
              color: "rgba(255,255,255,0.8)",
              lineHeight: 1.75,
            }}
          >
            {locale === "fr" ? introFr : introEn}
          </p>

          {/* Policy Switcher Pills */}
          <div className="flex flex-wrap items-center gap-2.5 mt-8">
            {LEGAL_TABS.map((tab) => {
              const isActive = tab.slug === activeSlug;
              return (
                <Link
                  key={tab.slug}
                  href={`/${tab.slug}`}
                  data-cursor
                  className={`pill-btn ${isActive ? "is-active" : "text-white/75 hover:text-white"}`}
                  style={{
                    textDecoration: "none",
                    cursor: "none",
                    background: isActive
                      ? "rgba(226, 56, 41, 0.25)"
                      : "rgba(10, 2, 2, 0.6)",
                  }}
                >
                  {locale === "fr" ? tab.fr : tab.en}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Policy Sections ── */}
      <section className="py-8 md:py-12 px-6 md:px-12 relative z-10">
        <div className="max-w-5xl mx-auto space-y-5">
          {sections.map((sec) => (
            <article
              key={sec.number}
              className="rounded-2xl p-6 md:p-8"
              style={{
                background:
                  "linear-gradient(155deg, rgba(28, 6, 6, 0.88) 0%, rgba(10, 2, 2, 0.94) 100%)",
                border: "1px solid rgba(255,255,255,0.11)",
                borderTop: "2px solid rgba(255, 90, 77, 0.45)",
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <span
                  className="px-2.5 py-0.5 rounded-full"
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    fontSize: "0.62rem",
                    letterSpacing: "0.18em",
                    color: "#FF5A4D",
                    background: "rgba(226, 56, 41, 0.14)",
                    border: "1px solid rgba(255, 90, 77, 0.35)",
                  }}
                >
                  {sec.number}
                </span>
                <h2
                  style={{
                    fontFamily: '"Bebas Neue", sans-serif',
                    fontSize: "clamp(1.6rem, 2.6vw, 2.1rem)",
                    letterSpacing: "0.04em",
                    color: "#ffffff",
                    lineHeight: 1.05,
                  }}
                >
                  {locale === "fr" ? sec.titleFr : sec.titleEn}
                </h2>
              </div>

              <div className="space-y-3">
                {(locale === "fr" ? sec.bodyFr : sec.bodyEn).map((para, idx) => (
                  <p
                    key={idx}
                    style={{
                      fontFamily: "var(--font-space-grotesk), sans-serif",
                      fontSize: "0.94rem",
                      color: "rgba(255,255,255,0.78)",
                      lineHeight: 1.75,
                    }}
                  >
                    {para}
                  </p>
                ))}
              </div>
            </article>
          ))}

          {/* Bottom Contact / CTA Card */}
          <div
            className="rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mt-8"
            style={{
              background:
                "linear-gradient(135deg, rgba(226, 56, 41, 0.16) 0%, rgba(10, 2, 2, 0.92) 100%)",
              border: "1px solid rgba(255, 90, 77, 0.32)",
            }}
          >
            <div>
              <div className="section-label mb-1.5" style={{ fontSize: "0.6rem" }}>
                {locale === "fr" ? "QUESTIONS ?" : "QUESTIONS?"}
              </div>
              <p
                style={{
                  fontFamily: "var(--font-space-grotesk), sans-serif",
                  fontSize: "0.95rem",
                  color: "rgba(255,255,255,0.84)",
                }}
              >
                {locale === "fr"
                  ? "Contactez directement Taha El Maanaoui à bornforarrt7@gmail.com ou démarrez un brief projet."
                  : "Reach out directly at bornforarrt7@gmail.com or start a new project brief."}
              </p>
            </div>
            <Link href="/start-a-project" data-cursor className="btn-primary-glow shrink-0" style={{ cursor: "none" }}>
              {locale === "fr" ? "DÉMARRER UN PROJET" : "START A PROJECT"} <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer
        className="px-6 md:px-12 py-8 mt-10"
        style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
      >
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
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
            {LEGAL_TABS.map((tab) => (
              <Link
                key={tab.slug}
                href={`/${tab.slug}`}
                data-cursor
                className="hover:text-[#FF5A4D] transition-colors"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.58rem",
                  letterSpacing: "0.18em",
                  color:
                    tab.slug === activeSlug
                      ? "#FF5A4D"
                      : "rgba(255,255,255,0.68)",
                  textDecoration: "none",
                  cursor: "none",
                }}
              >
                {locale === "fr" ? tab.fr : tab.en}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
