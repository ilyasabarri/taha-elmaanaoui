"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/lib/lang-context";

gsap.registerPlugin(ScrollTrigger);

interface PortfolioProject {
  number: string;
  title: string;
  client: string;
  category: string;
  description: string;
  year: string;
  duration: string;
  tags: readonly string[];
  src: string;
  poster: string;
}

interface PortfolioCategory {
  id: string;
  label: string;
  headline: string;
  summary: string;
  deliverables: readonly string[];
  projects: readonly PortfolioProject[];
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function Portfolio() {
  const { t, locale } = useLang();
  const [activeCatIdx, setActiveCatIdx] = useState(0);
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isInViewRef = useRef(false);

  const categories = t.portfolio.categories as readonly PortfolioCategory[];
  const activeCategory = categories[activeCatIdx] ?? categories[0];
  const projects = activeCategory.projects;
  const total = projects.length;
  const project = projects[current] ?? projects[0];

  const switchCategory = useCallback(
    (catIdx: number) => {
      if (isAnimating || catIdx === activeCatIdx) return;
      setIsAnimating(true);
      setIsPaused(false);
      setVideoReady(false);
      setProgress(0);
      setCurrentTime(0);

      gsap.to([stageRef.current, infoRef.current], {
        opacity: 0,
        y: 12,
        duration: 0.24,
        ease: "power2.in",
        onComplete: () => {
          setActiveCatIdx(catIdx);
          setCurrent(0);
          gsap.fromTo(
            [stageRef.current, infoRef.current],
            { opacity: 0, y: -12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              ease: "power3.out",
              onComplete: () => setIsAnimating(false),
            }
          );
        },
      });
    },
    [activeCatIdx, isAnimating]
  );

  const goTo = useCallback(
    (index: number) => {
      if (isAnimating) return;
      const next = ((index % total) + total) % total;
      if (next === current) return;
      setIsAnimating(true);
      setIsPaused(false);
      setVideoReady(false);
      setProgress(0);
      setCurrentTime(0);

      gsap.to([stageRef.current, infoRef.current], {
        opacity: 0,
        y: 10,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          setCurrent(next);
          gsap.fromTo(
            [stageRef.current, infoRef.current],
            { opacity: 0, y: -10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              ease: "power3.out",
              onComplete: () => setIsAnimating(false),
            }
          );
        },
      });
    },
    [current, isAnimating, total]
  );

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (modalOpen && e.key === "Escape") {
        setModalOpen(false);
        return;
      }
      if (e.key === "ArrowRight") goTo(current + 1);
      if (e.key === "ArrowLeft") goTo(current - 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [current, goTo, modalOpen]);

