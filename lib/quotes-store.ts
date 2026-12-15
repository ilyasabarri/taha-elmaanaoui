import { promises as fs } from "fs";
import path from "path";

export type QuoteStatus =
  | "new"
  | "reviewing"
  | "quoted"
  | "in_production"
  | "completed"
  | "archived";

export type QuotePriority = "high" | "normal" | "low";

export interface ClientQuote {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  email: string;
  company: string;
  referenceUrl: string;
  services: string[];
  budget: string;
  estimatedValue: number;
  quoteAmount: number | null;
  timeline: string;
  brief: string;
  status: QuoteStatus;
  priority: QuotePriority;
  internalNotes: string;
  starred: boolean;
}

const DATA_DIR = path.join(process.cwd(), "data");
const QUOTES_FILE = path.join(DATA_DIR, "quotes.json");

let writeQueue: Promise<void> = Promise.resolve();

export function parseBudgetEstimate(budget: string): number {
  const normalized = budget.toLowerCase();
  if (!normalized) return 1000;
  if (normalized.includes("500") && (normalized.includes("under") || normalized.includes("moins"))) return 400;
  if (normalized.includes("500") && normalized.includes("1")) return 1000;
  if (normalized.includes("1,500") || normalized.includes("1 500")) return 2250;
  if (normalized.includes("3,000") || normalized.includes("3 000")) return 4000;
  if (normalized.includes("5,000") || normalized.includes("5 000")) return 6000;
  return 1500;
}

export function inferPriority(timeline: string, budgetEstimate: number): QuotePriority {
  const tl = timeline.toLowerCase();
  if (tl.includes("asap") || tl.includes("urgent") || budgetEstimate >= 4000) {
    return "high";
  }
  if (tl.includes("flexible")) {
    return "low";
  }
  return "normal";
}

function buildSeedQuotes(): ClientQuote[] {
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();

  return [
    {
      id: "QT-2026-005",
      createdAt: daysAgo(0),
      updatedAt: daysAgo(0),
      name: "Yassine Benali",
      email: "yassine@atlascommerce.ma",
      company: "Atlas Skincare",
      referenceUrl: "https://drive.google.com/drive/folders/example-atlas",
      services: ["UGC & Product Ads", "Shorts / Reels / TikTok"],
      budget: "$1,500 – $3,000",
      estimatedValue: 2250,
      quoteAmount: 2400,
      timeline: "ASAP (48–72h)",
      brief:
        "Launching a new Vitamin C serum campaign across Meta and TikTok. Need 6 hook variations with kinetic captions, crisp SFX, and product callouts.",
      status: "new",
      priority: "high",
      internalNotes: "High-intent e-commerce launch. Send 3-hook bundle pricing.",
      starred: true,
    },
    {
      id: "QT-2026-004",
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
      name: "Sarah Vance",
      email: "sarah@vancesaas.io",
      company: "MetricFlow AI",
      referenceUrl: "https://metricflow.io/demo-raw",
      services: ["Podcasts & SaaS Demos", "Video Sales Letters (VSL)"],
      budget: "$3,000 – $5,000",
      estimatedValue: 4000,
      quoteAmount: 3800,
      timeline: "1 – 2 Weeks",
      brief:
        "We need a 90-second SaaS product launch video with smooth UI zooms, cursor animation, and an energetic VSL cut for our homepage hero.",
      status: "quoted",
      priority: "high",
      internalNotes: "Proposal sent for $3,800 including 2 revision rounds.",
      starred: true,
    },
    {
      id: "QT-2026-003",
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
      name: "Karim El Fassi",
      email: "karim@controlaprod.com",
      company: "Controla Prod",
      referenceUrl: "https://vimeo.com/example-reel",
      services: ["Brand Commercials", "Custom Video Edit On Demand"],
      budget: "$1,500 – $3,000",
      estimatedValue: 2250,
      quoteAmount: 2600,
      timeline: "1 – 2 Weeks",
      brief:
        "Need full post-production (cut, sound design, DaVinci grade) on a 60s luxury hospitality brand film shot on RED.",
      status: "in_production",
      priority: "normal",
      internalNotes: "Rough cut approved. Finishing sound design & film emulation.",
      starred: false,
    },
    {
      id: "QT-2026-002",
      createdAt: daysAgo(6),
      updatedAt: daysAgo(4),
      name: "Lina Moreau",
      email: "lina@moreaustudio.fr",
      company: "Moreau Architecture",
      referenceUrl: "",
      services: ["YouTube Vlogs & Talking Head", "Shorts / Reels / TikTok"],
      budget: "$500 – $1,500",
      estimatedValue: 1000,
      quoteAmount: 1200,
      timeline: "Ongoing Retainer",
      brief:
        "Looking for a monthly partner for 2 YouTube architectural walkthrough episodes and 8 vertical Reels per month.",
      status: "reviewing",
      priority: "normal",
      internalNotes: "Reviewing raw Sony FX3 test footage before locking retainer.",
      starred: false,
    },
    {
      id: "QT-2026-001",
      createdAt: daysAgo(11),
      updatedAt: daysAgo(7),
      name: "Omar Tazi",
      email: "omar@podcasna.ma",
      company: "Podcasna",
      referenceUrl: "https://youtube.com/@podcasna",
      services: ["Podcasts & SaaS Demos", "Brand Commercials"],
      budget: "$1,500 – $3,000",
      estimatedValue: 2250,
      quoteAmount: 2100,
      timeline: "1 Month",
      brief:
        "Multi-cam podcast launch teaser plus 10 high-retention vertical clips with animated subtitles and sound polish.",
      status: "completed",
      priority: "normal",
      internalNotes: "Delivered final 4K masters + project archive.",
      starred: false,
    },
  ];
}

