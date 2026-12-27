"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/lib/lang-context";
import DeveloperCredit from "@/components/DeveloperCredit";

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const { t, locale } = useLang();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const chars = sectionRef.current.querySelectorAll(".contact-char");
    const reveals = sectionRef.current.querySelectorAll(".c-reveal");

    gsap.fromTo(
      chars,
      { y: 120, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1.2,
        stagger: 0.03,
        ease: "power4.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
        },
      }
    );

    gsap.fromTo(
      reveals,
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 65%",
        },
      }
    );
  }, []);

  const splitChars = (text: string) =>
    text.split("").map((char, i) => (
      <span
        key={i}
        className="contact-char inline-block"
        style={{ display: char === " " ? "inline" : "inline-block" }}
      >
        {char === " " ? "\u00A0" : char}
      </span>
    ));

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative flex flex-col justify-between py-20 md:py-24 px-6 md:px-12 overflow-hidden"
      style={{
        background: "#000000",
        minHeight: "82vh",
      }}
    >
      {/* Background glow */}
      <div
        className="absolute pointer-events-none"
        style={{
          bottom: "-15%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "850px",
          height: "520px",
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse, rgba(226,56,41,0.22) 0%, transparent 70%)",
          filter: "blur(45px)",
        }}
      />

      <div className="max-w-7xl w-full mx-auto relative z-10 flex flex-col justify-between flex-1">
        {/* Top label */}
        <div className="section-label c-reveal">{t.contact.label}</div>

        {/* Main CTA title */}
        <div className="flex-1 flex flex-col justify-center py-12">
          <div
            className="contact-title overflow-hidden"
            style={{
              fontFamily: '"Bebas Neue", sans-serif',
              lineHeight: 0.88,
            }}
          >
            <div
              style={{
                fontSize: "clamp(3.8rem, 11.5vw, 11.5rem)",
                color: "white",
                overflow: "hidden",
              }}
            >
              {splitChars(t.contact.title1)}
            </div>
            <div
              className="transition-[text-shadow] duration-300 hover:[text-shadow:0_0_58px_rgba(255,90,77,0.65)]"
              style={{
                fontSize: "clamp(3.8rem, 11.5vw, 11.5rem)",
                color: "#FF5A4D",
                overflow: "hidden",
                textShadow: "0 0 40px rgba(226, 56, 41, 0.35)",
              }}
            >
              {splitChars(t.contact.title2)}
            </div>
            <div
              style={{
                fontSize: "clamp(3.8rem, 11.5vw, 11.5rem)",
                color: "white",
                overflow: "hidden",
              }}
            >
              {splitChars(t.contact.title3)}
            </div>
          </div>
        </div>

        {/* Bottom contact info */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8 pt-6">
          {/* Email */}
          <div className="c-reveal">
            <div
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.65rem",
                letterSpacing: "0.3em",
                color: "rgba(255,255,255,0.68)",
                marginBottom: "0.5rem",
              }}
            >
              EMAIL
            </div>
            <a
              href={`mailto:${t.contact.email}`}
              data-cursor
              className="group flex items-center gap-3 hover:text-[#FF5A4D] transition-colors"
              style={{
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontSize: "clamp(1.05rem, 2vw, 1.45rem)",
                color: "white",
                textDecoration: "none",
                letterSpacing: "0.02em",
              }}
            >
              {t.contact.email}
              <span className="transition-transform duration-300 group-hover:translate-x-1 text-[#FF5A4D]">
                ↗
              </span>
            </a>
          </div>

          {/* CTA button with pure CSS group-hover fill + glow */}
          <div className="c-reveal">
            <Link
              href="/start-a-project"
              data-cursor
              className="group relative overflow-hidden inline-flex items-center hover:shadow-[0_0_38px_rgba(255,90,77,0.55)] active:scale-[0.98]"
              style={{
                padding: "1.2rem 2.6rem",
                border: "1px solid #FF5A4D",
                borderRadius: "9999px",
                background: "rgba(226, 56, 41, 0.1)",
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.75rem",
                fontWeight: 700,
                letterSpacing: "0.24em",
                color: "white",
                textDecoration: "none",
                transition: "box-shadow 0.4s ease, transform 0.3s ease",
              }}
            >
              <span
                className="absolute inset-0 rounded-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out"
                style={{
                  background: "linear-gradient(135deg, #E23829 0%, #FF5A4D 100%)",
                }}
              />
              <span className="relative z-10 flex items-center gap-3">
                {t.contact.cta}
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </span>
            </Link>
          </div>

          {/* Social links */}
          <div className="c-reveal flex flex-col gap-2.5">
            {[
              {
                label: "INSTAGRAM",
                href: "https://www.instagram.com/taha_elmaanaoui/",
              },
              {
                label: "LINKEDIN",
                href: "https://www.linkedin.com/in/taha-elmaanaoui-21b365304/",
              },
            ].map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor
                className="group flex items-center gap-2"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.65rem",
                  letterSpacing: "0.25em",
                  color: "rgba(255,255,255,0.75)",
                  textDecoration: "none",
                  transition: "color 0.3s ease",
                }}
              >
                <span className="transition-all duration-300 group-hover:text-[#FF5A4D] group-hover:mr-1">
                  {social.label}
                </span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-[#FF5A4D]">
                  ↗
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Semantic footer */}
        <footer
          className="c-reveal mt-12 pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}
        >
          <div>
            <p
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.64rem",
                letterSpacing: "0.2em",
                color: "rgba(255,255,255,0.58)",
              }}
            >
              {t.contact.tagline}
            </p>
            <DeveloperCredit />
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/privacy-policy"
              data-cursor
              className="hover:text-[#FF5A4D] transition-colors"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.58rem",
                letterSpacing: "0.18em",
                color: "rgba(255,255,255,0.68)",
                textDecoration: "none",
              }}
            >
              {locale === "fr" ? "CONFIDENTIALITÉ" : "PRIVACY POLICY"}
            </Link>
            <Link
              href="/terms-of-service"
              data-cursor
              className="hover:text-[#FF5A4D] transition-colors"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.58rem",
                letterSpacing: "0.18em",
                color: "rgba(255,255,255,0.68)",
                textDecoration: "none",
              }}
            >
              {locale === "fr" ? "CONDITIONS" : "TERMS OF SERVICE"}
            </Link>
            <Link
              href="/refund-policy"
              data-cursor
              className="hover:text-[#FF5A4D] transition-colors"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.58rem",
                letterSpacing: "0.18em",
                color: "rgba(255,255,255,0.68)",
                textDecoration: "none",
              }}
            >
              {locale === "fr" ? "REMBOURSEMENT" : "REFUND POLICY"}
            </Link>
          </div>
        </footer>
      </div>
    </section>
  );
}