  // Warm up video preload only when visitor scrolls within 550px of #work
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const preloaderObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          preloaderObserver.disconnect();
        }
      },
      { rootMargin: "550px 0px" }
    );
    preloaderObserver.observe(el);
    return () => preloaderObserver.disconnect();
  }, []);

  // Pause stage video when section is offscreen or modal is open
  useEffect(() => {
    const el = sectionRef.current;
    const video = videoRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInViewRef.current = entry.isIntersecting;
        const vid = videoRef.current;
        if (!vid) return;
        if (entry.isIntersecting && !isPaused && !modalOpen) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);

    if (video) {
      if (modalOpen || isPaused) {
        video.pause();
      } else if (isInViewRef.current) {
        video.play().catch(() => {});
      }
    }

    return () => observer.disconnect();
  }, [activeCatIdx, current, isPaused, modalOpen]);

  // GSAP reveal on scroll
  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".port-reveal"),
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 80%" },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPaused(false);
    } else {
      vid.pause();
      setIsPaused(true);
    }
  };

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  const handleTimelineSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    vid.currentTime = ratio * vid.duration;
    setProgress(ratio * 100);
    setCurrentTime(vid.currentTime);
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative overflow-hidden py-20 md:py-28 px-6 md:px-12"
      style={{ background: "#030101" }}
    >
      {/* ── Ambient Cinema Backdrop ── */}
      <div
        className="absolute inset-0 pointer-events-none select-none transition-opacity duration-700"
        style={{ opacity: 0.16 }}
      >
        <Image
          src={project.poster}
          alt=""
          fill
          loading={isNearViewport ? "eager" : "lazy"}
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: "center", transform: "scale(1.08)" }}
        />
      </div>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 72% 48%, rgba(226, 56, 41, 0.22) 0%, rgba(18, 3, 3, 0.88) 46%, #020000 100%)",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(226,56,41,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(226,56,41,0.045) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* ── Top Bar: Label + Prev/Next Controls ── */}
        <div className="port-reveal flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="section-label glass-pill px-4 py-2 rounded-full" style={{ color: "#FF5A4D" }}>
              {t.portfolio.label}
            </div>
            <span
              className="hidden sm:inline-block"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.62rem",
                letterSpacing: "0.24em",
                color: "rgba(255,255,255,0.5)",
              }}
            >
              {locale === "fr"
                ? "SÉLECTION · 20 SUR 500+ PROJETS"
                : "CURATED SELECTION · 20 OF 500+ PROJECTS"}
            </span>
          </div>

          <div className="glass-pill flex items-center gap-2.5 px-2.5 py-1.5 rounded-full">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              data-cursor
              disabled={isAnimating}
              className="flex items-center justify-center hover:border-[#FF5A4D] hover:bg-[#E23829]/25 transition-all"
              style={{
                width: "36px",
                height: "36px",
                border: "1px solid rgba(255,255,255,0.22)",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.06)",
                color: "white",
                fontSize: "0.95rem",
                cursor: "none",
              }}
              aria-label="Previous project"
            >
              ←
            </button>
            <span
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.7rem",
                letterSpacing: "0.2em",
                color: "rgba(255,255,255,0.9)",
                padding: "0 0.35rem",
              }}
            >
              {String(current + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              data-cursor
              disabled={isAnimating}
              className="flex items-center justify-center hover:border-[#FF5A4D] hover:bg-[#E23829]/25 transition-all"
              style={{
                width: "36px",
                height: "36px",
                border: "1px solid rgba(255,255,255,0.22)",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.06)",
                color: "white",
                fontSize: "0.95rem",
                cursor: "none",
              }}
              aria-label="Next project"
            >
              →
            </button>
          </div>
        </div>

        {/* ── 4-Category Switcher Bar ── */}
        <div className="port-reveal flex flex-wrap items-center gap-2.5 mb-8">
          {categories.map((cat, idx) => {
            const isActive = idx === activeCatIdx;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => switchCategory(idx)}
                data-cursor
                className={`pill-btn ${isActive ? "is-active" : "text-white/75 hover:text-white"}`}
                style={{
                  cursor: "none",
                  padding: "0.65rem 1.3rem",
                  background: isActive
                    ? "linear-gradient(135deg, rgba(226, 56, 41, 0.38) 0%, rgba(255, 90, 77, 0.2) 100%)"
                    : "rgba(10, 2, 2, 0.65)",
                  boxShadow: isActive ? "0 0 24px rgba(226, 56, 41, 0.38)" : "none",
                }}
              >
                <span>{cat.label}</span>
                <span
                  style={{
                    fontSize: "0.58rem",
                    color: isActive ? "#FF5A4D" : "rgba(255,255,255,0.45)",
                  }}
                >
                  {String(cat.projects.length).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Main Cinema Split Stage ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Category Info + Active Project Info + 3-Reel Deck */}
          <div className="lg:col-span-7 flex flex-col justify-between order-2 lg:order-1">
            <div ref={infoRef}>
              {/* Category Specialization Card */}
              <div
                className="rounded-2xl p-4 sm:p-5 mb-7"
                style={{
                  background:
                    "linear-gradient(145deg, rgba(226, 56, 41, 0.14) 0%, rgba(12, 3, 3, 0.85) 100%)",
                  border: "1px solid rgba(255, 90, 77, 0.3)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.62rem",
                      letterSpacing: "0.22em",
                      color: "#FF5A4D",
                      fontWeight: 700,
                    }}
                  >
                    {activeCategory.label} · {activeCategory.headline}
                  </span>
                </div>
                <p
                  style={{
                    fontFamily: "var(--font-space-grotesk), sans-serif",
                    fontSize: "0.9rem",
                    color: "rgba(255,255,255,0.8)",
                    lineHeight: 1.55,
                  }}
                >
                  {activeCategory.summary}
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {activeCategory.deliverables.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-0.5 rounded-full"
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.54rem",
                        letterSpacing: "0.14em",
                        color: "rgba(255,255,255,0.82)",
                        background: "rgba(0,0,0,0.4)",
                        border: "1px solid rgba(255,255,255,0.14)",
                      }}
                    >
                      {item.toUpperCase()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Active Project Client & Metadata */}
              <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
                <span
                  className="px-3 py-1 rounded-full"
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    fontSize: "0.62rem",
                    letterSpacing: "0.18em",
                    color: "#ffffff",
                    background: "rgba(226, 56, 41, 0.24)",
                    border: "1px solid rgba(255, 90, 77, 0.55)",
                  }}
                >
                  {project.client}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    fontSize: "0.64rem",
                    letterSpacing: "0.2em",
                    color: "#FF5A4D",
                  }}
                >
                  {project.category} · {project.year}
                </span>
              </div>

              {/* Big Display Title */}
              <h2
                style={{
                  fontFamily: '"Bebas Neue", sans-serif',
                  fontSize: "clamp(2.8rem, 5.8vw, 5.4rem)",
                  color: "#ffffff",
                  lineHeight: 0.9,
                  letterSpacing: "0.02em",
                  textShadow: "0 10px 30px rgba(0, 0, 0, 0.7)",
                }}
              >
                {project.title}
              </h2>

              {/* Project Description */}
              <p
                style={{
                  fontFamily: "var(--font-space-grotesk), sans-serif",
                  fontSize: "clamp(0.94rem, 1.2vw, 1.05rem)",
                  color: "rgba(255,255,255,0.82)",
                  marginTop: "0.85rem",
                  maxWidth: "560px",
                  lineHeight: 1.65,
                }}
              >
                {project.description}
              </p>

              {/* Craft Tags */}
              <div className="flex flex-wrap items-center gap-2 mt-4">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-md"
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.58rem",
                      letterSpacing: "0.18em",
                      color: "rgba(255,255,255,0.78)",
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.12)",
                    }}
                  >
                    {tag.toUpperCase()}
                  </span>
                ))}
              </div>

              {/* Primary Actions */}
              <div className="flex flex-wrap items-center gap-3.5 mt-6">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  data-cursor
                  className="btn-primary-glow"
                  style={{ cursor: "none" }}
                >
                  <span>▶</span>
                  {t.portfolio.viewProject}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  data-cursor
                  className="pill-btn glass-pill text-white/90 hover:text-white"
                  style={{ padding: "0.82rem 1.35rem", cursor: "none" }}
                >
                  <span>{isMuted ? "🔇" : "🔊"}</span>
                  <span>
                    {isMuted
                      ? locale === "fr"
                        ? "ACTIVER LE SON"
                        : "ENABLE SOUND"
                      : locale === "fr"
                      ? "SON ACTIVÉ"
                      : "SOUND ON"}
                  </span>
                </button>
              </div>
            </div>

            {/* ── 3-Reel Selector Deck for Active Category ── */}
            <div className="port-reveal mt-8 pt-6" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
              <div
                className="mb-3 flex items-center justify-between"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.58rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.52)",
                }}
              >
                <span>
                  {activeCategory.label} ·{" "}
                  {locale === "fr" ? "SÉLECTIONNER UN REEL" : "SELECT REEL"}
                </span>
                <span>{project.duration || formatTime(duration)}</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 max-w-2xl">
                {projects.map((proj, i) => {
                  const isActive = i === current;
                  return (
                    <button
                      key={proj.src}
                      type="button"
                      onClick={() => goTo(i)}
                      data-cursor
                      className={`portfolio-thumb group text-left ${isActive ? "is-active" : ""}`}
                      style={{
                        aspectRatio: "3/4",
                        cursor: "none",
                        background: "#0d0404",
                      }}
                    >
                      <Image
                        src={proj.poster}
                        alt={proj.title}
                        fill
                        loading={isNearViewport ? "eager" : "lazy"}
                        decoding="async"
                        sizes="(max-width: 640px) 30vw, 140px"
                        className="transition-transform duration-500 group-hover:scale-105"
                        style={{
                          objectFit: "cover",
                          filter: isActive ? "none" : "grayscale(55%) brightness(0.58)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          background: isActive
                            ? "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(226,56,41,0.18) 55%, rgba(0,0,0,0.12) 100%)"
                            : "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.3) 60%, rgba(0,0,0,0.15) 100%)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          top: "0.5rem",
                          left: "0.55rem",
                          fontFamily: "var(--font-space-mono), monospace",
                          fontSize: "0.56rem",
                          letterSpacing: "0.14em",
                          color: isActive ? "#FF5A4D" : "rgba(255,255,255,0.68)",
                          fontWeight: 700,
                        }}
                      >
                        {proj.number}
                      </div>
                      {isActive && (
                        <div
                          className="w-1.5 h-1.5 rounded-full animate-pulse"
                          style={{
                            position: "absolute",
                            top: "0.6rem",
                            right: "0.55rem",
                            background: "#FF5A4D",
                            boxShadow: "0 0 8px #FF5A4D",
                          }}
                        />
                      )}
                      <div
                        style={{
                          position: "absolute",
                          bottom: "0.5rem",
                          left: "0.55rem",
                          right: "0.55rem",
                          fontFamily: "var(--font-space-mono), monospace",
                          fontSize: "0.54rem",
                          fontWeight: isActive ? 700 : 500,
                          letterSpacing: "0.08em",
                          color: isActive ? "#ffffff" : "rgba(255,255,255,0.78)",
                          lineHeight: 1.25,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {proj.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Floating 9:16 Cinema Monitor Frame */}
          <div ref={stageRef} className="lg:col-span-5 flex justify-center order-1 lg:order-2">
            <div
              className="relative w-full max-w-[320px] sm:max-w-[355px] rounded-[26px] p-2.5 transition-[box-shadow,border-color] duration-300"
              style={{
                background:
                  "linear-gradient(155deg, rgba(255, 90, 77, 0.28) 0%, rgba(20, 4, 4, 0.95) 45%, rgba(226, 56, 41, 0.22) 100%)",
                boxShadow: isPaused
                  ? "0 30px 80px rgba(0, 0, 0, 0.85), 0 0 50px rgba(226, 56, 41, 0.18)"
                  : "0 30px 85px rgba(0, 0, 0, 0.9), 0 0 78px rgba(255, 90, 77, 0.38)",
                border: isPaused
                  ? "1px solid rgba(255, 90, 77, 0.34)"
                  : "1px solid rgba(255, 90, 77, 0.68)",
              }}
            >
              <div
                className="relative w-full overflow-hidden rounded-[18px] bg-black"
                style={{ aspectRatio: "9/16" }}
              >
                {/* Instant crisp poster shown immediately while video buffers */}
                <Image
                  src={project.poster}
                  alt={project.title}
                  fill
                  loading={isNearViewport ? "eager" : "lazy"}
                  sizes="(max-width: 640px) 320px, 355px"
                  style={{ objectFit: "cover" }}
                />

                <video
                  key={project.src}
                  ref={videoRef}
                  src={project.src}
                  poster={project.poster}
                  preload={isNearViewport ? "auto" : "none"}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  onClick={togglePlay}
                  onCanPlay={() => setVideoReady(true)}
                  onPlaying={() => setVideoReady(true)}
                  onTimeUpdate={(e) => {
                    const vid = e.currentTarget;
                    setCurrentTime(vid.currentTime);
                    if (vid.duration) {
                      setProgress((vid.currentTime / vid.duration) * 100);
                    }
                  }}
                  onLoadedMetadata={(e) => {
                    setDuration(e.currentTarget.duration || 0);
                  }}
                  className="relative z-[1] transition-opacity duration-300"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    cursor: "pointer",
                    opacity: videoReady ? 1 : 0,
                  }}
                />

                {/* Top & Bottom Scrims */}
                <div
                  className="absolute inset-x-0 top-0 h-20 pointer-events-none z-[2]"
                  style={{
                    background: "linear-gradient(to bottom, rgba(0,0,0,0.72) 0%, transparent 100%)",
                  }}
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-28 pointer-events-none z-[2]"
                  style={{
                    background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%)",
                  }}
                />

                {/* Top HUD */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
                  <div
                    className="flex items-center gap-2 px-2.5 py-1 rounded-full"
                    style={{
                      background: "rgba(0,0,0,0.65)",
                      border: "1px solid rgba(255,255,255,0.16)",
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.54rem",
                      letterSpacing: "0.16em",
                      color: "#ffffff",
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        background: isPaused ? "#999999" : "#FF5A4D",
                        boxShadow: isPaused ? "none" : "0 0 8px #FF5A4D",
                      }}
                    />
                    {activeCategory.label} · {project.number}
                  </div>

                  <div className="flex items-center gap-1.5 pointer-events-auto">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMute();
                      }}
                      data-cursor
                      aria-label={isMuted ? "Unmute" : "Mute"}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors hover:border-[#FF5A4D]"
                      style={{
                        background: "rgba(0,0,0,0.68)",
                        border: "1px solid rgba(255,255,255,0.2)",
                        color: "#ffffff",
                        cursor: "pointer",
                      }}
                    >
                      {isMuted ? "🔇" : "🔊"}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalOpen(true);
                      }}
                      data-cursor
                      aria-label="Fullscreen"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors hover:border-[#FF5A4D]"
                      style={{
                        background: "rgba(0,0,0,0.68)",
                        border: "1px solid rgba(255,255,255,0.2)",
                        color: "#ffffff",
                        cursor: "pointer",
                      }}
                    >
                      ⤢
                    </button>
                  </div>
                </div>

                {/* Center Paused Indicator */}
                {isPaused && (
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label="Play video"
                    className="absolute inset-0 m-auto w-14 h-14 rounded-full flex items-center justify-center text-white text-lg z-10"
                    style={{
                      background: "rgba(226, 56, 41, 0.85)",
                      border: "1px solid rgba(255,255,255,0.4)",
                      boxShadow: "0 0 28px rgba(226, 56, 41, 0.7)",
                    }}
                  >
                    ▶
                  </button>
                )}

                {/* Bottom Timeline HUD */}
                <div className="absolute bottom-3 left-3 right-3 z-10">
                  <div className="flex items-center justify-between mb-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePlay();
                      }}
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.56rem",
                        letterSpacing: "0.18em",
                        color: "rgba(255,255,255,0.88)",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      {isPaused ? (locale === "fr" ? "▶ LIRE" : "▶ PLAY") : "❚❚ PAUSE"}
                    </button>
                    <span
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.56rem",
                        letterSpacing: "0.14em",
                        color: "rgba(255,255,255,0.78)",
                      }}
                    >
                      {formatTime(currentTime)} / {project.duration || formatTime(duration)}
                    </span>
                  </div>

                  {/* Scrubbable Timeline Bar */}
                  <div
                    onClick={handleTimelineSeek}
                    role="slider"
                    aria-label="Video progress"
                    aria-valuenow={Math.round(progress)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    tabIndex={0}
                    className="w-full h-1.5 rounded-full overflow-hidden cursor-pointer"
                    style={{ background: "rgba(255,255,255,0.22)" }}
                  >
                    <div
                      style={{
                        width: `${progress}%`,
                        height: "100%",
                        background: "linear-gradient(90deg, #E23829 0%, #FF5A4D 100%)",
                        boxShadow: "0 0 10px rgba(255, 90, 77, 0.8)",
                        transition: "width 0.1s linear",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Full Archive Notice Banner ── */}
        <div
          className="port-reveal mt-10 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
          style={{
            background:
              "linear-gradient(135deg, rgba(226, 56, 41, 0.13) 0%, rgba(12, 3, 3, 0.9) 100%)",
            border: "1px solid rgba(255, 90, 77, 0.28)",
          }}
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: "#FF5A4D", boxShadow: "0 0 8px #FF5A4D" }}
              />
              <span
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.58rem",
                  letterSpacing: "0.22em",
                  color: "#FF5A4D",
                  fontWeight: 700,
                }}
              >
                {locale === "fr"
                  ? "ARCHIVE PRIVÉE · +500 PROJETS LIVRÉS"
                  : "PRIVATE ARCHIVE · 500+ DELIVERED PROJECTS"}
              </span>
            </div>
            <p
              style={{
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontSize: "0.9rem",
                color: "rgba(255,255,255,0.8)",
                lineHeight: 1.6,
              }}
            >
              {locale === "fr"
                ? "Ces 20 reels sont un aperçu léger de mon travail. Des dizaines d'autres montages 4K, VSL, documentaires et projets sur mesure sont disponibles sur demande."
                : "These 20 reels are a lightweight curated preview. Dozens more 4K commercials, full-length edits, and niche case studies are available privately on request."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/start-a-project"
              data-cursor
              className="btn-primary-glow"
              style={{ padding: "0.78rem 1.4rem", fontSize: "0.64rem", cursor: "none" }}
            >
              {t.contact.cta} <span>→</span>
            </Link>
            <a
              href="https://www.instagram.com/taha_elmaanaoui/"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor
              className="pill-btn glass-pill text-white/85 hover:text-white"
              style={{ padding: "0.78rem 1.25rem", textDecoration: "none", cursor: "none" }}
            >
              INSTAGRAM ↗
            </a>
          </div>
        </div>
      </div>

      {/* ── Fullscreen Cinema Lightbox Modal ── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-8 bg-black/92 animate-fadeIn"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative flex flex-col md:flex-row items-center gap-6 md:gap-10 max-w-5xl w-full rounded-2xl p-5 md:p-8"
            style={{
              background: "linear-gradient(155deg, #160404 0%, #050101 100%)",
              border: "1px solid rgba(255, 90, 77, 0.35)",
              boxShadow: "0 30px 90px rgba(0, 0, 0, 0.9), 0 0 50px rgba(226, 56, 41, 0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close cinema view"
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:border-[#FF5A4D] transition-colors"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.2)",
                cursor: "pointer",
              }}
            >
              ✕
            </button>

            <div
              className="w-full max-w-[330px] shrink-0 overflow-hidden rounded-xl bg-black"
              style={{
                aspectRatio: "9/16",
                maxHeight: "78vh",
                border: "1px solid rgba(255,90,77,0.4)",
              }}
            >
              <video
                key={`modal-${project.src}`}
                src={project.src}
                poster={project.poster}
                controls
                autoPlay
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            <div className="flex-1 flex flex-col justify-center">
              <div
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.65rem",
                  letterSpacing: "0.24em",
                  color: "#FF5A4D",
                  marginBottom: "0.6rem",
                }}
              >
                {activeCategory.label} · {project.number} / {String(total).padStart(2, "0")}
              </div>
              <h3
                style={{
                  fontFamily: '"Bebas Neue", sans-serif',
                  fontSize: "clamp(2.4rem, 5vw, 4.2rem)",
                  color: "#ffffff",
                  lineHeight: 0.92,
                }}
              >
                {project.title}
              </h3>
              <p
                style={{
                  fontFamily: "var(--font-space-grotesk), sans-serif",
                  fontSize: "0.98rem",
                  color: "rgba(255,255,255,0.82)",
                  lineHeight: 1.65,
                  marginTop: "0.9rem",
                }}
              >
                {project.description}
              </p>

              <div className="flex items-center gap-3 mt-7">
                <button
                  type="button"
                  onClick={() => goTo(current - 1)}
                  className="pill-btn text-white/90 hover:text-white"
                  style={{ cursor: "pointer" }}
                >
                  ← {locale === "fr" ? "PRÉCÉDENT" : "PREV REEL"}
                </button>
                <button
                  type="button"
                  onClick={() => goTo(current + 1)}
                  className="pill-btn text-white/90 hover:text-white"
                  style={{ cursor: "pointer" }}
                >
                  {locale === "fr" ? "SUIVANT" : "NEXT REEL"} →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
