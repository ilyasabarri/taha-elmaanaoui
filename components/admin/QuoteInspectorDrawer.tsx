"use client";
import { useEffect, useState } from "react";
import type { ClientQuote, QuotePriority, QuoteStatus } from "@/lib/quotes-store";

export const STATUS_META: Record<
  QuoteStatus,
  { label: string; color: string; bg: string; border: string }
> = {
  new: {
    label: "NEW",
    color: "#FF7A70",
    bg: "rgba(226, 56, 41, 0.22)",
    border: "rgba(255, 90, 77, 0.55)",
  },
  reviewing: {
    label: "REVIEWING",
    color: "#FBBF24",
    bg: "rgba(245, 158, 11, 0.16)",
    border: "rgba(245, 158, 11, 0.45)",
  },
  quoted: {
    label: "QUOTED",
    color: "#60A5FA",
    bg: "rgba(59, 130, 246, 0.16)",
    border: "rgba(59, 130, 246, 0.45)",
  },
  in_production: {
    label: "IN PRODUCTION",
    color: "#C084FC",
    bg: "rgba(168, 85, 247, 0.16)",
    border: "rgba(168, 85, 247, 0.45)",
  },
  completed: {
    label: "COMPLETED",
    color: "#34D399",
    bg: "rgba(16, 185, 129, 0.16)",
    border: "rgba(16, 185, 129, 0.45)",
  },
  archived: {
    label: "ARCHIVED",
    color: "rgba(255,255,255,0.55)",
    bg: "rgba(255, 255, 255, 0.06)",
    border: "rgba(255, 255, 255, 0.16)",
  },
};

export const PRIORITY_META: Record<
  QuotePriority,
  { label: string; color: string; bg: string }
> = {
  high: { label: "URGENT", color: "#FF5A4D", bg: "rgba(226, 56, 41, 0.2)" },
  normal: { label: "NORMAL", color: "#E5E7EB", bg: "rgba(255, 255, 255, 0.08)" },
  low: { label: "FLEXIBLE", color: "rgba(255,255,255,0.55)", bg: "rgba(255,255,255,0.04)" },
};

interface QuoteInspectorDrawerProps {
  quote: ClientQuote;
  onClose: () => void;
  onUpdate: (
    id: string,
    patch: Partial<
      Pick<ClientQuote, "status" | "priority" | "quoteAmount" | "internalNotes" | "starred">
    >
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function QuoteInspectorDrawer({
  quote,
  onClose,
  onUpdate,
  onDelete,
}: QuoteInspectorDrawerProps) {
  const [status, setStatus] = useState<QuoteStatus>(quote.status);
  const [priority, setPriority] = useState<QuotePriority>(quote.priority);
  const [quoteAmount, setQuoteAmount] = useState<string>(
    quote.quoteAmount !== null ? String(quote.quoteAmount) : ""
  );
  const [internalNotes, setInternalNotes] = useState<string>(
    quote.internalNotes || ""
  );
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSave = async () => {
    setSaving(true);
    const parsedAmount =
      quoteAmount.trim() === "" ? null : Math.max(0, Number(quoteAmount));
    await onUpdate(quote.id, {
      status,
      priority,
      quoteAmount: Number.isFinite(parsedAmount) ? parsedAmount : null,
      internalNotes,
    });
    setSaving(false);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2000);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(quote.email).catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1600);
  };

  const mailtoReply = `mailto:${quote.email}?subject=${encodeURIComponent(
    `Re: Project Quote [${quote.id}] — Taha El Maanaoui`
  )}&body=${encodeURIComponent(
    `Hi ${quote.name},\n\nThanks for reaching out regarding ${
      quote.services.join(", ") || "your video project"
    }.\n\n`
  )}`;

