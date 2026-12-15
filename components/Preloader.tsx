"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

interface PreloaderProps {
  onComplete: () => void;
  isReady?: boolean;
}

export default function Preloader({ onComplete, isReady = false }: PreloaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const isReadyRef = useRef(isReady);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    isReadyRef.current = isReady;
  }, [isReady]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    let rafId = 0;
    let exitTimer: ReturnType<typeof setTimeout> | null = null;
    let isCancelled = false;

    const pulseTween = arrowRef.current
      ? gsap.to(arrowRef.current, {
          scale: 1.04,
          duration: 1.8,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        })
      : null;

    let displayProgress = 0;
    const minDuration = 1150;
    const finishDuration = 280;
    const startTime = performance.now();
    let finishStartTime: number | null = null;
    let finishStartProgress = 0.92;
    let isDone = false;

    const tick = (now: number) => {
      if (isDone || isCancelled) return;
      const elapsed = now - startTime;

      if (elapsed < minDuration) {
        const raw = elapsed / minDuration;
        const eased = 1 - Math.pow(1 - raw, 2.4);
        displayProgress = eased * 0.92;
      } else if (!isReadyRef.current) {
        // Slowly trickle between 92% and 97% while waiting if 3D scene isn't ready yet
        const extra = Math.min((elapsed - minDuration) / 1500, 1);
        displayProgress = 0.92 + extra * 0.05;
      } else {
        if (finishStartTime === null) {
          finishStartTime = now;
          finishStartProgress = Math.max(displayProgress, 0.92);
        }
        const finishT = Math.min((now - finishStartTime) / finishDuration, 1);
        const finishEased = 1 - Math.pow(1 - finishT, 2);
        displayProgress = finishStartProgress + (1 - finishStartProgress) * finishEased;
      }

      const clamped = Math.min(Math.max(displayProgress, 0), 1);
      const num = Math.min(Math.round(clamped * 100), 100);

      if (countRef.current) {
        countRef.current.textContent = String(num).padStart(2, "0");
      }

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${clamped})`;
      }

      if (num < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        isDone = true;
        exitTimer = setTimeout(() => {
          if (isCancelled || !containerRef.current) return;
          gsap.to(containerRef.current, {
            yPercent: -100,
            duration: 0.72,
            ease: "power4.inOut",
            onComplete: () => onCompleteRef.current(),
          });
        }, 180);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      isCancelled = true;
      cancelAnimationFrame(rafId);
      if (exitTimer) clearTimeout(exitTimer);
      pulseTween?.kill();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        inset: 0,
        background: "#000000",
        zIndex: 9000,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 0,
      }}
    >
      {/* Taha El Maanaoui Hero Logo Graphic */}
      <div
        ref={arrowRef}
        className="relative w-[85vw] max-w-md flex flex-col items-center justify-center mb-6 select-none"
      >
        <div className="relative w-full flex justify-center">
          <img
            src="/taha-title-logo.webp"
            alt="TAHA"
            className="w-full h-auto object-contain max-h-[110px] sm:max-h-[140px]"
          />
        </div>
        <div
          className="absolute z-20 font-bold"
          style={{
            top: "44%",
            left: "50%",
            transform: "translate(-50%, -50%) rotate(-3deg)",
            fontFamily: '"Dancing Script", "Brush Script MT", cursive',
            fontSize: "clamp(2.2rem, 7vw, 4.5rem)",
            color: "#FFF0F0",
            textShadow:
              "0 0 10px #FF5A4D, 0 0 25px #E23829, 0 0 45px #E23829",
            whiteSpace: "nowrap",
          }}
        >
          ELmaanaoui
        </div>
      </div>

      {/* Brand subtitle */}
      <div style={{
        fontFamily: "var(--font-space-mono), monospace",
        fontSize: "0.6rem",
        letterSpacing: "0.6em",
        color: "rgba(255,255,255,0.4)",
        marginBottom: "2.5rem",
        textAlign: "center",
      }}>
        VIDEO&nbsp;&nbsp;EDITOR&nbsp;&nbsp;&amp;&nbsp;&nbsp;3D&nbsp;&nbsp;ARTIST
      </div>

      {/* Big counter */}
      <div
        ref={countRef}
        style={{
          fontFamily: '"Bebas Neue", sans-serif',
          fontSize: "clamp(5rem, 12vw, 9rem)",
          color: "white",
          lineHeight: 1,
          minWidth: "3ch",
          textAlign: "center",
          marginBottom: "2rem",
          letterSpacing: "-0.02em",
        }}
      >
        00
      </div>

      {/* Progress bar */}
      <div style={{
        width: "min(240px, 60vw)",
        height: "1px",
        background: "rgba(255,255,255,0.08)",
        position: "relative",
        overflow: "hidden",
        borderRadius: "1px",
      }}>
        <div
          ref={fillRef}
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, #E23829 0%, #FF5A4D 100%)",
            transformOrigin: "left center",
            transform: "scaleX(0)",
          }}
        />
      </div>

      {/* Loading label */}
      <div style={{
        fontFamily: "var(--font-space-mono), monospace",
        fontSize: "0.55rem",
        letterSpacing: "0.5em",
        color: "rgba(255,255,255,0.2)",
        marginTop: "1rem",
      }}>
        LOADING&nbsp;&nbsp;EXPERIENCE
      </div>
    </div>
  );
}
