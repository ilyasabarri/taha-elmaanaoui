"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminDashboard from "@/components/admin/AdminDashboard";

export default function AdminClientShell() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const auth = getFirebaseAuth();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  if (!authReady) {
    return (
      <div
        className="min-h-screen flex items-center justify-center text-white"
        style={{
          cursor: "auto",
          background:
            "radial-gradient(circle at 50% 42%, rgba(226, 56, 41, 0.2) 0%, #090202 55%, #000000 100%)",
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-space-mono), monospace",
            fontSize: "0.68rem",
            letterSpacing: "0.28em",
            color: "rgba(255,255,255,0.65)",
          }}
        >
          CONNECTING TO STUDIO AUTH...
        </div>
      </div>
    );
  }

  if (!user) {
    return <AdminLogin />;
  }

  return <AdminDashboard adminEmail={user.email || "Admin"} />;
}