  return (
    <div
      className="fixed inset-0 z-[999] flex justify-end bg-black/75 animate-fadeIn"
      style={{ cursor: "auto" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl h-full overflow-y-auto p-6 md:p-8 flex flex-col gap-6"
        style={{
          background: "linear-gradient(165deg, #160404 0%, #070101 45%, #020000 100%)",
          borderLeft: "1px solid rgba(255, 90, 77, 0.32)",
          boxShadow: "-24px 0 80px rgba(0, 0, 0, 0.85)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div
          className="flex items-start justify-between gap-4 pb-5"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
        >
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span
                className="px-2.5 py-0.5 rounded-full"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.6rem",
                  letterSpacing: "0.18em",
                  color: "#FF5A4D",
                  background: "rgba(226, 56, 41, 0.16)",
                  border: "1px solid rgba(255, 90, 77, 0.45)",
                }}
              >
                {quote.id}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.58rem",
                  letterSpacing: "0.14em",
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                {new Date(quote.createdAt).toLocaleString()}
              </span>
            </div>
            <h2
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: "2.6rem",
                lineHeight: 0.95,
                color: "#ffffff",
              }}
            >
              {quote.name}
            </h2>
            <p
              className="mt-1"
              style={{
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontSize: "0.92rem",
                color: "rgba(255,255,255,0.68)",
              }}
            >
              {quote.company ? `${quote.company} · ` : ""}
              {quote.email}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdate(quote.id, { starred: !quote.starred })}
              title={quote.starred ? "Unstar quote" : "Star quote"}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
              style={{
                background: quote.starred
                  ? "rgba(255, 90, 77, 0.22)"
                  : "rgba(255,255,255,0.06)",
                border: `1px solid ${
                  quote.starred ? "#FF5A4D" : "rgba(255,255,255,0.18)"
                }`,
                color: quote.starred ? "#FF5A4D" : "rgba(255,255,255,0.6)",
                cursor: "pointer",
              }}
            >
              ★
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/75 hover:text-white"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.18)",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={mailtoReply}
            className="btn-primary-glow"
            style={{ padding: "0.65rem 1.25rem", fontSize: "0.64rem", cursor: "pointer" }}
          >
            REPLY VIA EMAIL ↗
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="pill-btn text-white/85 hover:text-white"
            style={{ cursor: "pointer" }}
          >
            {copiedEmail ? "COPIED ✓" : "COPY EMAIL"}
          </button>
          {quote.referenceUrl && (
            <a
              href={quote.referenceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn text-[#FF5A4D] hover:text-white"
              style={{ textDecoration: "none", cursor: "pointer" }}
            >
              FOOTAGE / REF LINK ↗
            </a>
          )}
        </div>

        {/* Client Scope Metadata */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <MetaTile label="CLIENT BUDGET" value={quote.budget} />
          <MetaTile label="TIMELINE" value={quote.timeline} />
          <MetaTile
            label="EST. DEAL VALUE"
            value={`$${(quote.quoteAmount ?? quote.estimatedValue).toLocaleString()}`}
            highlight
          />
        </div>

        {/* Requested Services */}
        <div>
          <div
            className="mb-2.5"
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.56rem",
              letterSpacing: "0.22em",
              color: "rgba(255,255,255,0.55)",
            }}
          >
            REQUESTED DISCIPLINES
          </div>
          <div className="flex flex-wrap gap-2">
            {quote.services.length > 0 ? (
              quote.services.map((srv) => (
                <span
                  key={srv}
                  className="px-3 py-1 rounded-full"
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    fontSize: "0.6rem",
                    letterSpacing: "0.14em",
                    color: "#ffffff",
                    background: "rgba(226, 56, 41, 0.16)",
                    border: "1px solid rgba(255, 90, 77, 0.38)",
                  }}
                >
                  {srv}
                </span>
              ))
            ) : (
              <span className="text-sm text-white/50">No services specified</span>
            )}
          </div>
        </div>

        {/* Project Brief */}
        <div
          className="rounded-xl p-4"
          style={{
            background: "rgba(0, 0, 0, 0.45)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div
            className="mb-2"
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.56rem",
              letterSpacing: "0.22em",
              color: "#FF5A4D",
            }}
          >
            CLIENT PROJECT BRIEF
          </div>
          <p
            style={{
              fontFamily: "var(--font-space-grotesk), sans-serif",
              fontSize: "0.94rem",
              color: "rgba(255,255,255,0.88)",
              lineHeight: 1.68,
              whiteSpace: "pre-wrap",
            }}
          >
            {quote.brief}
          </p>
        </div>

        {/* CRM / Workflow Controls */}
        <div
          className="rounded-2xl p-5 space-y-5"
          style={{
            background: "rgba(255, 255, 255, 0.03)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          <div>
            <div
              className="mb-2.5"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.56rem",
                letterSpacing: "0.22em",
                color: "rgba(255,255,255,0.65)",
              }}
            >
              PIPELINE STATUS
            </div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(STATUS_META) as QuoteStatus[]).map((st) => {
                const meta = STATUS_META[st];
                const active = status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.58rem",
                      letterSpacing: "0.14em",
                      padding: "0.45rem 0.85rem",
                      borderRadius: "9999px",
                      color: active ? meta.color : "rgba(255,255,255,0.62)",
                      background: active ? meta.bg : "rgba(255,255,255,0.03)",
                      border: `1px solid ${
                        active ? meta.border : "rgba(255,255,255,0.14)"
                      }`,
                      cursor: "pointer",
                    }}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div
                className="mb-2"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.56rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.65)",
                }}
              >
                PRIORITY
              </div>
              <div className="flex gap-2">
                {(Object.keys(PRIORITY_META) as QuotePriority[]).map((pr) => {
                  const meta = PRIORITY_META[pr];
                  const active = priority === pr;
                  return (
                    <button
                      key={pr}
                      type="button"
                      onClick={() => setPriority(pr)}
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.56rem",
                        letterSpacing: "0.14em",
                        padding: "0.45rem 0.75rem",
                        borderRadius: "8px",
                        color: active ? meta.color : "rgba(255,255,255,0.55)",
                        background: active ? meta.bg : "rgba(0,0,0,0.3)",
                        border: `1px solid ${
                          active ? "rgba(255,90,77,0.55)" : "rgba(255,255,255,0.12)"
                        }`,
                        cursor: "pointer",
                      }}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="quote-amount-input"
                className="block mb-2"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.56rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.65)",
                }}
              >
                OFFICIAL QUOTED PRICE (USD)
              </label>
              <input
                id="quote-amount-input"
                type="number"
                min={0}
                step={50}
                value={quoteAmount}
                onChange={(e) => setQuoteAmount(e.target.value)}
                placeholder={`Est. $${quote.estimatedValue}`}
                style={{
                  width: "100%",
                  background: "rgba(0,0,0,0.45)",
                  border: "1px solid rgba(255,255,255,0.16)",
                  borderRadius: "8px",
                  color: "#ffffff",
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.85rem",
                  padding: "0.52rem 0.8rem",
                  outline: "none",
                }}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="internal-notes-input"
              className="block mb-2"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.56rem",
                letterSpacing: "0.22em",
                color: "rgba(255,255,255,0.65)",
              }}
            >
              INTERNAL STUDIO NOTES
            </label>
            <textarea
              id="internal-notes-input"
              rows={3}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Pricing breakdown, revision notes, deliverable links..."
              style={{
                width: "100%",
                background: "rgba(0,0,0,0.45)",
                border: "1px solid rgba(255,255,255,0.16)",
                borderRadius: "10px",
                color: "#ffffff",
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontSize: "0.9rem",
                padding: "0.75rem 0.9rem",
                outline: "none",
                resize: "vertical",
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-xs text-white/45 hover:text-[#FF5A4D] transition-colors"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  letterSpacing: "0.14em",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                DELETE QUOTE
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDelete(quote.id)}
                  className="px-3 py-1.5 rounded-lg text-xs"
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    background: "#E23829",
                    color: "#ffffff",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  CONFIRM DELETE
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-xs text-white/60 hover:text-white"
                  style={{ background: "transparent", border: "none", cursor: "pointer" }}
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="btn-primary-glow"
              style={{ padding: "0.75rem 1.6rem", cursor: "pointer" }}
            >
              {saving ? "SAVING..." : savedFlag ? "SAVED ✓" : "SAVE CHANGES"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaTile({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className="rounded-xl p-3.5"
      style={{
        background: "rgba(0,0,0,0.42)",
        border: `1px solid ${
          highlight ? "rgba(255,90,77,0.38)" : "rgba(255,255,255,0.1)"
        }`,
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-space-mono), monospace",
          fontSize: "0.52rem",
          letterSpacing: "0.18em",
          color: "rgba(255,255,255,0.52)",
          marginBottom: "0.3rem",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: highlight
            ? '"Bebas Neue", sans-serif'
            : "var(--font-space-grotesk), sans-serif",
          fontSize: highlight ? "1.65rem" : "0.88rem",
          lineHeight: 1.15,
          color: highlight ? "#FF5A4D" : "#ffffff",
        }}
      >
        {value}
      </div>
    </div>
  );
}
