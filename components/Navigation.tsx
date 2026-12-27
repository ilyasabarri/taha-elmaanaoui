"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useLang } from "@/lib/lang-context";

const SECTIONS = ["hero", "about", "services", "work", "team", "contact"] as const;

export default function Navigation() {
  const { t, toggleLocale, locale } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);

  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const menuItems = [
    {
      num: "01",
      id: "hero",
      label: locale === "fr" ? "ACCUEIL" : "HOME",
      sub: locale === "fr" ? "Expérience 3D & Showreel" : "3D Hero & Studio Entry",
    },
    {
      num: "02",
      id: "about",
      label: t.nav.about,
      sub: locale === "fr" ? "500+ Projets · 60+ Clients" : "500+ Projects · 60+ Global Clients",
    },
    {
      num: "03",
      id: "services",
      label: t.nav.services,
      sub: locale === "fr" ? "13 Disciplines de Post-Production" : "13 Post-Production Disciplines",
    },
    {
      num: "04",
      id: "work",
      label: t.nav.work,
      sub: locale === "fr" ? "Reels & Films Sélectionnés" : "Selected 9:16 Reels & Commercials",
    },
    {
      num: "05",
      id: "team",
      label: locale === "fr" ? "LE MONTEUR" : "THE EDITOR",
      sub: locale === "fr" ? "Coulisses & Savoir-Faire" : "Behind The Scenes & Craft",
    },
    {
      num: "06",
      id: "contact",
      label: t.nav.contact,
      sub: locale === "fr" ? "Discutons de Votre Projet" : "Start a Conversation",
    },
  ] as const;

  useEffect(() => {
    let rafPending = false;
    const updateScrolled = () => {
      rafPending = false;
      const next = window.scrollY > 50;
      setScrolled((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateScrolled);
      }
    };

    updateScrolled();
    window.addEventListener("scroll", onScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveSection(entry.target.id);
            }
          }
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, []);

  // GSAP curtain open / close timeline + body scroll lock + Escape key
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    tlRef.current?.kill();

    if (menuOpen) {
      document.body.style.overflow = "hidden";
      const links = overlay.querySelectorAll(".menu-link-reveal");
      const panels = overlay.querySelectorAll(".menu-panel-reveal");

      const tl = gsap.timeline();
      tl.set(overlay, { pointerEvents: "auto", visibility: "visible" })
        .fromTo(
          backdropRef.current,
          { clipPath: "inset(0 0 100% 0)" },
          { clipPath: "inset(0 0 0% 0)", duration: 0.62, ease: "power4.inOut" }
        )
        .fromTo(
          links,
          { y: 42, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.045,
            ease: "power3.out",
          },
          "-=0.28"
        )
        .fromTo(
          panels,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: "power3.out",
          },
          "-=0.4"
        );
      tlRef.current = tl;
    } else {
      document.body.style.overflow = "";
      const links = overlay.querySelectorAll(".menu-link-reveal");
      const panels = overlay.querySelectorAll(".menu-panel-reveal");

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(overlay, { pointerEvents: "none", visibility: "hidden" });
        },
      });
      tl.to([links, panels], {
        y: -18,
        opacity: 0,
        duration: 0.25,
        stagger: 0.02,
        ease: "power2.in",
      }).to(
        backdropRef.current,
        { clipPath: "inset(0 0 100% 0)", duration: 0.48, ease: "power4.inOut" },
        "-=0.12"
      );
      tlRef.current = tl;
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const scrollTo = (id: string) => {
    if (menuOpen) {
      setMenuOpen(false);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 320);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const activePreview = menuItems[hoveredIdx] ?? menuItems[0];

  return (
    <>
      {/* ══════════════ TOP GLASS HEADER ══════════════ */}
      <nav
        className="fixed top-0 left-0 right-0 z-[95] flex items-center justify-between px-6 md:px-10 py-3.5 transition-all duration-500"
        style={{
          background:
            scrolled && !menuOpen ? "rgba(5, 2, 2, 0.82)" : "transparent",
          backdropFilter: scrolled && !menuOpen ? "blur(14px)" : "none",
          WebkitBackdropFilter: scrolled && !menuOpen ? "blur(14px)" : "none",
          borderBottom:
            scrolled && !menuOpen
              ? "1px solid rgba(255, 255, 255, 0.08)"
              : "1px solid transparent",
        }}
      >
        {/* Left brand wordmark — visible when scrolled or menu open */}
        <button
          type="button"
          onClick={() => scrollTo("hero")}
          data-cursor
          className="flex items-center gap-2.5 transition-all duration-500"
          style={{
            opacity: scrolled || menuOpen ? 1 : 0,
            transform: scrolled || menuOpen ? "translateY(0)" : "translateY(-6px)",
            pointerEvents: scrolled || menuOpen ? "auto" : "none",
            background: "transparent",
            border: "none",
            cursor: "none",
          }}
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
        </button>

        {/* Right controls: EN/FR + Animated Hamburger Pill */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleLocale}
            data-cursor
            className="hidden sm:flex items-center gap-1 px-3 py-2 rounded-full text-xs font-mono transition-all duration-300 glass-pill hover:border-[#FF5A4D]"
            style={{
              border: "1px solid rgba(255,90,77,0.42)",
              color: "#FF5A4D",
              letterSpacing: "0.15em",
              cursor: "none",
            }}
          >
            <span className={locale === "en" ? "opacity-100 font-bold" : "opacity-45"}>EN</span>
            <span className="opacity-35">/</span>
            <span className={locale === "fr" ? "opacity-100 font-bold" : "opacity-45"}>FR</span>
          </button>

          {/* Animated Hamburger Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            data-cursor
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="group glass-pill flex items-center gap-3 px-4 py-2 rounded-full transition-all duration-300 hover:border-[#FF5A4D]"
            style={{
              border: menuOpen
                ? "1px solid rgba(255, 90, 77, 0.75)"
                : "1px solid rgba(255, 255, 255, 0.2)",
              background: menuOpen
                ? "rgba(226, 56, 41, 0.2)"
                : "rgba(8, 3, 3, 0.72)",
              boxShadow: menuOpen
                ? "0 0 24px rgba(226, 56, 41, 0.4)"
                : "0 8px 24px rgba(0, 0, 0, 0.45)",
              cursor: "none",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.64rem",
                letterSpacing: "0.22em",
                color: menuOpen ? "#FF5A4D" : "#ffffff",
                fontWeight: 700,
              }}
            >
              {menuOpen
                ? locale === "fr"
                  ? "FERMER"
                  : "CLOSE"
                : locale === "fr"
                ? "MENU"
                : "MENU"}
            </span>

            {/* Morphing 2-line to X icon */}
            <span className="relative w-5 h-3.5 flex flex-col justify-between items-end">
              <span
                className="block h-[2px] rounded-full transition-all duration-300 ease-out origin-center"
                style={{
                  width: menuOpen ? "20px" : "20px",
                  background: menuOpen ? "#FF5A4D" : "#ffffff",
                  transform: menuOpen
                    ? "translateY(6px) rotate(45deg)"
                    : "translateY(0) rotate(0)",
                }}
              />
              <span
                className="block h-[2px] rounded-full transition-all duration-300 ease-out origin-center group-hover:w-5"
                style={{
                  width: menuOpen ? "20px" : "13px",
                  background: "#FF5A4D",
                  transform: menuOpen
                    ? "translateY(-6px) rotate(-45deg)"
                    : "translateY(0) rotate(0)",
                }}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* ══════════════ FULLSCREEN ANIMATED STUDIO DRAWER ══════════════ */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-[90]"
        style={{ pointerEvents: "none", visibility: "hidden" }}
      >
        <div
          ref={backdropRef}
          className="relative w-full h-full overflow-y-auto flex flex-col justify-between px-6 md:px-14 pt-24 pb-10"
          style={{
            clipPath: "inset(0 0 100% 0)",
            background:
              "radial-gradient(circle at 75% 35%, rgba(226, 56, 41, 0.24) 0%, #160303 45%, #040101 100%)",
          }}
        >
          {/* Blueprint Grid + Huge Watermark Number */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(226,56,41,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(226,56,41,0.05) 1px, transparent 1px)",
              backgroundSize: "76px 76px",
            }}
          />
          <div
            className="hidden lg:block absolute right-12 bottom-10 pointer-events-none select-none transition-all duration-500"
            style={{
              fontFamily: '"Bebas Neue", sans-serif',
              fontSize: "20rem",
              lineHeight: 0.8,
              color: "rgba(255, 90, 77, 0.055)",
            }}
          >
            {activePreview.num}
          </div>

          {/* Main Grid: Menu Links (Left) + Studio Card (Right) */}
          <div className="max-w-7xl w-full mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 my-auto items-center">
            {/* Left 7 Columns: Giant Staggered Navigation Links */}
            <div className="lg:col-span-7 flex flex-col gap-1.5 sm:gap-2">
              <div
                className="menu-panel-reveal section-label mb-3"
                style={{ fontSize: "0.62rem" }}
              >
                {locale === "fr" ? "NAVIGATION DU STUDIO" : "STUDIO NAVIGATION"}
              </div>

              {menuItems.map((item, idx) => {
                const isActive = activeSection === item.id;
                const isHovered = hoveredIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onClick={() => scrollTo(item.id)}
                    data-cursor
                    className="menu-link-reveal group relative flex items-baseline justify-between gap-4 py-2.5 sm:py-3 text-left transition-transform duration-300"
                    style={{
                      borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                      background: "transparent",
                      cursor: "none",
                      transform: isHovered ? "translateX(10px)" : "translateX(0)",
                    }}
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span
                        style={{
                          fontFamily: "var(--font-space-mono), monospace",
                          fontSize: "0.7rem",
                          letterSpacing: "0.18em",
                          color: isActive || isHovered ? "#FF5A4D" : "rgba(255,255,255,0.42)",
                          transition: "color 0.25s ease",
                        }}
                      >
                        {item.num}
                      </span>
                      <span
                        style={{
                          fontFamily: '"Bebas Neue", sans-serif',
                          fontSize: "clamp(2.4rem, 5.2vw, 4.4rem)",
                          lineHeight: 0.92,
                          letterSpacing: "0.03em",
                          color: isActive || isHovered ? "#ffffff" : "rgba(255,255,255,0.78)",
                          textShadow:
                            isActive || isHovered
                              ? "0 0 28px rgba(226, 56, 41, 0.45)"
                              : "none",
                          transition: "color 0.25s ease, text-shadow 0.25s ease",
                        }}
                      >
                        {item.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {isActive && (
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            background: "#FF5A4D",
                            boxShadow: "0 0 10px #FF5A4D",
                          }}
                        />
                      )}
                      <span
                        className="transition-all duration-300"
                        style={{
                          fontFamily: "var(--font-space-mono), monospace",
                          fontSize: "1rem",
                          color: isHovered ? "#FF5A4D" : "rgba(255,255,255,0.3)",
                          transform: isHovered ? "translateX(4px)" : "translateX(0)",
                        }}
                      >
                        →
                      </span>
                    </div>

                    {/* Expanding crimson bottom underline */}
                    <span
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] origin-left transition-transform duration-300 ease-out"
                      style={{
                        background: "linear-gradient(90deg, #E23829 0%, #FF5A4D 100%)",
                        transform: isHovered ? "scaleX(1)" : "scaleX(0)",
                      }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right 5 Columns: Interactive Studio Card & CTAs */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div
                className="menu-panel-reveal rounded-2xl p-6 md:p-7"
                style={{
                  background:
                    "linear-gradient(155deg, rgba(226, 56, 41, 0.16) 0%, rgba(14, 3, 3, 0.94) 55%, #070101 100%)",
                  border: "1px solid rgba(255, 90, 77, 0.35)",
                  boxShadow: "0 24px 60px rgba(0, 0, 0, 0.65)",
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="inline-flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full animate-pulse"
                      style={{ background: "#FF5A4D", boxShadow: "0 0 8px #FF5A4D" }}
                    />
                    <span
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.58rem",
                        letterSpacing: "0.22em",
                        color: "#FF5A4D",
                      }}
                    >
                      {activePreview.num} · {activePreview.label}
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.55rem",
                      letterSpacing: "0.18em",
                      color: "rgba(255,255,255,0.48)",
                    }}
                  >
                    {locale === "fr" ? "SUR COMMANDE" : "ON COMMAND"}
                  </span>
                </div>

                <p
                  className="mb-6"
                  style={{
                    fontFamily: "var(--font-space-grotesk), sans-serif",
                    fontSize: "1.05rem",
                    color: "rgba(255,255,255,0.88)",
                    lineHeight: 1.55,
                  }}
                >
                  {activePreview.sub}
                </p>

                <Link
                  href="/start-a-project"
                  onClick={() => setMenuOpen(false)}
                  data-cursor
                  className="btn-primary-glow w-full justify-center"
                  style={{ cursor: "none" }}
                >
                  {t.contact.cta} <span>→</span>
                </Link>
              </div>

              {/* Direct Contact + Socials Card */}
              <div
                className="menu-panel-reveal rounded-2xl p-5 flex flex-col gap-4"
                style={{
                  background: "rgba(10, 2, 2, 0.8)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.55rem",
                      letterSpacing: "0.22em",
                      color: "rgba(255,255,255,0.48)",
                      marginBottom: "0.25rem",
                    }}
                  >
                    EMAIL
                  </div>
                  <a
                    href={`mailto:${t.contact.email}`}
                    data-cursor
                    className="hover:text-[#FF5A4D] transition-colors"
                    style={{
                      fontFamily: "var(--font-space-grotesk), sans-serif",
                      fontSize: "0.95rem",
                      color: "#ffffff",
                      textDecoration: "none",
                    }}
                  >
                    {t.contact.email}
                  </a>
                </div>

                <div
                  className="flex flex-wrap items-center justify-between gap-4 pt-3"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
                >
                  <div className="flex items-center gap-4">
                    <a
                      href="https://www.instagram.com/taha_elmaanaoui/"
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor
                      className="hover:text-[#FF5A4D] transition-colors"
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.6rem",
                        letterSpacing: "0.2em",
                        color: "rgba(255,255,255,0.78)",
                        textDecoration: "none",
                      }}
                    >
                      INSTAGRAM ↗
                    </a>
                    <a
                      href="https://www.linkedin.com/in/taha-elmaanaoui-21b365304/"
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor
                      className="hover:text-[#FF5A4D] transition-colors"
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.6rem",
                        letterSpacing: "0.2em",
                        color: "rgba(255,255,255,0.78)",
                        textDecoration: "none",
                      }}
                    >
                      LINKEDIN ↗
                    </a>
                  </div>

                  {/* Mobile Language Toggle inside Menu */}
                  <button
                    type="button"
                    onClick={toggleLocale}
                    className="sm:hidden px-3 py-1 rounded-full text-xs font-mono"
                    style={{
                      border: "1px solid rgba(255,90,77,0.45)",
                      color: "#FF5A4D",
                      background: "rgba(226,56,41,0.12)",
                    }}
                  >
                    {locale === "en" ? "FRANÇAIS" : "ENGLISH"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Drawer Footer */}
          <div
            className="menu-panel-reveal max-w-7xl w-full mx-auto relative z-10 flex flex-wrap items-center justify-between gap-4 pt-6 mt-6"
            style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
          >
            <span
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.56rem",
                letterSpacing: "0.2em",
                color: "rgba(255,255,255,0.48)",
              }}
            >
              © 2026 TAHA EL MAANAOUI
            </span>
            <div className="flex flex-wrap items-center gap-5">
              <Link
                href="/privacy-policy"
                onClick={() => setMenuOpen(false)}
                className="hover:text-[#FF5A4D] transition-colors"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.56rem",
                  letterSpacing: "0.18em",
                  color: "rgba(255,255,255,0.62)",
                  textDecoration: "none",
                }}
              >
                {locale === "fr" ? "CONFIDENTIALITÉ" : "PRIVACY"}
              </Link>
              <Link
                href="/terms-of-service"
                onClick={() => setMenuOpen(false)}
                className="hover:text-[#FF5A4D] transition-colors"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.56rem",
                  letterSpacing: "0.18em",
                  color: "rgba(255,255,255,0.62)",
                  textDecoration: "none",
                }}
              >
                {locale === "fr" ? "CONDITIONS" : "TERMS"}
              </Link>
              <Link
                href="/refund-policy"
                onClick={() => setMenuOpen(false)}
                className="hover:text-[#FF5A4D] transition-colors"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.56rem",
                  letterSpacing: "0.18em",
                  color: "rgba(255,255,255,0.62)",
                  textDecoration: "none",
                }}
              >
                {locale === "fr" ? "REMBOURSEMENT" : "REFUNDS"}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* EN / FR toggle (Mobile Fixed when menu closed) */}
      {!menuOpen && (
        <button
          type="button"
          onClick={toggleLocale}
          className="sm:hidden fixed bottom-6 right-6 z-[85] flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-bold transition-all duration-300 backdrop-blur-md shadow-2xl"
          style={{
            border: "1.5px solid rgba(255,90,77,0.65)",
            color: "#FF5A4D",
            letterSpacing: "0.15em",
            background: "rgba(18, 4, 4, 0.85)",
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.6), 0 0 18px rgba(226, 56, 41, 0.25)",
          }}
        >
          <span className={locale === "en" ? "opacity-100" : "opacity-40"}>EN</span>
          <span className="opacity-40">/</span>
          <span className={locale === "fr" ? "opacity-100" : "opacity-40"}>FR</span>
        </button>
      )}
    </>
  );
}
