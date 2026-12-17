import { NextRequest, NextResponse } from "next/server";
import { uid, updateDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const dishRequest = String(body.dishRequest || "").trim();
    if (!dishRequest) {
      return NextResponse.json({ error: "Please write your dish or custom demand" }, { status: 400 });
    }

    let created = null as unknown;
    updateDb((draft) => {
      if (!Array.isArray(draft.dishRequests)) draft.dishRequests = [];
      const item = {
        id: uid("req"),
        customerName: String(body.customerName || "Guest Customer").trim() || "Guest Customer",
        customerMobile: String(body.customerMobile || "").trim(),
        preferredDay: String(body.preferredDay || "Any Day"),
        dishRequest,
        status: "new" as const,
        createdAt: new Date().toISOString(),
      };
      draft.dishRequests.unshift(item);
      created = item;
    });

    return NextResponse.json({ ok: true, request: created });
  } catch {
    return NextResponse.json({ error: "Failed to submit dish request" }, { status: 500 });
  }
}
