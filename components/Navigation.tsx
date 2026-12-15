"use client";
import { useLang } from "@/lib/lang-context";
import { useEffect, useState } from "react";

const SECTIONS = ["hero", "about", "services", "work", "contact"] as const;

export default function Navigation() {
  const { t, toggleLocale, locale } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("hero");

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

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 py-3.5 transition-all duration-500"
        style={{
          background: scrolled ? "rgba(5, 2, 2, 0.82)" : "transparent",
          backdropFilter: scrolled ? "blur(16px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(16px)" : "none",
          borderBottom: scrolled ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid transparent",
        }}
      >
        {/* Left brand wordmark — fades in cleanly once scrolled past hero */}
        <button
          onClick={() => scrollTo("hero")}
          data-cursor
          className="flex items-center gap-2.5 transition-all duration-500"
          style={{
            opacity: scrolled ? 1 : 0,
            transform: scrolled ? "translateY(0)" : "translateY(-6px)",
            pointerEvents: scrolled ? "auto" : "none",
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

        {/* Right nav */}
        <div className="flex items-center gap-2.5 md:gap-3">
          <button
            onClick={() => scrollTo("services")}
            className={`hidden md:inline-flex pill-btn px-4 py-1.5 text-xs ${
              activeSection === "services" ? "is-active" : "text-white/80 hover:text-white"
            }`}
            data-cursor
          >
            {t.nav.services}
          </button>

          <button
            onClick={() => scrollTo("work")}
            className={`pill-btn px-5 py-2.5 text-sm md:px-4 md:py-1.5 md:text-xs ${
              activeSection === "work" ? "is-active" : "text-white/80 hover:text-white"
            }`}
            data-cursor
          >
            {t.nav.work}
          </button>

          <span className="text-white/25 hidden md:block" style={{ fontFamily: "monospace" }}>
            —
          </span>

          <button
            onClick={() => scrollTo("contact")}
            className={`pill-btn px-5 py-2.5 text-sm md:px-4 md:py-1.5 md:text-xs ${
              activeSection === "contact" ? "is-active" : "text-white/80 hover:text-white"
            }`}
            data-cursor
          >
            {t.nav.contact}
          </button>

          {/* EN / FR toggle (Desktop) */}
          <button
            onClick={toggleLocale}
            data-cursor
            className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-mono transition-all duration-300 ml-1 backdrop-blur-md hover:border-[#FF5A4D]"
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
        </div>
      </nav>

      {/* EN / FR toggle (Mobile Fixed) */}
      <button
        onClick={toggleLocale}
        className="md:hidden fixed bottom-6 right-6 z-[90] flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-mono font-bold transition-all duration-300 backdrop-blur-md shadow-2xl"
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
    </>
  );
}
