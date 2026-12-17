"use client";

import React, { useState } from "react";
import {
  ChefHat,
  CheckCircle2,
  XCircle,
  Truck,
  MapPin,
  Package,
  Users,
  Eye,
  Plus,
  Minus,
  ExternalLink,
  X,
  AlertTriangle,
} from "lucide-react";
import { todayIST } from "@/lib/dateUtils";
import { OrderStatus } from "@/lib/types";
import { useApp } from "./AppContext";

function resolveScreenshotUrl(src: string): string {
  if (!src) return "";
  if (src.startsWith("/uploads/")) {
    const file = src.replace("/uploads/", "");
    return `/api/upload?file=${encodeURIComponent(file)}`;
  }
  return src;
}

export function AdminDailyOps({ staffName }: { staffName: string }) {
  const { db, lang, refreshState, toast } = useApp();
  const [subTab, setSubTab] = useState<"prep" | "upi" | "dispatch" | "dabba" | "roster">("prep");
  const [previewData, setPreviewData] = useState<{ src: string; title: string } | null>(null);
  const [imgBroken, setImgBroken] = useState(false);
  const [upiConfirm, setUpiConfirm] = useState<{
    kind: "order" | "sub";
    id: string;
    approve: boolean;
    label: string;
    amount: number;
    utr: string;
    step: 1 | 2;
  } | null>(null);

  if (!db) return null;

  const today = todayIST();
  const isHolidayToday = db.holidays.some((h) => h.date === today);

  const activeSubs = db.subscriptions.filter(
    (s) => s.status === "active" && s.remainingMeals > 0 && s.startDate <= today && s.currentEndDate >= today
  );
  const dueSubsToday = isHolidayToday
    ? []
    : activeSubs.filter((s) => !s.skippedDates.some((sk) => sk.date === today && sk.mealSlot === "dinner"));
  const skippedTodaySubs = activeSubs.filter((s) =>
    s.skippedDates.some((sk) => sk.date === today)
  );

  const todayApprovedOrders = db.orders.filter(
    (o) => o.scheduledDate === today && o.status !== "cancelled" && o.status !== "rejected" && o.status !== "pending_upi"
  );

  const deliveryCount =
    dueSubsToday.filter((s) => s.fulfilment === "delivery").length +
    todayApprovedOrders.filter((o) => o.fulfilment === "delivery").length;
  const pickupCount =
    dueSubsToday.filter((s) => s.fulfilment === "pickup").length +
    todayApprovedOrders.filter((o) => o.fulfilment === "pickup").length;

  // Itemized extra dishes prep count
  const itemCounts = new Map<string, { name: string; qty: number }>();
  todayApprovedOrders.forEach((o) => {
    o.items.forEach((it) => {
      const prev = itemCounts.get(it.menuItemId);
      const name = lang === "hi" ? it.nameHi : it.nameEn;
      itemCounts.set(it.menuItemId, { name, qty: (prev?.qty || 0) + it.quantity });
    });
  });

  const pendingOrders = db.orders.filter(
    (o) => o.paymentStatus === "pending_upi" && o.status !== "cancelled" && o.status !== "rejected"
  );
  const pendingSubs = db.subscriptions.filter((s) => s.status === "pending_upi");

  const dispatchOrders = db.orders.filter(
    (o) => o.paymentStatus === "approved" && o.status !== "cancelled" && o.status !== "rejected"
  );

  const customers = db.users.filter((u) => u.role === "customer");

  const verifyOrderUpi = async (orderId: string, approve: boolean) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify_upi", orderId, approve }),
    });
    if (res.ok) {
      await refreshState();
      toast(approve ? "Order UPI Approved" : "Order UPI Rejected", approve ? "success" : "info");
    }
  };

  const verifySubUpi = async (subscriptionId: string, approve: boolean) => {
    const res = await fetch("/api/subscriptions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify_upi", subscriptionId, approve }),
    });
    if (res.ok) {
      await refreshState();
      toast(approve ? "Subscription Activated" : "Subscription Rejected", approve ? "success" : "info");
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "status", orderId, status }),
    });
    if (res.ok) {
      await refreshState();
      toast(`Updated to ${status}`, "success");
    }
  };

  const handleDabba = async (userId: string, op: "issued" | "collected") => {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "dabba_action", userId, op, count: 1, byStaff: staffName }),
    });
    if (res.ok) {
      await refreshState();
      toast(op === "issued" ? "Steel Dabba Issued (+1)" : "Steel Dabba Collected (-1)", "success");
    }
  };

  const tabs = [
    { id: "prep", icon: ChefHat, en: "Kitchen Prep", hi: "रसोई तैयारी" },
    { id: "upi", icon: CheckCircle2, en: `UPI Queue (${pendingOrders.length + pendingSubs.length})`, hi: `UPI कतार (${pendingOrders.length + pendingSubs.length})` },
    { id: "dispatch", icon: Truck, en: "Live Dispatch", hi: "डिलीवरी स्टेटस" },
    { id: "dabba", icon: Package, en: "Steel Dabba", hi: "स्टील डिब्बा" },
    { id: "roster", icon: Users, en: "Today's Roster", hi: "आज के ग्राहक" },
  ] as const;

  return (
    <div className="space-y-4">
      {/* Sub-Nav */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setSubTab(tb.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold transition ${
              subTab === tb.id
                ? "bg-saffron-600 text-white shadow-sm"
                : "bg-white dark:bg-[#1F1914] border border-[#EEDCC0] dark:border-[#3A2E25]"
            }`}
          >
            <tb.icon className="h-3.5 w-3.5" />
            <span>{lang === "hi" ? tb.hi : tb.en}</span>
          </button>
        ))}
      </div>

      {/* 1. Today's Kitchen Prep Board */}
      {subTab === "prep" && (
        <div className="space-y-4">
          {isHolidayToday && (
            <div className="rounded-2xl border border-purple-400 bg-purple-50 dark:bg-purple-950/30 p-3 text-xs font-bold text-purple-800 dark:text-purple-200">
              {lang === "hi" ? "आज रसोई अवकाश (Kitchen Holiday) घोषित है।" : "Today is marked as a Kitchen Holiday."}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3.5">
              <div className="text-[11px] text-[#6B5744] dark:text-cream-300">
                {lang === "hi" ? "आज के सक्रिय डिनर टिफिन" : "Due Dinner Tiffins"}
              </div>
              <div className="text-2xl font-extrabold text-saffron-600">{dueSubsToday.length}</div>
            </div>
            <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3.5">
              <div className="text-[11px] text-[#6B5744] dark:text-cream-300">
                {lang === "hi" ? "होम डिलीवरी / पिकअप" : "Delivery / Pickup"}
              </div>
              <div className="text-xl font-extrabold text-leaf-600">
                {deliveryCount} / {pickupCount}
              </div>
            </div>
            <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3.5">
              <div className="text-[11px] text-[#6B5744] dark:text-cream-300">
                {lang === "hi" ? "आज स्किप किए गए" : "Skipped Today"}
              </div>
              <div className="text-2xl font-extrabold">{skippedTodaySubs.length}</div>
            </div>
            <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3.5">
              <div className="text-[11px] text-[#6B5744] dark:text-cream-300">
                {lang === "hi" ? "वन-टाइम व ऐड-ऑन ऑर्डर" : "Extra / One-Time Orders"}
              </div>
              <div className="text-2xl font-extrabold">{todayApprovedOrders.length}</div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold">
              {lang === "hi" ? "आज के एक्स्ट्रा व सिंगल डिश काउंट" : "Itemized Extra & One-Time Dishes Due Today"}
            </h3>
            {itemCounts.size === 0 ? (
              <p className="text-xs text-[#6B5744] dark:text-cream-300">No extra dish orders yet for today.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Array.from(itemCounts.entries()).map(([id, val]) => (
                  <div
                    key={id}
                    className="flex items-center justify-between rounded-xl bg-[#FFF8E7] dark:bg-[#14100C] px-3 py-2 text-xs font-bold"
                  >
                    <span>{val.name}</span>
                    <span className="rounded-lg bg-saffron-600 px-2 py-0.5 text-white">× {val.qty}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. UPI Verification Queue */}
      {subTab === "upi" && (
        <div className="space-y-3">
          {pendingOrders.length === 0 && pendingSubs.length === 0 && (
            <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-6 text-center text-xs">
              {lang === "hi" ? "कोई लंबित UPI सत्यापन नहीं है।" : "No pending UPI verifications right now."}
            </div>
          )}

          {pendingSubs.map((sub) => (
            <div
              key={sub.id}
              className="rounded-2xl border border-amber-400 bg-white dark:bg-[#1F1914] p-4 space-y-2.5"
            >
              <div className="flex justify-between text-xs">
                <div>
                  <span className="rounded bg-purple-100 text-purple-800 px-2 py-0.5 text-[10px] font-bold mr-1.5">
                    SUBSCRIPTION
                  </span>
                  <strong className="text-sm">{sub.customerName}</strong> ({sub.customerMobile})
                  <div className="text-[#6B5744] dark:text-cream-300 mt-0.5">
                    {lang === "hi" ? sub.planNameHi : sub.planNameEn} • UTR: <strong>{sub.upiUtr}</strong>
                  </div>
                </div>
                <div className="text-lg font-extrabold text-saffron-600">₹{sub.amountPaid}</div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {sub.paymentScreenshot && (
                  <button
                    type="button"
                    onClick={() => {
                      setImgBroken(false);
                      setPreviewData({
                        src: resolveScreenshotUrl(sub.paymentScreenshot),
                        title: `${sub.customerName} • UTR ${sub.upiUtr} • ₹${sub.amountPaid}`,
                      });
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#EEDCC0] px-3 py-1.5 text-xs font-bold hover:bg-saffron-50 dark:hover:bg-white/5"
                  >
                    <img
                      src={resolveScreenshotUrl(sub.paymentScreenshot)}
                      alt="Proof"
                      className="h-6 w-6 rounded object-cover border border-[#EEDCC0]"
                    />
                    <Eye className="h-3.5 w-3.5" />
                    <span>{lang === "hi" ? "स्क्रीनशॉट देखें" : "Inspect Screenshot"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setUpiConfirm({
                      kind: "sub",
                      id: sub.id,
                      approve: true,
                      label: `${sub.customerName} (${lang === "hi" ? sub.planNameHi : sub.planNameEn})`,
                      amount: sub.amountPaid,
                      utr: sub.upiUtr,
                      step: 1,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-leaf-600 px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{lang === "hi" ? "स्वीकृत करें" : "Approve"}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setUpiConfirm({
                      kind: "sub",
                      id: sub.id,
                      approve: false,
                      label: `${sub.customerName} (${lang === "hi" ? sub.planNameHi : sub.planNameEn})`,
                      amount: sub.amountPaid,
                      utr: sub.upiUtr,
                      step: 1,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>{lang === "hi" ? "अस्वीकृत" : "Reject"}</span>
                </button>
              </div>
            </div>
          ))}

          {pendingOrders.map((ord) => (
            <div
              key={ord.id}
              className="rounded-2xl border border-amber-400 bg-white dark:bg-[#1F1914] p-4 space-y-2.5"
            >
              <div className="flex justify-between text-xs">
                <div>
                  <span className="rounded bg-saffron-100 text-saffron-800 px-2 py-0.5 text-[10px] font-bold mr-1.5">
                    {ord.orderNumber}
                  </span>
                  <strong className="text-sm">{ord.customerName}</strong> ({ord.customerMobile})
                  <div className="text-[#6B5744] dark:text-cream-300 mt-0.5">
                    UTR: <strong>{ord.upiUtr}</strong> • {ord.items.map((i) => `${i.quantity}×${i.nameEn}`).join(", ")}
                  </div>
                </div>
                <div className="text-lg font-extrabold text-saffron-600">₹{ord.total}</div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {ord.paymentScreenshot && (
                  <button
                    type="button"
                    onClick={() => {
                      setImgBroken(false);
                      setPreviewData({
                        src: resolveScreenshotUrl(ord.paymentScreenshot),
                        title: `${ord.orderNumber} • ${ord.customerName} • UTR ${ord.upiUtr} • ₹${ord.total}`,
                      });
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#EEDCC0] px-3 py-1.5 text-xs font-bold hover:bg-saffron-50 dark:hover:bg-white/5"
                  >
                    <img
                      src={resolveScreenshotUrl(ord.paymentScreenshot)}
                      alt="Proof"
                      className="h-6 w-6 rounded object-cover border border-[#EEDCC0]"
                    />
                    <Eye className="h-3.5 w-3.5" />
                    <span>{lang === "hi" ? "स्क्रीनशॉट देखें" : "Inspect Screenshot"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setUpiConfirm({
                      kind: "order",
                      id: ord.id,
                      approve: true,
                      label: `${ord.orderNumber} • ${ord.customerName}`,
                      amount: ord.total,
                      utr: ord.upiUtr,
                      step: 1,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-leaf-600 px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{lang === "hi" ? "स्वीकृत करें" : "Approve"}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setUpiConfirm({
                      kind: "order",
                      id: ord.id,
                      approve: false,
                      label: `${ord.orderNumber} • ${ord.customerName}`,
                      amount: ord.total,
                      utr: ord.upiUtr,
                      step: 1,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>{lang === "hi" ? "अस्वीकृत" : "Reject"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Live Delivery & Order Dispatch */}
      {subTab === "dispatch" && (
        <div className="space-y-3">
          {dispatchOrders.map((ord) => (
            <div
              key={ord.id}
              className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold">
                    {ord.orderNumber} — {ord.customerName} ({ord.customerMobile})
                  </div>
                  <div className="text-xs text-[#6B5744] dark:text-cream-300">
                    {ord.fulfilment === "pickup" ? "Self-Pickup" : ord.address?.fullAddress || "Address N/A"}
                  </div>
                </div>
                {ord.address && ord.fulfilment === "delivery" && (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${ord.address.lat},${ord.address.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-leaf-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Open in Google Maps</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {ord.paymentScreenshot && (
                  <button
                    type="button"
                    onClick={() => {
                      setImgBroken(false);
                      setPreviewData({
                        src: resolveScreenshotUrl(ord.paymentScreenshot),
                        title: `${ord.orderNumber} • UTR ${ord.upiUtr} • ₹${ord.total}`,
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#EEDCC0] px-2.5 py-1.5 text-[11px] font-bold"
                  >
                    <Eye className="h-3 w-3" />
                    <span>{lang === "hi" ? "भुगतान फोटो" : "Payment Proof"}</span>
                  </button>
                )}
                {(["confirmed", "preparing", "out_for_delivery", "delivered"] as OrderStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateOrderStatus(ord.id, st)}
                    className={`rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                      ord.status === st
                        ? "bg-saffron-600 text-white"
                        : "bg-[#FFF8E7] dark:bg-[#14100C] border border-[#EEDCC0] dark:border-[#3A2E25]"
                    }`}
                  >
                    {st.replace(/_/g, " ").toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Steel Dabba Tracker */}
      {subTab === "dabba" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {customers.map((cust) => (
              <div
                key={cust.id}
                className="flex items-center justify-between rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3.5"
              >
                <div>
                  <div className="text-sm font-extrabold">{cust.name}</div>
                  <div className="text-xs text-[#6B5744] dark:text-cream-300">{cust.mobile}</div>
                  <div className="text-xs font-bold text-saffron-600 mt-0.5">
                    {lang === "hi" ? "हाथ में स्टील डिब्बे:" : "Dabbas in Hand:"} {cust.dabbasInHand}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDabba(cust.id, "collected")}
                    className="inline-flex items-center gap-1 rounded-xl border border-leaf-600 px-2.5 py-2 text-xs font-bold text-leaf-700 dark:text-leaf-400"
                  >
                    <Minus className="h-3.5 w-3.5" />
                    <span>{lang === "hi" ? "वापस" : "Collect"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDabba(cust.id, "issued")}
                    className="inline-flex items-center gap-1 rounded-xl bg-saffron-600 px-2.5 py-2 text-xs font-bold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{lang === "hi" ? "दिया" : "Issue"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Today's Subscribers & Skips Roster */}
      {subTab === "roster" && (
        <div className="space-y-2.5">
          {activeSubs.map((sub) => {
            const skipped = sub.skippedDates.some((sk) => sk.date === today);
            return (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3.5 text-xs"
              >
                <div>
                  <div className="text-sm font-extrabold">{sub.customerName}</div>
                  <div className="text-[#6B5744] dark:text-cream-300">
                    {sub.customerMobile} • {lang === "hi" ? sub.planNameHi : sub.planNameEn}
                  </div>
                  <div className="text-[11px] opacity-80">
                    Remaining: {sub.remainingMeals}/{sub.totalMeals} • Ends: {sub.currentEndDate}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      skipped
                        ? "bg-amber-100 text-amber-800"
                        : "bg-leaf-100 text-leaf-700"
                    }`}
                  >
                    {skipped ? (lang === "hi" ? "आज स्किप" : "Skipped Today") : lang === "hi" ? "टिफिन भेजना है" : "Deliver Today"}
                  </span>
                  {sub.address && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${sub.address.lat},${sub.address.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-[#EEDCC0] px-2.5 py-1.5 font-bold"
                    >
                      Map
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2-Step Double Confirmation Modal for UPI Approve / Reject */}
      {upiConfirm && (
        <div
          onClick={() => setUpiConfirm(null)}
          className="fixed inset-0 z-[105] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#FFFDF8] dark:bg-[#1E1813] border-2 border-amber-500/50 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-saffron-600">
                  {upiConfirm.step === 1
                    ? lang === "hi"
                      ? "पुष्टि चरण 1 / 2"
                      : "Confirmation 1 of 2"
                    : lang === "hi"
                    ? "अंतिम पुष्टि चरण 2 / 2"
                    : "Final Confirmation 2 of 2"}
                </div>
                <h3 className="text-base font-extrabold mt-0.5">
                  {upiConfirm.approve
                    ? lang === "hi"
                      ? "क्या आप इस UPI भुगतान को स्वीकृत करना चाहते हैं?"
                      : "Approve this UPI Payment?"
                    : lang === "hi"
                    ? "क्या आप इस UPI भुगतान को अस्वीकृत करना चाहते हैं?"
                    : "Reject this UPI Payment?"}
                </h3>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FFF8E7] dark:bg-[#14100C] border border-[#EEDCC0] dark:border-[#3A2E25] p-3 text-xs space-y-1">
              <div className="font-extrabold">{upiConfirm.label}</div>
              <div>
                Amount: <strong className="text-saffron-600">₹{upiConfirm.amount}</strong> • UTR:{" "}
                <strong>{upiConfirm.utr}</strong>
              </div>
            </div>

            <p className="text-xs font-semibold text-[#6B5744] dark:text-cream-300">
              {upiConfirm.step === 1
                ? lang === "hi"
                  ? "कृपया पहले UTR नंबर और स्क्रीनशॉट जांच लें। आगे बढ़ने के लिए नीचे 1/2 पुष्टि करें।"
                  : "Please verify the 12-digit UTR and screenshot carefully. Click below for Confirmation 1 of 2."
                : lang === "hi"
                ? `अंतिम चेतावनी: ₹${upiConfirm.amount} को ${upiConfirm.approve ? "स्वीकृत" : "अस्वीकृत"} करने के लिए दूसरी बार पुष्टि करें।`
                : `Final Warning: Confirm a second time to permanently ${
                    upiConfirm.approve ? "APPROVE" : "REJECT"
                  } this ₹${upiConfirm.amount} UPI payment.`}
            </p>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setUpiConfirm(null)}
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] px-4 py-2 text-xs font-bold"
              >
                {lang === "hi" ? "रद्द करें" : "Cancel"}
              </button>

              {upiConfirm.step === 1 ? (
                <button
                  type="button"
                  onClick={() => setUpiConfirm({ ...upiConfirm, step: 2 })}
                  className={`rounded-xl px-4 py-2 text-xs font-extrabold text-white ${
                    upiConfirm.approve ? "bg-saffron-600" : "bg-amber-600"
                  }`}
                >
                  {lang === "hi" ? "पुष्टि 1/2 → आगे बढ़ें" : "Confirm (1/2) → Next"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    const current = upiConfirm;
                    setUpiConfirm(null);
                    if (current.kind === "order") {
                      await verifyOrderUpi(current.id, current.approve);
                    } else {
                      await verifySubUpi(current.id, current.approve);
                    }
                  }}
                  className={`rounded-xl px-4 py-2 text-xs font-extrabold text-white ${
                    upiConfirm.approve ? "bg-leaf-600" : "bg-rose-600"
                  }`}
                >
                  {upiConfirm.approve
                    ? lang === "hi"
                      ? "अंतिम पुष्टि (2/2) • स्वीकृत करें"
                      : "Final Confirm (2/2) • APPROVE"
                    : lang === "hi"
                    ? "अंतिम पुष्टि (2/2) • अस्वीकृत करें"
                    : "Final Confirm (2/2) • REJECT"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Screenshot Zoom Modal */}
      {previewData && (
        <div
          onClick={() => setPreviewData(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl bg-[#FFFDF8] dark:bg-[#1E1813] border border-[#EEDCC0] dark:border-[#3A2E25] p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold truncate">{previewData.title}</div>
              <button
                type="button"
                onClick={() => setPreviewData(null)}
                className="rounded-full p-1.5 bg-black/10 dark:bg-white/10"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {imgBroken ? (
              <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/30 p-6 text-center text-xs font-semibold text-rose-700 dark:text-rose-200">
                {lang === "hi"
                  ? "यह पुराना स्क्रीनशॉट फ़ाइल सर्वर रीस्टार्ट में उपलब्ध नहीं है। नए अपलोड किए गए सभी स्क्रीनशॉट सीधे खुलेंगे।"
                  : "This older screenshot file is unavailable after a server restart. All new payment screenshots are stored inline and will always open."}
              </div>
            ) : (
              <img
                src={previewData.src}
                alt="UPI Payment Proof"
                onError={() => setImgBroken(true)}
                className="max-h-[75vh] w-full rounded-2xl object-contain bg-black/5"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
