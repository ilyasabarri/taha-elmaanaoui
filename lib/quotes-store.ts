import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";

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

const QUOTES_COLLECTION = "quotes";

export function parseBudgetEstimate(budget: string): number {
  const normalized = budget.toLowerCase();
  if (!normalized) return 1000;
  if (
    normalized.includes("500") &&
    (normalized.includes("under") || normalized.includes("moins"))
  )
    return 400;
  if (normalized.includes("500") && normalized.includes("1")) return 1000;
  if (normalized.includes("1,500") || normalized.includes("1 500")) return 2250;
  if (normalized.includes("3,000") || normalized.includes("3 000")) return 4000;
  if (normalized.includes("5,000") || normalized.includes("5 000")) return 6000;
  return 1500;
}

export function inferPriority(
  timeline: string,
  budgetEstimate: number
): QuotePriority {
  const tl = timeline.toLowerCase();
  if (tl.includes("asap") || tl.includes("urgent") || budgetEstimate >= 4000) {
    return "high";
  }
  if (tl.includes("flexible")) {
    return "low";
  }
  return "normal";
}

function generateQuoteId(): string {
  const now = new Date();
  const yr = now.getFullYear();
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `QT-${yr}-${suffix}`;
}

export async function fetchAllQuotes(): Promise<ClientQuote[]> {
  const db = getFirebaseDb();
  const q = query(
    collection(db, QUOTES_COLLECTION),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    ...(d.data() as Omit<ClientQuote, "id">),
    id: d.id,
  }));
}

export async function submitQuoteToFirestore(input: {
  name: string;
  email: string;
  company?: string;
  referenceUrl?: string;
  services?: string[];
  budget?: string;
  timeline?: string;
  brief: string;
}): Promise<ClientQuote> {
  const db = getFirebaseDb();
  const id = generateQuoteId();
  const nowIso = new Date().toISOString();
  const budgetStr = (input.budget || "").trim();
  const timelineStr = (input.timeline || "").trim();
  const estimatedValue = parseBudgetEstimate(budgetStr);

  const payload: Omit<ClientQuote, "id"> = {
    createdAt: nowIso,
    updatedAt: nowIso,
    name: input.name.trim().slice(0, 140),
    email: input.email.trim().slice(0, 180),
    company: (input.company || "").trim().slice(0, 140),
    referenceUrl: (input.referenceUrl || "").trim().slice(0, 300),
    services: Array.isArray(input.services) ? input.services.slice(0, 12) : [],
    budget: budgetStr || "Quoted by Editor",
    estimatedValue,
    quoteAmount: null,
    timeline: timelineStr || "Flexible",
    brief: input.brief.trim().slice(0, 4000),
    status: "new",
    priority: inferPriority(timelineStr, estimatedValue),
    internalNotes: "",
    starred: false,
  };

  await setDoc(doc(db, QUOTES_COLLECTION, id), payload);
  return { id, ...payload };
}

export async function updateQuoteInFirestore(
  id: string,
  patch: Partial<
    Pick<
      ClientQuote,
      "status" | "priority" | "quoteAmount" | "internalNotes" | "starred"
    >
  >
): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(doc(db, QUOTES_COLLECTION, id), {
    ...patch,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteQuoteFromFirestore(id: string): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, QUOTES_COLLECTION, id));
}
