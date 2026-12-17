import { NextRequest, NextResponse } from "next/server";
import { readDb, uid, updateDb } from "@/lib/db";
import { Address } from "@/lib/types";

function normalizeMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  const last10 = digits.slice(-10);
  return `+91${last10}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "send_otp") {
      const digits = String(body.mobile || "").replace(/\D/g, "");
      if (digits.length < 10) {
        return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number" }, { status: 400 });
      }
      const mobile = normalizeMobile(digits);
      const db = readDb();
      const hasLiveSms = Boolean(db.settings.smsApiKey?.trim());
      const demoOtp = "123456";

      updateDb((draft) => {
        draft.smsLogs.unshift({
          id: uid("sms"),
          mobile,
          message: `Krishna Tiffin Centre: Your verification OTP is ${demoOtp}. Valid for 10 mins.`,
          purpose: "otp",
          status: hasLiveSms ? "sent" : "demo_queued",
          createdAt: new Date().toISOString(),
        });
        if (draft.smsLogs.length > 100) draft.smsLogs.length = 100;
      });

      return NextResponse.json({
        ok: true,
        mobile,
        demoMode: !hasLiveSms,
        demoOtp: !hasLiveSms ? demoOtp : undefined,
      });
    }

    if (action === "verify_otp") {
      const digits = String(body.mobile || "").replace(/\D/g, "");
      const otp = String(body.otp || "").trim();
      const name = String(body.name || "").trim();

      if (digits.length < 10) {
        return NextResponse.json({ error: "Invalid mobile number" }, { status: 400 });
      }
      if (otp !== "123456") {
        return NextResponse.json({ error: "Invalid OTP. In demo mode, please enter 123456." }, { status: 400 });
      }

      const mobile = normalizeMobile(digits);
      let loggedInUser = null as unknown;

      updateDb((draft) => {
        let user = draft.users.find((u) => u.mobile === mobile && u.role === "customer");
        if (!user) {
          user = {
            id: uid("user"),
            mobile,
            name: name || `Guest ${mobile.slice(-4)}`,
            role: "customer",
            addresses: [],
            dabbasInHand: 0,
            createdAt: new Date().toISOString(),
          };
          draft.users.push(user);
        } else if (name && name.length >= 2) {
          user.name = name;
        }
        const { password: _pw, ...safe } = user;
        loggedInUser = safe;
      });

      return NextResponse.json({ ok: true, user: loggedInUser });
    }

    if (action === "staff_login") {
      const loginId = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "").trim();
      const db = readDb();
      const staff = db.users.find(
        (u) =>
          (u.role === "owner" || u.role === "subadmin") &&
          (u.username?.toLowerCase() === loginId || u.email?.toLowerCase() === loginId) &&
          u.password === password
      );
      if (!staff) {
        return NextResponse.json({ error: "Invalid username/email or password" }, { status: 401 });
      }
      const { password: _pw, ...safe } = staff;
      return NextResponse.json({ ok: true, user: safe });
    }

    if (action === "save_address") {
      const { userId, address } = body as { userId: string; address: Address };
      if (!userId || !address?.fullAddress?.trim()) {
        return NextResponse.json({ error: "Address is required" }, { status: 400 });
      }
      let updatedUser = null as unknown;
      updateDb((draft) => {
        const user = draft.users.find((u) => u.id === userId);
        if (!user) return;
        const addrId = address.id || uid("addr");
        const newAddr: Address = {
          id: addrId,
          label: address.label || "Home",
          fullAddress: address.fullAddress.trim(),
          landmark: address.landmark?.trim() || "",
          lat: Number(address.lat) || draft.settings.storeCoords.lat,
          lng: Number(address.lng) || draft.settings.storeCoords.lng,
          isDefault: Boolean(address.isDefault) || user.addresses.length === 0,
        };
        if (newAddr.isDefault) {
          user.addresses.forEach((a) => (a.isDefault = false));
        }
        const idx = user.addresses.findIndex((a) => a.id === addrId);
        if (idx >= 0) user.addresses[idx] = newAddr;
        else user.addresses.unshift(newAddr);
        const { password: _pw, ...safe } = user;
        updatedUser = safe;
      });
      if (!updatedUser) return NextResponse.json({ error: "User not found" }, { status: 404 });
      return NextResponse.json({ ok: true, user: updatedUser });
    }

    if (action === "delete_address") {
      const { userId, addressId } = body;
      let updatedUser = null as unknown;
      updateDb((draft) => {
        const user = draft.users.find((u) => u.id === userId);
        if (!user) return;
        user.addresses = user.addresses.filter((a) => a.id !== addressId);
        if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
          user.addresses[0].isDefault = true;
        }
        const { password: _pw, ...safe } = user;
        updatedUser = safe;
      });
      return NextResponse.json({ ok: true, user: updatedUser });
    }

    return NextResponse.json({ error: "Unknown auth action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
