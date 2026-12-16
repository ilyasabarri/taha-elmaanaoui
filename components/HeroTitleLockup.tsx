"use client";

interface HeroTitleLockupProps {
  variant?: "hero" | "preloader";
}

export default function HeroTitleLockup({
  variant = "hero",
}: HeroTitleLockupProps) {
  const isPreloader = variant === "preloader";

  return (
    <div
      className={`relative w-full flex flex-col items-center justify-center select-none ${
        isPreloader ? "max-w-md" : "w-[92vw] max-w-6xl px-2"
      }`}
    >
      {/* Top flanking-line lockup: ——— EL MAANAOUI ——— */}
      <div
        className={`relative z-20 flex items-center justify-center gap-3 sm:gap-5 ${
          isPreloader
            ? "w-[82%] -mb-3 sm:-mb-4"
            : "w-[84%] sm:w-[74%] max-w-3xl -mb-[6%] sm:-mb-[7.5%] md:-mb-[8%]"
        }`}
      >
        <span
          className="flex-1 h-[1px]"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 100%)",
          }}
        />
        <span
          className="shrink-0 uppercase"
          style={{
            fontFamily: "var(--font-space-grotesk), sans-serif",
            fontWeight: 300,
            fontSize: isPreloader
              ? "clamp(0.62rem, 2.2vw, 0.92rem)"
              : "clamp(0.72rem, 2.1vw, 1.55rem)",
            letterSpacing: isPreloader ? "0.34em" : "0.42em",
            color: "#F5F5F7",
            textShadow: "0 0 18px rgba(255, 255, 255, 0.25)",
            paddingLeft: "0.35em",
            whiteSpace: "nowrap",
          }}
        >
          EL MAANAOUI
        </span>
        <span
          className="flex-1 h-[1px]"
          style={{
            background:
              "linear-gradient(90deg, rgba(255,255,255,0.65) 0%, transparent 100%)",
          }}
        />
      </div>

      {/* 3D Metallic TAHA Title */}
      <div className="relative w-full flex justify-center">
        <img
          src="/taha-title-logo.webp"
          alt="TAHA EL MAANAOUI"
          fetchPriority="high"
          decoding="async"
          className={
            isPreloader
              ? "w-full h-auto object-contain max-h-[115px] sm:max-h-[145px]"
              : "w-full h-auto object-contain max-h-[25vh] sm:max-h-[48vh] md:max-h-[58vh] scale-100 sm:scale-115 md:scale-120 transform origin-top"
          }
        />
      </div>
    </div>
  );
}
