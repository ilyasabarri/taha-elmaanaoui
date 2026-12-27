"use client";

import { useEffect, useRef } from "react";

export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(Math.max(window.scrollY / docHeight, 0), 1) : 0;
      el.style.transform = `scaleY(${progress})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="hidden md:block fixed right-3 top-1/2 -translate-y-1/2 z-40 pointer-events-none"
    >
      <div
        className="w-[2px] h-28 rounded-full overflow-hidden"
        style={{ background: "rgba(255, 255, 255, 0.1)" }}
      >
        <div
          ref={barRef}
          className="w-full h-full rounded-full"
          style={{
            transform: "scaleY(0)",
            transformOrigin: "top",
            background: "linear-gradient(180deg, #FF5A4D 0%, #E23829 100%)",
            boxShadow: "0 0 10px rgba(255, 90, 77, 0.65)",
          }}
        />
      </div>
    </div>
  );
}
