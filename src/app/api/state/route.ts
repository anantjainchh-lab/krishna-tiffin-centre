import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDb();
  const sanitizedUsers = db.users.map(({ password: _pw, ...rest }) => rest);
  return NextResponse.json({
    ...db,
    users: sanitizedUsers,
  });
}
