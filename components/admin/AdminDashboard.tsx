"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import {
  deleteQuoteFromFirestore,
  fetchAllQuotes,
  updateQuoteInFirestore,
  type ClientQuote,
  type QuoteStatus,
} from "@/lib/quotes-store";
import QuoteInspectorDrawer, {
  PRIORITY_META,
  STATUS_META,
} from "@/components/admin/QuoteInspectorDrawer";
import NewQuoteModal from "@/components/admin/NewQuoteModal";

type NavTab = "overview" | "pipeline" | "analytics";
type ViewMode = "table" | "kanban";

const KANBAN_STAGES: QuoteStatus[] = [
  "new",
  "reviewing",
  "quoted",
  "in_production",
  "completed",
];

interface AdminDashboardProps {
  adminEmail: string;
}

export default function AdminDashboard({ adminEmail }: AdminDashboardProps) {
  const [quotes, setQuotes] = useState<ClientQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<QuoteStatus | "all">("all");
  const [starredOnly, setStarredOnly] = useState(false);
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);

  const fetchQuotes = useCallback(async () => {
    setRefreshing(true);
    setDbError(null);
    try {
      const list = await fetchAllQuotes();
      setQuotes(list);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Could not load Firestore quotes.";
      setDbError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAllQuotes()
      .then((list) => {
        if (active) setQuotes(list);
      })
      .catch((err: unknown) => {
        if (active) {
          setDbError(
            err instanceof Error ? err.message : "Could not load Firestore quotes."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateQuote = async (
    id: string,
    patch: Partial<
      Pick<ClientQuote, "status" | "priority" | "quoteAmount" | "internalNotes" | "starred">
    >
  ) => {
    await updateQuoteInFirestore(id, patch);
    setQuotes((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, ...patch, updatedAt: new Date().toISOString() } : q
      )
    );
  };

  const handleDeleteQuote = async (id: string) => {
    await deleteQuoteFromFirestore(id);
    setQuotes((prev) => prev.filter((q) => q.id !== id));
    if (selectedQuoteId === id) setSelectedQuoteId(null);
  };

  const handleLogoutClick = async () => {
    await signOut(getFirebaseAuth());
  };

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotes.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (starredOnly && !item.starred) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.brief.toLowerCase().includes(q) ||
        item.services.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [quotes, search, statusFilter, starredOnly]);

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Created",
      "Name",
      "Email",
      "Company",
      "Services",
      "Budget",
      "QuotedUSD",
      "Timeline",
      "Status",
      "Priority",
      "Brief",
    ];
    const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = filteredQuotes.map((q) =>
      [
        q.id,
        q.createdAt,
        q.name,
        q.email,
        q.company,
        q.services.join(" | "),
        q.budget,
        String(q.quoteAmount ?? q.estimatedValue),
        q.timeline,
        q.status,
        q.priority,
        q.brief,
      ]
        .map(escape)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taha-studio-quotes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Analytics metrics
  const metrics = useMemo(() => {
    const total = quotes.length;
    const newCount = quotes.filter((q) => q.status === "new").length;
    const urgentCount = quotes.filter(
      (q) => q.priority === "high" && q.status !== "completed" && q.status !== "archived"
    ).length;

    const activePipelineValue = quotes
      .filter((q) => q.status !== "archived" && q.status !== "completed")
      .reduce((sum, q) => sum + (q.quoteAmount ?? q.estimatedValue), 0);

    const wonRevenue = quotes
      .filter((q) => q.status === "in_production" || q.status === "completed")
      .reduce((sum, q) => sum + (q.quoteAmount ?? q.estimatedValue), 0);

    const wonCount = quotes.filter(
      (q) => q.status === "in_production" || q.status === "completed"
    ).length;
    const conversionRate = total > 0 ? Math.round((wonCount / total) * 100) : 0;

    // Service demand breakdown
    const serviceCounts = new Map<string, number>();
    for (const q of quotes) {
      for (const s of q.services) {
        serviceCounts.set(s, (serviceCounts.get(s) || 0) + 1);
      }
    }
    const topServices = Array.from(serviceCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    // Status counts
    const statusCounts: Record<QuoteStatus, number> = {
      new: 0,
      reviewing: 0,
      quoted: 0,
      in_production: 0,
      completed: 0,
      archived: 0,
    };
    for (const q of quotes) {
      statusCounts[q.status] = (statusCounts[q.status] || 0) + 1;
    }

    return {
      total,
      newCount,
      urgentCount,
      activePipelineValue,
      wonRevenue,
      conversionRate,
      topServices,
      statusCounts,
    };
  }, [quotes]);

  const selectedQuote = useMemo(
    () => quotes.find((q) => q.id === selectedQuoteId) || null,
    [quotes, selectedQuoteId]
  );

  // Recent 6 quotes sorted oldest->newest for velocity chart
  const chartPoints = useMemo(() => {
    const slice = [...quotes].slice(0, 7).reverse();
    if (slice.length === 0) return [];
    const maxVal = Math.max(
      ...slice.map((q) => q.quoteAmount ?? q.estimatedValue),
      1000
    );
    return slice.map((q, idx) => ({
      id: q.id,
      name: q.name.split(" ")[0],
      val: q.quoteAmount ?? q.estimatedValue,
      pct: Math.round(((q.quoteAmount ?? q.estimatedValue) / maxVal) * 100),
      idx,
    }));
  }, [quotes]);

  return (
    <div
      className="min-h-screen text-white flex flex-col lg:flex-row"
      style={{
        cursor: "auto",
        background:
          "linear-gradient(180deg, #060101 0%, #120303 45%, #040101 100%)",
      }}
    >
      {/* ══════════════ LEFT SAAS SIDEBAR ══════════════ */}
      <aside
        className="w-full lg:w-64 shrink-0 flex flex-col justify-between p-5 lg:min-h-screen lg:sticky lg:top-0"
        style={{
          background: "rgba(9, 2, 2, 0.94)",
          borderRight: "1px solid rgba(255, 255, 255, 0.08)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <div>
          {/* Studio Brand */}
          <div className="flex items-center justify-between lg:justify-start gap-3 pb-5 mb-5 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: "#FF5A4D", boxShadow: "0 0 12px #FF5A4D" }}
              />
              <div>
                <div
                  style={{
                    fontFamily: '"Bebas Neue", sans-serif',
                    fontSize: "1.25rem",
                    letterSpacing: "0.14em",
                    lineHeight: 1,
                    color: "#ffffff",
                  }}
                >
                  TAHA STUDIO
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    fontSize: "0.52rem",
                    letterSpacing: "0.24em",
                    color: "#FF5A4D",
                    marginTop: "2px",
                  }}
                >
                  ADMIN OS
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogoutClick}
              className="lg:hidden text-xs text-white/60 hover:text-white font-mono"
              style={{ cursor: "pointer" }}
            >
              SIGN OUT
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {(
              [
                { id: "overview", label: "OVERVIEW", badge: null },
                {
                  id: "pipeline",
                  label: "QUOTES PIPELINE",
                  badge: metrics.newCount > 0 ? metrics.newCount : null,
                },
                { id: "analytics", label: "ANALYTICS", badge: null },
              ] as const
            ).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all shrink-0"
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    fontSize: "0.62rem",
                    letterSpacing: "0.16em",
                    color: active ? "#ffffff" : "rgba(255,255,255,0.62)",
                    background: active
                      ? "linear-gradient(135deg, rgba(226,56,41,0.28) 0%, rgba(255,90,77,0.12) 100%)"
                      : "transparent",
                    border: `1px solid ${
                      active ? "rgba(255,90,77,0.5)" : "transparent"
                    }`,
                    cursor: "pointer",
                  }}
                >
                  <span>{item.label}</span>
                  {item.badge !== null && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[0.55rem]"
                      style={{
                        background: "#E23829",
                        color: "#ffffff",
                        fontWeight: 700,
                      }}
                    >
                      {item.badge} NEW
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Actions */}
        <div className="hidden lg:flex flex-col gap-2 pt-5 border-t border-white/10">
          <div
            className="px-3.5 py-2 rounded-lg bg-white/[0.03] border border-white/10 truncate"
            title={adminEmail}
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.54rem",
              letterSpacing: "0.08em",
              color: "rgba(255,255,255,0.65)",
            }}
          >
            {adminEmail}
          </div>
          <Link
            href="/"
            className="px-3.5 py-2 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors flex items-center justify-between"
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.58rem",
              letterSpacing: "0.16em",
              textDecoration: "none",
              cursor: "pointer",
            }}
          >
            <span>LIVE WEBSITE</span>
            <span>↗</span>
          </Link>
          <Link
            href="/start-a-project"
            className="px-3.5 py-2 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors flex items-center justify-between"
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.58rem",
              letterSpacing: "0.16em",
              textDecoration: "none",
              cursor: "pointer",
            }}
          >
            <span>QUOTE FORM</span>
            <span>↗</span>
          </Link>
          <button
            type="button"
            onClick={handleLogoutClick}
            className="mt-2 px-3.5 py-2.5 rounded-lg text-left text-[#FF7A70] hover:bg-[#E23829]/15 transition-colors"
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              fontSize: "0.58rem",
              letterSpacing: "0.16em",
              border: "1px solid rgba(255,90,77,0.28)",
              background: "transparent",
              cursor: "pointer",
            }}
          >
            SIGN OUT →
          </button>
        </div>
      </aside>

      {/* ══════════════ MAIN WORKSPACE ══════════════ */}
      <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10 space-y-7">
        {/* Top Command Header */}
        <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <div className="section-label" style={{ fontSize: "0.6rem" }}>
              TAHA EL MAANAOUI · CLIENT QUOTES CRM
            </div>
            <h1
              style={{
                fontFamily: '"Bebas Neue", sans-serif',
                fontSize: "clamp(2.4rem, 4vw, 3.4rem)",
                lineHeight: 0.95,
                color: "#ffffff",
                marginTop: "0.25rem",
              }}
            >
              {activeTab === "overview"
                ? "STUDIO COMMAND OVERVIEW"
                : activeTab === "pipeline"
                ? "CLIENT QUOTES PIPELINE"
                : "REVENUE & DEMAND ANALYTICS"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search client, ID, service..."
                className="w-full sm:w-64 rounded-full px-4 py-2 bg-black/55 border border-white/15 text-sm text-white placeholder:text-white/40 outline-none focus:border-[#FF5A4D]"
              />
            </div>

            <button
              type="button"
              onClick={fetchQuotes}
              className="pill-btn text-white/80 hover:text-white"
              style={{ cursor: "pointer" }}
            >
              {refreshing ? "SYNCING..." : "↻ REFRESH"}
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="pill-btn text-white/80 hover:text-white"
              style={{ cursor: "pointer" }}
            >
              EXPORT CSV
            </button>

            <button
              type="button"
              onClick={() => setNewModalOpen(true)}
              className="btn-primary-glow"
              style={{ padding: "0.62rem 1.25rem", fontSize: "0.64rem", cursor: "pointer" }}
            >
              + NEW QUOTE
            </button>
          </div>
        </header>

        {/* Firestore Permissions / Connection Banner */}
        {dbError && (
          <div
            className="rounded-xl p-4 text-xs"
            style={{
              fontFamily: "var(--font-space-mono), monospace",
              background: "rgba(226, 56, 41, 0.16)",
              border: "1px solid rgba(255, 90, 77, 0.5)",
              color: "#ffb4ad",
              lineHeight: 1.6,
            }}
          >
            FIRESTORE NOTICE: {dbError} — Make sure Cloud Firestore is created and{" "}
            <code className="text-white">firestore.rules</code> is deployed in your Firebase project.
          </div>
        )}

        {/* ══════════════ KPI CARDS ══════════════ */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            label="TOTAL QUOTES"
            value={String(metrics.total)}
            sub={`${metrics.newCount} awaiting review`}
            accent="#FF5A4D"
          />
          <KpiCard
            label="ACTIVE PIPELINE"
            value={`$${metrics.activePipelineValue.toLocaleString()}`}
            sub="Estimated + quoted leads"
            accent="#60A5FA"
          />
          <KpiCard
            label="WON / IN PRODUCTION"
            value={`$${metrics.wonRevenue.toLocaleString()}`}
            sub="Active & delivered projects"
            accent="#34D399"
          />
          <KpiCard
            label="CONVERSION & PRIORITY"
            value={`${metrics.conversionRate}%`}
            sub={`${metrics.urgentCount} urgent ASAP leads`}
            accent="#FBBF24"
          />
        </section>

        {/* ══════════════ ANALYTICS CHARTS (Overview & Analytics) ══════════════ */}
        {(activeTab === "overview" || activeTab === "analytics") && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Pipeline Breakdown & Velocity */}
            <div
              className="lg:col-span-7 rounded-2xl p-5 md:p-6 flex flex-col justify-between gap-6"
              style={{
                background:
                  "linear-gradient(155deg, rgba(28, 6, 6, 0.84) 0%, rgba(10, 2, 2, 0.94) 100%)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="section-label" style={{ fontSize: "0.56rem" }}>
                    DEAL VELOCITY
                  </div>
                  <h2
                    style={{
                      fontFamily: '"Bebas Neue", sans-serif',
                      fontSize: "1.65rem",
                      color: "#ffffff",
                    }}
                  >
                    RECENT QUOTE VALUES (USD)
                  </h2>
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    fontSize: "0.58rem",
                    color: "rgba(255,255,255,0.55)",
                  }}
                >
                  LAST {chartPoints.length} INQUIRIES
                </span>
              </div>

              {/* Clean CSS/SVG Bar Velocity Chart */}
              <div className="grid grid-cols-7 gap-2.5 items-end h-40 pt-4">
                {chartPoints.length > 0 ? (
                  chartPoints.map((pt) => (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setSelectedQuoteId(pt.id)}
                      className="group flex flex-col items-center gap-2 h-full justify-end"
                      style={{ cursor: "pointer", background: "transparent", border: "none" }}
                    >
                      <span
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-[0.58rem] font-mono text-[#FF5A4D]"
                      >
                        ${pt.val}
                      </span>
                      <div
                        className="w-full rounded-t-lg transition-all duration-500 group-hover:brightness-125"
                        style={{
                          height: `${Math.max(pt.pct, 14)}%`,
                          background:
                            "linear-gradient(180deg, #FF5A4D 0%, rgba(226,56,41,0.35) 100%)",
                          border: "1px solid rgba(255,90,77,0.45)",
                        }}
                      />
                      <span
                        className="truncate max-w-full"
                        style={{
                          fontFamily: "var(--font-space-mono), monospace",
                          fontSize: "0.54rem",
                          color: "rgba(255,255,255,0.62)",
                        }}
                      >
                        {pt.name}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="col-span-7 text-center text-sm text-white/45 py-10">
                    No quotes yet.
                  </div>
                )}
              </div>

              {/* Funnel Status Distribution Strip */}
              <div className="pt-4 border-t border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <span
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.55rem",
                      letterSpacing: "0.18em",
                      color: "rgba(255,255,255,0.55)",
                    }}
                  >
                    PIPELINE STAGE MIX
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {KANBAN_STAGES.map((st) => (
                      <span
                        key={st}
                        style={{
                          fontFamily: "var(--font-space-mono), monospace",
                          fontSize: "0.54rem",
                          color: STATUS_META[st].color,
                        }}
                      >
                        {STATUS_META[st].label}: {metrics.statusCounts[st]}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-black/50">
                  {KANBAN_STAGES.map((st) => {
                    const pct =
                      metrics.total > 0
                        ? (metrics.statusCounts[st] / metrics.total) * 100
                        : 0;
                    if (pct === 0) return null;
                    return (
                      <div
                        key={st}
                        style={{
                          width: `${pct}%`,
                          background: STATUS_META[st].color,
                        }}
                        title={`${STATUS_META[st].label}: ${metrics.statusCounts[st]}`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Top Requested Services */}
            <div
              className="lg:col-span-5 rounded-2xl p-5 md:p-6 flex flex-col justify-between"
              style={{
                background:
                  "linear-gradient(155deg, rgba(28, 6, 6, 0.84) 0%, rgba(10, 2, 2, 0.94) 100%)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <div className="mb-4">
                <div className="section-label" style={{ fontSize: "0.56rem" }}>
                  CLIENT DEMAND
                </div>
                <h2
                  style={{
                    fontFamily: '"Bebas Neue", sans-serif',
                    fontSize: "1.65rem",
                    color: "#ffffff",
                  }}
                >
                  TOP REQUESTED SERVICES
                </h2>
              </div>

              <div className="space-y-3.5 flex-1">
                {metrics.topServices.length > 0 ? (
                  metrics.topServices.map(([srv, count]) => {
                    const max = metrics.topServices[0][1] || 1;
                    const widthPct = Math.round((count / max) * 100);
                    return (
                      <div key={srv}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-white/85 truncate pr-3">{srv}</span>
                          <span className="font-mono text-[#FF5A4D] text-[0.65rem]">
                            {count} {count === 1 ? "quote" : "quotes"}
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${widthPct}%`,
                              background:
                                "linear-gradient(90deg, #E23829 0%, #FF5A4D 100%)",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-sm text-white/45 py-8 text-center">
                    Services demand appears once quotes arrive.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ══════════════ QUOTES TABLE / KANBAN WORKSPACE ══════════════ */}
        {activeTab !== "analytics" && (
          <section
            className="rounded-2xl p-5 md:p-6"
            style={{
              background:
                "linear-gradient(155deg, rgba(22, 4, 4, 0.9) 0%, rgba(8, 2, 2, 0.96) 100%)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            {/* Toolbar: Status Filters & View Switch */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-2">
                {(["all", ...KANBAN_STAGES, "archived"] as const).map((st) => {
                  const active = statusFilter === st;
                  const count =
                    st === "all" ? quotes.length : metrics.statusCounts[st];
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className="px-3 py-1.5 rounded-full text-xs transition-all"
                      style={{
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.58rem",
                        letterSpacing: "0.14em",
                        color: active ? "#ffffff" : "rgba(255,255,255,0.65)",
                        background: active
                          ? "rgba(226, 56, 41, 0.28)"
                          : "rgba(255,255,255,0.04)",
                        border: `1px solid ${
                          active ? "#FF5A4D" : "rgba(255,255,255,0.12)"
                        }`,
                        cursor: "pointer",
                      }}
                    >
                      {st === "all" ? "ALL" : STATUS_META[st].label} ({count})
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setStarredOnly((p) => !p)}
                  className="px-3 py-1.5 rounded-full text-xs transition-all"
                  style={{
                    fontFamily: "var(--font-space-mono), monospace",
                    fontSize: "0.58rem",
                    letterSpacing: "0.14em",
                    color: starredOnly ? "#FF5A4D" : "rgba(255,255,255,0.65)",
                    background: starredOnly
                      ? "rgba(226, 56, 41, 0.2)"
                      : "rgba(255,255,255,0.04)",
                    border: `1px solid ${
                      starredOnly ? "#FF5A4D" : "rgba(255,255,255,0.12)"
                    }`,
                    cursor: "pointer",
                  }}
                >
                  ★ STARRED
                </button>
              </div>

              <div className="flex items-center gap-1.5 p-1 rounded-full bg-black/50 border border-white/10 self-start">
                {(["table", "kanban"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className="px-3.5 py-1 rounded-full text-xs transition-colors"
                    style={{
                      fontFamily: "var(--font-space-mono), monospace",
                      fontSize: "0.56rem",
                      letterSpacing: "0.16em",
                      background: viewMode === mode ? "#E23829" : "transparent",
                      color: viewMode === mode ? "#ffffff" : "rgba(255,255,255,0.62)",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    {mode.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-16 text-center text-white/55 font-mono text-xs tracking-widest">
                LOADING STUDIO QUOTES...
              </div>
            ) : filteredQuotes.length === 0 ? (
              <div className="py-16 text-center">
                <div className="font-display text-3xl text-white/80">
                  NO MATCHING QUOTES
                </div>
                <p className="text-sm text-white/50 mt-2">
                  Try clearing your search or filters, or log a new quote manually.
                </p>
              </div>
            ) : viewMode === "table" ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr
                      style={{
                        borderBottom: "1px solid rgba(255,255,255,0.1)",
                        fontFamily: "var(--font-space-mono), monospace",
                        fontSize: "0.56rem",
                        letterSpacing: "0.18em",
                        color: "rgba(255,255,255,0.5)",
                      }}
                    >
                      <th className="py-3 pr-3">★</th>
                      <th className="py-3 px-3">QUOTE ID</th>
                      <th className="py-3 px-3">CLIENT / BRAND</th>
                      <th className="py-3 px-3">SERVICES</th>
                      <th className="py-3 px-3">VALUE</th>
                      <th className="py-3 px-3">PRIORITY</th>
                      <th className="py-3 px-3">STATUS</th>
                      <th className="py-3 px-3">DATE</th>
                      <th className="py-3 pl-3 text-right">ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredQuotes.map((q) => {
                      const stMeta = STATUS_META[q.status];
                      const prMeta = PRIORITY_META[q.priority];
                      return (
                        <tr
                          key={q.id}
                          onClick={() => setSelectedQuoteId(q.id)}
                          className="group hover:bg-white/[0.03] transition-colors"
                          style={{
                            borderBottom: "1px solid rgba(255,255,255,0.06)",
                            cursor: "pointer",
                          }}
                        >
                          <td
                            className="py-3.5 pr-3"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateQuote(q.id, { starred: !q.starred });
                            }}
                          >
                            <button
                              type="button"
                              aria-label="Toggle star"
                              style={{
                                color: q.starred ? "#FF5A4D" : "rgba(255,255,255,0.28)",
                                background: "transparent",
                                border: "none",
                                cursor: "pointer",
                                fontSize: "0.95rem",
                              }}
                            >
                              ★
                            </button>
                          </td>
                          <td
                            className="py-3.5 px-3"
                            style={{
                              fontFamily: "var(--font-space-mono), monospace",
                              fontSize: "0.68rem",
                              color: "#FF5A4D",
                            }}
                          >
                            {q.id}
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="text-sm font-medium text-white">
                              {q.name}
                            </div>
                            <div className="text-xs text-white/50">
                              {q.company ? `${q.company} · ` : ""}
                              {q.email}
                            </div>
                          </td>
                          <td className="py-3.5 px-3 max-w-[230px]">
                            <div className="flex flex-wrap gap-1">
                              {q.services.slice(0, 2).map((s) => (
                                <span
                                  key={s}
                                  className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[0.62rem] text-white/80"
                                >
                                  {s}
                                </span>
                              ))}
                              {q.services.length > 2 && (
                                <span className="text-[0.62rem] text-[#FF5A4D] font-mono">
                                  +{q.services.length - 2}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="font-mono text-sm text-white">
                              ${(q.quoteAmount ?? q.estimatedValue).toLocaleString()}
                            </div>
                            <div className="text-[0.65rem] text-white/45">
                              {q.quoteAmount !== null ? "Quoted" : q.budget}
                            </div>
                          </td>
                          <td className="py-3.5 px-3">
                            <span
                              className="px-2 py-0.5 rounded text-[0.58rem] font-mono"
                              style={{
                                color: prMeta.color,
                                background: prMeta.bg,
                              }}
                            >
                              {prMeta.label}
                            </span>
                          </td>
                          <td
                            className="py-3.5 px-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <select
                              value={q.status}
                              onChange={(e) =>
                                handleUpdateQuote(q.id, {
                                  status: e.target.value as QuoteStatus,
                                })
                              }
                              className="rounded-full px-2.5 py-1 text-[0.6rem] font-mono outline-none"
                              style={{
                                color: stMeta.color,
                                background: stMeta.bg,
                                border: `1px solid ${stMeta.border}`,
                                cursor: "pointer",
                              }}
                            >
                              {(Object.keys(STATUS_META) as QuoteStatus[]).map((st) => (
                                <option
                                  key={st}
                                  value={st}
                                  style={{ background: "#0d0202", color: "#ffffff" }}
                                >
                                  {STATUS_META[st].label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-3 text-xs text-white/55 font-mono">
                            {new Date(q.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 pl-3 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedQuoteId(q.id);
                              }}
                              className="px-3 py-1 rounded-full text-[0.6rem] font-mono text-white/80 hover:text-white border border-white/15 hover:border-[#FF5A4D] transition-colors"
                              style={{ cursor: "pointer" }}
                            >
                              INSPECT →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              /* ── Kanban Pipeline Board ── */
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                {KANBAN_STAGES.map((stage) => {
                  const stageQuotes = filteredQuotes.filter((q) => q.status === stage);
                  const stageVal = stageQuotes.reduce(
                    (s, q) => s + (q.quoteAmount ?? q.estimatedValue),
                    0
                  );
                  const stMeta = STATUS_META[stage];

                  return (
                    <div
                      key={stage}
                      className="rounded-xl p-3.5 flex flex-col gap-3 min-h-[320px]"
                      style={{
                        background: "rgba(0,0,0,0.42)",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}
                    >
                      <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ background: stMeta.color }}
                          />
                          <span
                            style={{
                              fontFamily: "var(--font-space-mono), monospace",
                              fontSize: "0.6rem",
                              letterSpacing: "0.14em",
                              color: "#ffffff",
                            }}
                          >
                            {stMeta.label} ({stageQuotes.length})
                          </span>
                        </div>
                        <span className="font-mono text-[0.6rem] text-white/55">
                          ${stageVal.toLocaleString()}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {stageQuotes.map((q) => (
                          <div
                            key={q.id}
                            onClick={() => setSelectedQuoteId(q.id)}
                            className="rounded-xl p-3.5 bg-[#120404] border border-white/10 hover:border-[#FF5A4D]/65 transition-all"
                            style={{ cursor: "pointer" }}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-mono text-[0.58rem] text-[#FF5A4D]">
                                {q.id}
                              </span>
                              <span className="font-mono text-[0.62rem] text-white font-semibold">
                                ${(q.quoteAmount ?? q.estimatedValue).toLocaleString()}
                              </span>
                            </div>
                            <div className="text-sm font-medium text-white truncate">
                              {q.name}
                            </div>
                            {q.company && (
                              <div className="text-xs text-white/50 truncate">
                                {q.company}
                              </div>
                            )}
                            <div className="flex flex-wrap gap-1 mt-2.5">
                              {q.services.slice(0, 2).map((s) => (
                                <span
                                  key={s}
                                  className="px-2 py-0.5 rounded bg-white/5 text-[0.55rem] text-white/75"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Slide-over Quote Detail Inspector */}
      {selectedQuote && (
        <QuoteInspectorDrawer
          key={selectedQuote.id}
          quote={selectedQuote}
          onClose={() => setSelectedQuoteId(null)}
          onUpdate={handleUpdateQuote}
          onDelete={handleDeleteQuote}
        />
      )}

      {/* Manual New Quote Modal */}
      <NewQuoteModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onCreated={(created) => {
          setQuotes((prev) => [created, ...prev]);
          setSelectedQuoteId(created.id);
        }}
      />
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <div
      className="stat-card flex flex-col justify-between"
      style={{
        padding: "1.35rem 1.25rem",
        borderTopColor: accent,
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-space-mono), monospace",
          fontSize: "0.56rem",
          letterSpacing: "0.2em",
          color: "rgba(255,255,255,0.62)",
        }}
      >
        {label}
      </div>
      <div
        className="my-2"
        style={{
          fontFamily: '"Bebas Neue", sans-serif',
          fontSize: "2.65rem",
          lineHeight: 0.95,
          color: "#ffffff",
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: "var(--font-space-grotesk), sans-serif",
          fontSize: "0.78rem",
          color: accent,
        }}
      >
        {sub}
      </div>
    </div>
  );
}
