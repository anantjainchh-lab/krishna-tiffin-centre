import { NextRequest, NextResponse } from "next/server";
import { updateDb } from "@/lib/db";

export async function PATCH(req: NextRequest) {
  try {
    const { userId } = await req.json();
    updateDb((draft) => {
      draft.notifications.forEach((n) => {
        if (!userId || n.userId === userId || n.userId === "all") {
          n.read = true;
        }
      });
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to mark read" }, { status: 500 });
  }
}
