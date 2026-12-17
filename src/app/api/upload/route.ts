import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const PUBLIC_UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save backup file in DATA_DIR/uploads
    try {
      if (!fs.existsSync(UPLOADS_DIR)) {
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      }
      const ext = (file.name.split(".").pop() || "png").replace(/[^a-zA-Z0-9]/g, "").slice(0, 5) || "png";
      const filename = `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
    } catch {
      // Ignore disk write issues on read-only/ephemeral hosts; Data URL still succeeds
    }

    // Return inline Data URL so Next.js production static manifest never 404s runtime uploads
    const mime = file.type && file.type.startsWith("image/") ? file.type : "image/jpeg";
    const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;

    return NextResponse.json({ ok: true, url: dataUrl });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const rawName = req.nextUrl.searchParams.get("file") || "";
  const safeName = path.basename(rawName);
  if (!safeName) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }
  const candidates = [path.join(UPLOADS_DIR, safeName), path.join(PUBLIC_UPLOADS_DIR, safeName)];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const buf = fs.readFileSync(p);
      const ext = path.extname(safeName).toLowerCase();
      const ct = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      return new NextResponse(buf, { headers: { "Content-Type": ct, "Cache-Control": "public, max-age=86400" } });
    }
  }
  return NextResponse.json({ error: "File not found" }, { status: 404 });
}
