"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "@/lib/lang-context";

gsap.registerPlugin(ScrollTrigger);

export default function Testimonials() {
  const { t } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeQuote, setActiveQuote] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveQuote((i) => (i + 1) % t.testimonials.items.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [t]);

  useEffect(() => {
    if (!sectionRef.current) return;
    gsap.fromTo(
      sectionRef.current.querySelectorAll(".t-reveal"),
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
        },
      }
    );
  }, []);

  const clients = t.testimonials.clients;

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #1c0303 0%, #050202 100%)",
        paddingTop: "5rem",
        paddingBottom: "5.5rem",
      }}
    >
      {/* Divider top */}
      <div
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, #E23829, #FF5A4D, transparent)",
          marginBottom: "4.5rem",
        }}
      />

      {/* Client logos marquee */}
      <div className="overflow-hidden mb-16">
        <div className="marquee-track">
          {[...clients, ...clients].map((client, i) => (
            <div
              key={i}
              style={{
                flexShrink: 0,
                padding: "0 3rem",
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: "clamp(1.1rem, 2.5vw, 1.65rem)",
                letterSpacing: "0.3em",
                color: "rgba(255,255,255,0.58)",
                whiteSpace: "nowrap",
                transition: "color 0.3s ease, text-shadow 0.3s ease",
              }}
              className="hover:!text-white hover:[text-shadow:0_0_20px_rgba(255,90,77,0.45)]"
              data-cursor
            >
              {client}
            </div>
          ))}
        </div>
      </div>

      {/* Editorial glass quote card */}
      <div className="px-6 md:px-12 max-w-5xl mx-auto">
        <div
          className="t-reveal relative rounded-2xl p-8 md:p-14 overflow-hidden"
          style={{
            background:
              "linear-gradient(145deg, rgba(255, 90, 77, 0.08) 0%, rgba(12, 3, 3, 0.88) 100%)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            borderLeft: "3px solid #FF5A4D",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
          }}
        >
          <div className="flex items-center justify-between mb-8">
            <div className="section-label">{t.testimonials.label}</div>
            <div
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.65rem",
                letterSpacing: "0.2em",
                color: "rgba(255,255,255,0.6)",
              }}
            >
              {String(activeQuote + 1).padStart(2, "0")} /{" "}
              {String(t.testimonials.items.length).padStart(2, "0")}
            </div>
          </div>

          <div className="relative" style={{ minHeight: "190px" }}>
            {t.testimonials.items.map((item, i) => (
              <div
                key={i}
                style={{
                  position: i === 0 ? "relative" : "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  opacity: activeQuote === i ? 1 : 0,
                  transform: activeQuote === i ? "translateY(0)" : "translateY(16px)",
                  transition: "opacity 0.65s ease, transform 0.65s ease",
                  pointerEvents: activeQuote === i ? "all" : "none",
                }}
              >
                <div
                  style={{
                    fontFamily: '"Bebas Neue", sans-serif',
                    fontSize: "6rem",
                    color: "#FF5A4D",
                    lineHeight: 0.45,
                    marginBottom: "1.25rem",
                    opacity: 0.65,
                  }}
                >
                  &ldquo;
                </div>

                <blockquote
                  style={{
                    fontFamily: "var(--font-space-grotesk), sans-serif",
                    fontSize: "clamp(1.2rem, 2.4vw, 1.85rem)",
                    color: "rgba(255,255,255,0.94)",
                    lineHeight: 1.5,
                    fontStyle: "italic",
                  }}
                >
                  {item.quote}
                </blockquote>

                <div className="flex items-center gap-4 mt-8">
                  <div
                    style={{ width: "36px", height: "2px", background: "#FF5A4D" }}
                  />
                  <div>
                    <div
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.75rem",
                        letterSpacing: "0.2em",
                        color: "white",
                        fontWeight: 700,
                      }}
                    >
                      {item.author}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.64rem",
                        letterSpacing: "0.15em",
                        color: "rgba(255,255,255,0.72)",
                        marginTop: "0.2rem",
                      }}
                    >
                      {item.company}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quote dots */}
          <div className="flex items-center gap-3 mt-10">
            {t.testimonials.items.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveQuote(i)}
                data-cursor
                aria-label={`Testimonial ${i + 1}`}
                style={{
                  width: activeQuote === i ? "2.2rem" : "0.45rem",
                  height: "0.4rem",
                  borderRadius: "9999px",
                  background: activeQuote === i ? "#FF5A4D" : "rgba(255,255,255,0.28)",
                  boxShadow: activeQuote === i ? "0 0 12px rgba(255,90,77,0.6)" : "none",
                  transition: "all 0.4s ease",
                  border: "none",
                  cursor: "pointer",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Divider bottom */}
      <div
        style={{
          height: "1px",
          background:
            "linear-gradient(90deg, transparent, #E23829, transparent)",
          marginTop: "5rem",
        }}
      />
    </section>
  );
}
