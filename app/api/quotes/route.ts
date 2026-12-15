import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createQuote, getAllQuotes } from "@/lib/quotes-store";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const quotes = await getAllQuotes();
  return NextResponse.json({ quotes });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      company?: string;
      referenceUrl?: string;
      services?: unknown;
      budget?: string;
      timeline?: string;
      brief?: string;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const brief = typeof body.brief === "string" ? body.brief.trim() : "";

    if (!name || !email || !brief) {
      return NextResponse.json(
        { error: "Name, email, and project brief are required." },
        { status: 400 }
      );
    }

    const services = Array.isArray(body.services)
      ? body.services.filter((s): s is string => typeof s === "string").slice(0, 12)
      : [];

    const quote = await createQuote({
      name: name.slice(0, 140),
      email: email.slice(0, 180),
      company: typeof body.company === "string" ? body.company.slice(0, 140) : "",
      referenceUrl:
        typeof body.referenceUrl === "string" ? body.referenceUrl.slice(0, 300) : "",
      services,
      budget: typeof body.budget === "string" ? body.budget.slice(0, 80) : "",
      timeline: typeof body.timeline === "string" ? body.timeline.slice(0, 80) : "",
      brief: brief.slice(0, 4000),
    });

    return NextResponse.json({ quote }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to save quote request." },
      { status: 400 }
    );
  }
}
