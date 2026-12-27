"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/lib/lang-context";

gsap.registerPlugin(ScrollTrigger);

const BRACKET_MEDIA = [
  { src: "/images/editor-01.webp", aspect: "aspect-[4/5]", pos: "50% 50%" },
  { src: "/images/editor-02.webp", aspect: "aspect-[4/5]", pos: "50% 50%" },
  { src: "/images/editor-03.webp", aspect: "aspect-[4/5]", pos: "50% 50%" },
  { src: "/images/editor-04.webp", aspect: "aspect-[4/5]", pos: "50% 50%" },
  { src: "/images/editor-05.webp", aspect: "aspect-[4/5]", pos: "50% 50%" },
  { src: "/images/editor-06.webp", aspect: "aspect-square", pos: "50% 50%" },
  { src: "/images/editor-07.webp", aspect: "aspect-square", pos: "50% 50%" },
] as const;

export default function Team() {
  const { t, locale } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      const cards = sectionRef.current!.querySelectorAll(".tc");
      gsap.fromTo(
        cards,
        { y: 48, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 75%" },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight")
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % t.team.members.length));
      if (e.key === "ArrowLeft")
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + t.team.members.length) % t.team.members.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, t.team.members.length]);

  const topRow = t.team.members.slice(0, 4);
  const bottomRow = t.team.members.slice(4);

  const renderCard = (
    member: { name: string; role: string },
    index: number,
    sizes: string
  ) => {
    const media = BRACKET_MEDIA[index % BRACKET_MEDIA.length];
    return (
      <div
        role="button"
        tabIndex={0}
        key={index}
        onClick={() => setActiveIndex(index)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setActiveIndex(index);
          }
        }}
        data-cursor
        className={`tc editor-bracket group block text-left w-full ${media.aspect}`}
        style={{ cursor: "none" }}
      >
        {/* Background photo at exact native aspect ratio so zero edges are cut */}
        <Image
          src={media.src}
          alt={member.name}
          fill
          loading="eager"
          decoding="async"
          sizes={sizes}
          className="editor-bracket-img"
          style={{
            objectFit: "cover",
            objectPosition: media.pos,
          }}
        />

        {/* Compact bottom scrim keeps photo vibrant while keeping bracket info readable */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, rgba(4,1,1,0.94) 0%, rgba(12,2,2,0.58) 28%, rgba(0,0,0,0.06) 56%, rgba(0,0,0,0.32) 100%)",
          }}
        />

        {/* Subtle crimson aura on hover */}
        <div
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background:
              "radial-gradient(circle at 50% 88%, rgba(226, 56, 41, 0.28) 0%, transparent 60%)",
          }}
        />

        {/* Animated diagonal sheen sweep */}
        <div className="editor-bracket-sheen" />

        {/* Viewfinder corner brackets */}
        <span
          className="editor-bracket-corner top-3 left-3 border-t-2 border-l-2 border-[#FF5A4D]"
          aria-hidden="true"
        />
        <span
          className="editor-bracket-corner top-3 right-3 border-t-2 border-r-2 border-[#FF5A4D]"
          aria-hidden="true"
        />
        <span
          className="editor-bracket-corner bottom-3 left-3 border-b-2 border-l-2 border-[#FF5A4D]"
          aria-hidden="true"
        />
        <span
          className="editor-bracket-corner bottom-3 right-3 border-b-2 border-r-2 border-[#FF5A4D]"
          aria-hidden="true"
        />

        {/* Overlay content anchored cleanly inside the exact-aspect frame */}
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-5">
          {/* Top bar: index badge + glowing status dot */}
          <div className="flex items-center justify-between">
            <span
              className="px-2.5 py-0.5 rounded-full transition-colors duration-300 group-hover:border-[#FF5A4D]"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.62rem",
                letterSpacing: "0.2em",
                color: "#ffffff",
                background: "rgba(0, 0, 0, 0.62)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
              }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            <span
              className="w-2 h-2 rounded-full transition-transform duration-300 group-hover:scale-125"
              style={{
                background: "#FF5A4D",
                boxShadow: "0 0 12px rgba(255, 90, 77, 0.9)",
              }}
            />
          </div>

          {/* Bottom info */}
          <div className="transform transition-transform duration-500 ease-out group-hover:-translate-y-1">
            <div
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: "clamp(1.4rem, 2.05vw, 1.9rem)",
                letterSpacing: "0.04em",
                color: "#ffffff",
                lineHeight: 1,
                textShadow: "0 3px 16px rgba(0, 0, 0, 0.95)",
                marginBottom: "0.28rem",
              }}
            >
              {member.name}
            </div>
            <div
              className="flex items-center justify-between gap-2"
              style={{
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontSize: "0.8rem",
                color: "rgba(255,255,255,0.86)",
                lineHeight: 1.35,
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.9)",
              }}
            >
              <span>{member.role}</span>
              <span
                className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-[#FF5A4D] shrink-0"
                style={{ fontFamily: "var(--font-space-mono), monospace", fontSize: "0.75rem" }}
              >
                ↗
              </span>
            </div>
          </div>
        </div>

        {/* Bottom animated accent bar */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[2.5px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out z-20"
          style={{
            background: "linear-gradient(90deg, #E23829 0%, #FF5A4D 100%)",
            boxShadow: "0 0 12px rgba(255, 90, 77, 0.8)",
          }}
        />
      </div>
    );
  };

  return (
    <section
      id="team"
      ref={sectionRef}
      className="relative py-24 md:py-32 px-6 md:px-12 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #000000 0%, #4a0908 22%, #6e100e 52%, #1c0303 100%)",
      }}
    >
      {/* Background dot pattern */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="section-label mb-3">{t.team.label}</div>
            <h2
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: "clamp(3.5rem, 8vw, 6.8rem)",
                color: "white",
                lineHeight: 0.9,
              }}
            >
              {t.team.title}
            </h2>
          </div>
          <p
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.68rem",
              letterSpacing: "0.24em",
              color: "rgba(255,255,255,0.78)",
            }}
          >
            {t.team.subtitle}
          </p>
        </div>

        {/* Row 1: 4 portrait 4:5 cards matching the 4:5 storyboard & concert shots */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {topRow.map((member, i) =>
            renderCard(member, i, "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw")
          )}
        </div>

        {/* Row 2: 4fr / 5fr / 5fr aligns 4:5 + 1:1 + 1:1 to exact equal height with zero cropping */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[4fr_5fr_5fr] gap-5 mt-5 items-stretch">
          {bottomRow.map((member, i) =>
            renderCard(member, i + 4, "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 35vw")
          )}
        </div>
      </div>

      {/* Click-to-Inspect Photo Lightbox */}
      {activeIndex !== null && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-8 bg-black/92 animate-fadeIn"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative flex flex-col md:flex-row items-center gap-6 md:gap-8 max-w-4xl w-full rounded-2xl p-5 md:p-7"
            style={{
              background: "linear-gradient(155deg, #180404 0%, #050101 100%)",
              border: "1px solid rgba(255, 90, 77, 0.35)",
              boxShadow: "0 30px 90px rgba(0, 0, 0, 0.9), 0 0 50px rgba(226, 56, 41, 0.22)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:border-[#FF5A4D] transition-colors z-10"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.2)",
                cursor: "pointer",
              }}
            >
              ✕
            </button>

            <div
              className="relative w-full max-w-[380px] shrink-0 overflow-hidden rounded-xl bg-black"
              style={{
                aspectRatio: activeIndex >= 5 ? "1/1" : "4/5",
                maxHeight: "76vh",
                border: "1px solid rgba(255,90,77,0.35)",
              }}
            >
              <Image
                src={BRACKET_MEDIA[activeIndex].src}
                alt={t.team.members[activeIndex].name}
                fill
                sizes="(max-width: 768px) 90vw, 380px"
                style={{ objectFit: "cover" }}
              />
            </div>

            <div className="flex-1 flex flex-col justify-center">
              <div
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.66rem",
                  letterSpacing: "0.24em",
                  color: "#FF5A4D",
                  marginBottom: "0.6rem",
                }}
              >
                {String(activeIndex + 1).padStart(2, "0")} / {String(t.team.members.length).padStart(2, "0")} · {t.team.label}
              </div>
              <h3
                style={{
                  fontFamily: '"Bebas Neue", sans-serif',
                  fontSize: "clamp(2.2rem, 4.5vw, 3.6rem)",
                  color: "#ffffff",
                  lineHeight: 0.94,
                }}
              >
                {t.team.members[activeIndex].name}
              </h3>
              <p
                style={{
                  fontFamily: "var(--font-space-grotesk), sans-serif",
                  fontSize: "1rem",
                  color: "rgba(255,255,255,0.82)",
                  lineHeight: 1.65,
                  marginTop: "0.85rem",
                }}
              >
                {t.team.members[activeIndex].role}
              </p>

              <div className="flex items-center gap-3 mt-7">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? null : (prev - 1 + t.team.members.length) % t.team.members.length
                    )
                  }
                  className="pill-btn text-white/90 hover:text-white"
                  style={{ cursor: "pointer" }}
                >
                  ← {locale === "fr" ? "PRÉCÉDENT" : "PREV"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % t.team.members.length))
                  }
                  className="pill-btn text-white/90 hover:text-white"
                  style={{ cursor: "pointer" }}
                >
                  {locale === "fr" ? "SUIVANT" : "NEXT"} →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
