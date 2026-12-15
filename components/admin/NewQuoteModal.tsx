"use client";
import { useState } from "react";
import type { ClientQuote } from "@/lib/quotes-store";

const SERVICE_CHOICES = [
  "Shorts / Reels / TikTok",
  "UGC & Product Ads",
  "Video Sales Letters (VSL)",
  "Brand Commercials",
  "YouTube Vlogs & Talking Head",
  "Video Essays & Documentaries",
  "Podcasts & SaaS Demos",
  "Custom Video Edit On Demand",
];

const BUDGET_CHOICES = [
  "Under $500",
  "$500 – $1,500",
  "$1,500 – $3,000",
  "$3,000 – $5,000",
  "$5,000+",
];

const TIMELINE_CHOICES = [
  "ASAP (48–72h)",
  "1 – 2 Weeks",
  "1 Month",
  "Ongoing Retainer",
  "Flexible",
];

interface NewQuoteModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (quote: ClientQuote) => void;
}

export default function NewQuoteModal({
  open,
  onClose,
  onCreated,
}: NewQuoteModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [services, setServices] = useState<string[]>([]);
  const [budget, setBudget] = useState("$1,500 – $3,000");
  const [timeline, setTimeline] = useState("1 – 2 Weeks");
  const [brief, setBrief] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const toggleSrv = (s: string) => {
    setServices((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          referenceUrl,
          services,
          budget,
          timeline,
          brief,
        }),
      });
      const data = (await res.json()) as { quote?: ClientQuote; error?: string };
      if (!res.ok || !data.quote) {
        setError(data.error || "Unable to create quote.");
        setSaving(false);
        return;
      }
      onCreated(data.quote);
      setName("");
      setEmail("");
      setCompany("");
      setReferenceUrl("");
      setServices([]);
      setBrief("");
      setSaving(false);
      onClose();
    } catch {
      setError("Network error.");
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/80 animate-fadeIn"
      style={{ cursor: "auto" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 md:p-8"
        style={{
          background: "linear-gradient(155deg, #170404 0%, #060101 100%)",
          border: "1px solid rgba(255, 90, 77, 0.35)",
          boxShadow: "0 30px 90px rgba(0,0,0,0.9)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="section-label" style={{ fontSize: "0.6rem" }}>
              MANUAL ENTRY
            </div>
            <h2
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: "2.3rem",
                color: "#ffffff",
                lineHeight: 1,
              }}
            >
              LOG CLIENT QUOTE
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/75 hover:text-white"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.18)",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Client Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg px-3.5 py-2.5 bg-black/50 border border-white/15 text-white text-sm outline-none focus:border-[#FF5A4D]"
            />
            <input
              type="email"
              required
              placeholder="Client Email *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg px-3.5 py-2.5 bg-black/50 border border-white/15 text-white text-sm outline-none focus:border-[#FF5A4D]"
            />
            <input
              type="text"
              placeholder="Company / Brand"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="rounded-lg px-3.5 py-2.5 bg-black/50 border border-white/15 text-white text-sm outline-none focus:border-[#FF5A4D]"
            />
            <input
              type="url"
              placeholder="Reference / Footage URL"
              value={referenceUrl}
              onChange={(e) => setReferenceUrl(e.target.value)}
              className="rounded-lg px-3.5 py-2.5 bg-black/50 border border-white/15 text-white text-sm outline-none focus:border-[#FF5A4D]"
            />
          </div>

          <div>
            <div
              className="mb-2"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.56rem",
                letterSpacing: "0.18em",
                color: "rgba(255,255,255,0.65)",
              }}
            >
              SERVICES
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SERVICE_CHOICES.map((srv) => {
                const active = services.includes(srv);
                return (
                  <button
                    key={srv}
                    type="button"
                    onClick={() => toggleSrv(srv)}
                    className="px-3 py-1 rounded-full text-xs transition-colors"
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.58rem",
                      background: active
                        ? "rgba(226,56,41,0.3)"
                        : "rgba(255,255,255,0.04)",
                      border: `1px solid ${
                        active ? "#FF5A4D" : "rgba(255,255,255,0.16)"
                      }`,
                      color: active ? "#ffffff" : "rgba(255,255,255,0.7)",
                      cursor: "pointer",
                    }}
                  >
                    {srv}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="rounded-lg px-3.5 py-2.5 bg-[#0c0202] border border-white/15 text-white text-sm outline-none"
            >
              {BUDGET_CHOICES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <select
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              className="rounded-lg px-3.5 py-2.5 bg-[#0c0202] border border-white/15 text-white text-sm outline-none"
            >
              {TIMELINE_CHOICES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <textarea
            required
            rows={4}
            placeholder="Project brief details *"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            className="w-full rounded-lg px-3.5 py-2.5 bg-black/50 border border-white/15 text-white text-sm outline-none focus:border-[#FF5A4D]"
          />

          {error && (
            <div className="text-xs text-[#ffb4ad] font-mono">{error}</div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="pill-btn text-white/75 hover:text-white"
              style={{ cursor: "pointer" }}
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary-glow"
              style={{ padding: "0.75rem 1.5rem", cursor: "pointer" }}
            >
              {saving ? "SAVING..." : "SAVE QUOTE"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
