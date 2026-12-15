"use client";
import { useState } from "react";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
        setError("Invalid admin email or password.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many attempts. Please wait a moment and try again.");
      } else {
        setError("Unable to sign in. Verify Email/Password auth is enabled in Firebase.");
      }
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
          Sign in with your Firebase admin account to review incoming client briefs and manage projects.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              style={{
                fontFamily: "var(--font-space-mono), monospace",
                fontSize: "0.58rem",
                letterSpacing: "0.22em",
                color: "rgba(255,255,255,0.78)",
                display: "block",
                marginBottom: "0.55rem",
              }}
            >
              ADMIN EMAIL
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@tahaelmaanaoui.com"
              style={{
                width: "100%",
                background: "rgba(0, 0, 0, 0.55)",
                border: `1px solid ${error ? "#FF5A4D" : "rgba(255,255,255,0.16)"}`,
                borderRadius: "10px",
                color: "#ffffff",
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontSize: "0.96rem",
                padding: "0.85rem 1rem",
                outline: "none",
              }}
            />
          </div>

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
              PASSWORD
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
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
            {loading ? "SIGNING IN..." : "UNLOCK DASHBOARD"} {!loading && <span>→</span>}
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
          SECURED BY FIREBASE AUTHENTICATION &amp; FIRESTORE RULES
        </div>
      </div>
    </div>
  );
}
