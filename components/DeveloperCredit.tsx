"use client";
import { useLang } from "@/lib/lang-context";

export default function DeveloperCredit({
  align = "left",
}: {
  align?: "left" | "center";
}) {
  const { locale } = useLang();

  return (
    <div
      className={`mt-2.5 flex flex-wrap items-center gap-2 ${
        align === "center" ? "justify-center md:justify-start" : "justify-start"
      }`}
      style={{
        fontFamily: "var(--font-space-mono), monospace",
        fontSize: "0.56rem",
        letterSpacing: "0.2em",
        color: "rgba(255,255,255,0.5)",
      }}
    >
      <span>
        {locale === "fr" ? "CONÇU AVEC" : "CRAFTED WITH"}
      </span>
      <span
        className="inline-block animate-pulse"
        style={{
          color: "#FF5A4D",
          textShadow: "0 0 10px rgba(255, 90, 77, 0.8)",
          fontSize: "0.7rem",
          lineHeight: 1,
        }}
        aria-hidden="true"
      >
        ♥
      </span>
      <span>{locale === "fr" ? "PAR" : "BY"}</span>
      <a
        href="https://abarri-web-tech.web.app/"
        target="_blank"
        rel="noopener noreferrer"
        data-cursor
        className="group inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FF5A4D] hover:shadow-[0_0_16px_rgba(226,56,41,0.45)]"
        style={{
          color: "#ffffff",
          background:
            "linear-gradient(135deg, rgba(226, 56, 41, 0.2) 0%, rgba(16, 4, 4, 0.9) 100%)",
          border: "1px solid rgba(255, 90, 77, 0.42)",
          textDecoration: "none",
          fontWeight: 700,
          letterSpacing: "0.18em",
        }}
      >
        <span className="transition-colors duration-300 group-hover:text-[#FF5A4D]">
          ABARRI WEB TECH
        </span>
        <span className="text-[#FF5A4D] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          ↗
        </span>
      </a>
    </div>
  );
}
