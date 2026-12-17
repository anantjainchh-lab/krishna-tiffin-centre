import { NextRequest, NextResponse } from "next/server";
import { readDb, uid, updateDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, customerName, rating, comment, orderOrSubLabel } = body;

    if (!userId || !rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating (1-5) is required" }, { status: 400 });
    }

    const db = readDb();
    const hasCompletedOrder = db.orders.some(
      (o) => o.userId === userId && (o.status === "delivered" || o.paymentStatus === "approved")
    );
    const hasSub = db.subscriptions.some(
      (s) => s.userId === userId && (s.status === "active" || s.status === "expired")
    );

    if (!hasCompletedOrder && !hasSub) {
      return NextResponse.json(
        { error: "Only customers who have placed an approved order or subscription can leave a review." },
        { status: 403 }
      );
    }

    let created = null as unknown;
    updateDb((draft) => {
      const rev = {
        id: uid("rev"),
        userId,
        customerName: customerName || "Customer",
        rating: Math.min(5, Math.max(1, Number(rating))),
        comment: String(comment || "").trim(),
        orderOrSubLabel: orderOrSubLabel || "Verified Customer",
        createdAt: new Date().toISOString(),
      };
      draft.reviews.unshift(rev);
      created = rev;
    });

    return NextResponse.json({ ok: true, review: created });
  } catch {
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
