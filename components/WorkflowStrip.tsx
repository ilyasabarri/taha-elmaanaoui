"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/lib/lang-context";

gsap.registerPlugin(ScrollTrigger);

const WORKFLOW_COPY = {
  en: {
    label: "PRODUCTION PIPELINE",
    heading: "HOW EVERY EDIT COMES TOGETHER",
    steps: [
      {
        num: "01",
        title: "BRIEF & FOOTAGE",
        desc: "Share your raw clips, brand assets, references, and target 9:16 platform goals.",
      },
      {
        num: "02",
        title: "STORY & RHYTHM CUT",
        desc: "Frame-accurate pacing engineered around opening hooks, narrative flow, and retention.",
      },
      {
        num: "03",
        title: "MOTION, VFX & SOUND",
        desc: "Custom After Effects compositing, 3D typography, color grading, and layered audio design.",
      },
      {
        num: "04",
        title: "REVISIONS & 4K MASTER",
        desc: "Polished delivery ready to publish, backed by structured review rounds until lock.",
      },
    ],
    specs: [
      "TYPICAL TURNAROUND: 48–72H SHORT-FORM",
      "2 REVISION ROUNDS INCLUDED",
      "ONE-OFF & MONTHLY RETAINERS",
    ],
  },
  fr: {
    label: "ÉTAPES DE PRODUCTION",
    heading: "COMMENT CHAQUE VIDÉO PREND VIE",
    steps: [
      {
        num: "01",
        title: "BRIEF & VIDÉOS",
        desc: "Envoyez vos séquences vidéo, votre identité visuelle, vos exemples et le format 9:16 souhaité.",
      },
      {
        num: "02",
        title: "HISTOIRE & RYTHME",
        desc: "Un montage fluide et dynamique conçu pour capter l'attention dès les premières secondes.",
      },
      {
        num: "03",
        title: "MOTION, EFFETS & SON",
        desc: "Animations graphiques, textes 3D, retouche des couleurs et habillage sonore sur mesure.",
      },
      {
        num: "04",
        title: "RÉVISIONS & EXPORT 4K",
        desc: "Votre vidéo finale en haute qualité prête à publier, avec retouches incluses jusqu'à validation.",
      },
    ],
    specs: [
      "DÉLAI MOYEN : 48–72H (FORMAT COURT)",
      "2 SÉRIES DE RETOUCHES INCLUSES",
      "À LA CARTE OU MENSUEL",
    ],
  },
} as const;

export default function WorkflowStrip() {
  const { locale } = useLang();
  const sectionRef = useRef<HTMLDivElement>(null);
  const copy = WORKFLOW_COPY[locale];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".wf-card",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Spotlight cursor tracking via CSS vars matching Services cards
  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-20 px-6 md:px-16 lg:px-24"
      style={{
        background:
          "linear-gradient(180deg, #060101 0%, #120202 50%, #050101 100%)",
        borderTop: "1px solid rgba(255, 255, 255, 0.07)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.07)",
      }}
    >
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="section-label mb-3">{copy.label}</div>
            <h3
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: "clamp(2rem, 4.2vw, 3.3rem)",
                lineHeight: 0.96,
                letterSpacing: "0.02em",
                color: "white",
              }}
            >
              {copy.heading}
            </h3>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.6rem",
              letterSpacing: "0.18em",
              color: "rgba(255, 255, 255, 0.72)",
            }}
          >
            {copy.specs.map((spec) => (
              <span
                key={spec}
                className="px-3 py-1.5 rounded-full"
                style={{
                  background: "rgba(226, 56, 41, 0.08)",
                  border: "1px solid rgba(255, 90, 77, 0.25)",
                }}
              >
                {spec}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {copy.steps.map((step) => (
            <div
              key={step.num}
              onMouseMove={handleCardMove}
              data-cursor
              className="wf-card service-item group p-6 flex flex-col justify-between gap-4"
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

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-5">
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
                    {step.num}
                  </span>

                  {/* Animated Timeline / Equalizer Visualizer */}
                  <div className="flex items-end gap-[3px] h-4" aria-hidden="true">
                    <span className="service-eq-bar h-2.5" style={{ animationDelay: "0s" }} />
                    <span className="service-eq-bar h-4" style={{ animationDelay: "0.18s" }} />
                    <span className="service-eq-bar h-3" style={{ animationDelay: "0.35s" }} />
                    <span className="service-eq-bar h-3.5" style={{ animationDelay: "0.12s" }} />
                  </div>
                </div>

                <h4
                  className="mb-2 transition-transform duration-300 group-hover:translate-x-1"
                  style={{
                    fontFamily: '"Bebas Neue", sans-serif',
                    fontSize: "1.6rem",
                    letterSpacing: "0.04em",
                    color: "white",
                    lineHeight: 1.04,
                  }}
                >
                  {step.title}
                </h4>
                <p
                  className="group-hover:text-white/90 transition-colors duration-300"
                  style={{
                    fontFamily: "var(--font-space-grotesk), sans-serif",
                    fontSize: "0.86rem",
                    lineHeight: 1.6,
                    color: "rgba(255, 255, 255, 0.74)",
                  }}
                >
                  {step.desc}
                </p>
              </div>

              {/* Bottom expanding crimson bar */}
              <div
                className="absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out z-20"
                style={{
                  background: "linear-gradient(90deg, #E23829 0%, #FF5A4D 100%)",
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
