"use client";
import { useState } from "react";
import Link from "next/link";

interface AdminLoginProps {
  onSuccess: () => void;
}

export default function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Invalid studio password.");
        setLoading(false);
        return;
      }

      onSuccess();
    } catch {
      setError("Connection error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden"
      style={{
        cursor: "auto",
        background:
          "radial-gradient(circle at 50% 42%, rgba(226, 56, 41, 0.22) 0%, #140202 48%, #020000 100%)",
      }}
    >
      {/* Blueprint grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(226,56,41,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(226,56,41,0.05) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <div
        className="relative z-10 w-full max-w-md rounded-2xl p-7 sm:p-9"
        style={{
          background:
            "linear-gradient(155deg, rgba(28, 6, 6, 0.94) 0%, rgba(8, 2, 2, 0.98) 100%)",
          border: "1px solid rgba(255, 90, 77, 0.35)",
          borderTop: "2px solid #FF5A4D",
          boxShadow: "0 30px 90px rgba(0, 0, 0, 0.85), 0 0 45px rgba(226, 56, 41, 0.18)",
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 border border-white/15">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: "#FF5A4D", boxShadow: "0 0 8px #FF5A4D" }}
            />
            <span
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.58rem",
                letterSpacing: "0.22em",
                color: "#ffffff",
              }}
            >
              STUDIO ADMIN OS
            </span>
          </div>

          <Link
            href="/"
            className="text-white/60 hover:text-white transition-colors"
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.58rem",
              letterSpacing: "0.18em",
              textDecoration: "none",
              cursor: "pointer",
            }}
          >
            ← SITE
          </Link>
        </div>

        <h1
          style={{
            fontFamily: '"Bebas Neue", sans-serif',
            fontSize: "3.1rem",
            lineHeight: 0.92,
            color: "#ffffff",
            letterSpacing: "0.03em",
          }}
        >
          TAHA EL MAANAOUI
          <span className="block text-[#FF5A4D]">QUOTE COMMAND</span>
        </h1>
        <p
          className="mt-2.5 mb-7"
          style={{
            fontFamily: "var(--font-space-grotesk), sans-serif",
            fontSize: "0.9rem",
            color: "rgba(255,255,255,0.7)",
            lineHeight: 1.55,
          }}
        >
          Sign in to review incoming client briefs, manage production stages, and track studio revenue.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.58rem",
                letterSpacing: "0.22em",
                color: "rgba(255,255,255,0.78)",
                display: "block",
                marginBottom: "0.55rem",
              }}
            >
              ADMIN ACCESS PASSWORD
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter studio password"
                style={{
                  width: "100%",
                  background: "rgba(0, 0, 0, 0.55)",
                  border: `1px solid ${error ? "#FF5A4D" : "rgba(255,255,255,0.16)"}`,
                  borderRadius: "10px",
                  color: "#ffffff",
                  fontFamily: "var(--font-space-grotesk), sans-serif",
                  fontSize: "0.96rem",
                  padding: "0.85rem 4.2rem 0.85rem 1rem",
                  outline: "none",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
                style={{
                  fontFamily: "var(--font-space-mono), monospace",
                  fontSize: "0.56rem",
                  letterSpacing: "0.14em",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>

          {error && (
            <div
              className="rounded-lg px-3.5 py-2.5 text-xs"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                background: "rgba(226, 56, 41, 0.16)",
                border: "1px solid rgba(255, 90, 77, 0.5)",
                color: "#ffb4ad",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary-glow w-full justify-center"
            style={{
              padding: "1rem 1.5rem",
              cursor: "pointer",
              opacity: loading ? 0.65 : 1,
            }}
          >
            {loading ? "VERIFYING..." : "UNLOCK DASHBOARD"} {!loading && <span>→</span>}
          </button>
        </form>

        <div
          className="mt-6 pt-4 text-center"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.08)",
            fontFamily: "var(--font-space-mono), monospace",
            fontSize: "0.54rem",
            letterSpacing: "0.16em",
            color: "rgba(255,255,255,0.45)",
            lineHeight: 1.7,
          }}
        >
          PROTECTED BY HTTP-ONLY SIGNED SESSION COOKIE
        </div>
      </div>
    </div>
  );
}
