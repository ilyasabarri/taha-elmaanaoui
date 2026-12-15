import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteQuote,
  QuotePriority,
  QuoteStatus,
  updateQuote,
} from "@/lib/quotes-store";

const VALID_STATUSES = new Set<QuoteStatus>([
  "new",
  "reviewing",
  "quoted",
  "in_production",
  "completed",
  "archived",
]);

const VALID_PRIORITIES = new Set<QuotePriority>(["high", "normal", "low"]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      status?: QuoteStatus;
      priority?: QuotePriority;
      quoteAmount?: number | null;
      internalNotes?: string;
      starred?: boolean;
    };

    const patch: Parameters<typeof updateQuote>[1] = {};

    if (body.status && VALID_STATUSES.has(body.status)) {
      patch.status = body.status;
    }
    if (body.priority && VALID_PRIORITIES.has(body.priority)) {
      patch.priority = body.priority;
    }
    if (body.quoteAmount === null || (typeof body.quoteAmount === "number" && Number.isFinite(body.quoteAmount) && body.quoteAmount >= 0)) {
      patch.quoteAmount = body.quoteAmount;
    }
    if (typeof body.internalNotes === "string") {
      patch.internalNotes = body.internalNotes.slice(0, 3000);
    }
    if (typeof body.starred === "boolean") {
      patch.starred = body.starred;
    }

    const updated = await updateQuote(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Quote not found" }, { status: 404 });
    }

    return NextResponse.json({ quote: updated });
  } catch {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const ok = await deleteQuote(id);
  if (!ok) {
    return NextResponse.json({ error: "Quote not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