async function ensureQuotesFile(): Promise<ClientQuote[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(QUOTES_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as ClientQuote[];
  } catch {
    // Initialize store with initial studio records on first run
  }
  const seed = buildSeedQuotes();
  await fs.writeFile(QUOTES_FILE, JSON.stringify(seed, null, 2), "utf8");
  return seed;
}

async function writeQuotesAtomic(quotes: ClientQuote[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = `${QUOTES_FILE}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(quotes, null, 2), "utf8");
  await fs.rename(tmpFile, QUOTES_FILE);
}

export async function getAllQuotes(): Promise<ClientQuote[]> {
  const quotes = await ensureQuotesFile();
  return [...quotes].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createQuote(input: {
  name: string;
  email: string;
  company?: string;
  referenceUrl?: string;
  services?: string[];
  budget?: string;
  timeline?: string;
  brief: string;
}): Promise<ClientQuote> {
  let created!: ClientQuote;

  writeQueue = writeQueue.then(async () => {
    const quotes = await ensureQuotesFile();
    const nowIso = new Date().toISOString();
    const nextNum = quotes.reduce((max, q) => {
      const m = q.id.match(/(\d+)$/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0) + 1;

    const budgetStr = (input.budget || "").trim();
    const timelineStr = (input.timeline || "").trim();
    const estimatedValue = parseBudgetEstimate(budgetStr);

    created = {
      id: `QT-2026-${String(nextNum).padStart(3, "0")}`,
      createdAt: nowIso,
      updatedAt: nowIso,
      name: input.name.trim(),
      email: input.email.trim(),
      company: (input.company || "").trim(),
      referenceUrl: (input.referenceUrl || "").trim(),
      services: Array.isArray(input.services) ? input.services.slice(0, 12) : [],
      budget: budgetStr || "Not specified",
      estimatedValue,
      quoteAmount: null,
      timeline: timelineStr || "Flexible",
      brief: input.brief.trim(),
      status: "new",
      priority: inferPriority(timelineStr, estimatedValue),
      internalNotes: "",
      starred: false,
    };

    quotes.unshift(created);
    await writeQuotesAtomic(quotes);
  });

  await writeQueue;
  return created;
}

export async function updateQuote(
  id: string,
  patch: Partial<
    Pick<ClientQuote, "status" | "priority" | "quoteAmount" | "internalNotes" | "starred">
  >
): Promise<ClientQuote | null> {
  let updated: ClientQuote | null = null;

  writeQueue = writeQueue.then(async () => {
    const quotes = await ensureQuotesFile();
    const idx = quotes.findIndex((q) => q.id === id);
    if (idx === -1) return;

    const current = quotes[idx];
    updated = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    quotes[idx] = updated;
    await writeQuotesAtomic(quotes);
  });

  await writeQueue;
  return updated;
}

export async function deleteQuote(id: string): Promise<boolean> {
  let deleted = false;

  writeQueue = writeQueue.then(async () => {
    const quotes = await ensureQuotesFile();
    const next = quotes.filter((q) => q.id !== id);
    if (next.length !== quotes.length) {
      deleted = true;
      await writeQuotesAtomic(next);
    }
  });

  await writeQueue;
  return deleted;
}
