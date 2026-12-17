"use client";

import React, { useEffect, useState } from "react";
import { Clock, CheckCircle2, Truck, ChefHat, PackageCheck, XCircle, Star, PhoneCall } from "lucide-react";
import { Order, OrderStatus } from "@/lib/types";
import { t } from "@/lib/i18n";
import { useApp } from "./AppContext";

interface CustomerOrdersTabProps {
  onBrowseMenu: () => void;
  onOpenLogin: () => void;
}

export function CustomerOrdersTab({ onBrowseMenu, onOpenLogin }: CustomerOrdersTabProps) {
  const { db, lang, currentUser, refreshState, toast } = useApp();
  const [nowMs, setNowMs] = useState(Date.now());
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!db) return null;

  if (!currentUser) {
    return (
      <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-6 text-center space-y-3">
        <h2 className="font-display text-xl font-extrabold">{t(lang, "ordersTitle")}</h2>
        <p className="text-xs text-[#6B5744] dark:text-cream-300">
          {lang === "hi"
            ? "अपने ऑर्डर और लाइव ट्रैकिंग देखने के लिए मोबाइल + OTP से लॉगिन करें।"
            : "Login with Mobile + OTP to track your orders and delivery status."}
        </p>
        <button
          type="button"
          onClick={onOpenLogin}
          className="rounded-2xl bg-saffron-600 px-5 py-3 text-xs font-extrabold text-white"
        >
          {t(lang, "loginTitle")}
        </button>
      </div>
    );
  }

  const myOrders = db.orders.filter((o) => o.userId === currentUser.id);
  const mySubs = db.subscriptions.filter((s) => s.userId === currentUser.id);
  const canReview =
    myOrders.some((o) => o.status === "delivered" || o.paymentStatus === "approved") ||
    mySubs.some((s) => s.status === "active" || s.status === "expired");

  const steps: { key: OrderStatus; en: string; hi: string; icon: React.ElementType }[] = [
    { key: "confirmed", en: "Confirmed", hi: "कन्फर्म", icon: CheckCircle2 },
    { key: "preparing", en: "Preparing", hi: "बन रहा है", icon: ChefHat },
    { key: "out_for_delivery", en: "Out / Ready", hi: "डिलीवरी/पिकअप", icon: Truck },
    { key: "delivered", en: "Delivered", hi: "डिलीवर", icon: PackageCheck },
  ];

  const stepIndex = (s: OrderStatus) => {
    if (s === "confirmed") return 0;
    if (s === "preparing") return 1;
    if (s === "out_for_delivery") return 2;
    if (s === "delivered") return 3;
    return -1;
  };

  const handleCancelOrder = async (order: Order) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel", orderId: order.id, isAdmin: false }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not cancel", "error");
      return;
    }
    await refreshState();
    toast(
      lang === "hi"
        ? `ऑर्डर रद्द किया गया। रिफंड के लिए राकेश कुशवाहा (${db.settings.supportPhone}) पर संपर्क करें।`
        : `Order cancelled. Contact Rakesh Kushwaha (${db.settings.supportPhone}) for any refund request.`,
      "info"
    );
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          customerName: currentUser.name,
          rating,
          comment,
          orderOrSubLabel: mySubs[0]?.planNameEn || myOrders[0]?.orderNumber || "Verified Customer",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not submit review", "error");
        return;
      }
      setComment("");
      await refreshState();
      toast(lang === "hi" ? "आपकी समीक्षा के लिए धन्यवाद!" : "Thank you for your review!", "success");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <h1 className="font-display text-2xl font-extrabold">{t(lang, "ordersTitle")}</h1>

      {myOrders.length === 0 ? (
        <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-6 text-center space-y-3">
          <p className="text-sm text-[#6B5744] dark:text-cream-300">{t(lang, "noOrders")}</p>
          <button
            type="button"
            onClick={onBrowseMenu}
            className="rounded-2xl bg-saffron-600 px-5 py-2.5 text-xs font-extrabold text-white"
          >
            {t(lang, "browseMenu")}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map((order) => {
            const elapsedMs = nowMs - new Date(order.createdAt).getTime();
            const windowMs = db.settings.cancelWindowMinutes * 60 * 1000;
            const remainingSec = Math.max(0, Math.floor((windowMs - elapsedMs) / 1000));
            const canCancel =
              remainingSec > 0 &&
              order.status !== "cancelled" &&
              order.status !== "rejected" &&
              order.status !== "delivered";
            const activeIdx = stepIndex(order.status);

            return (
              <div
                key={order.id}
                className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 shadow-card space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold">{order.orderNumber}</div>
                    <div className="text-[11px] text-[#6B5744] dark:text-cream-300">
                      {new Date(order.createdAt).toLocaleString()} • UTR: {order.upiUtr}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-extrabold text-saffron-600">₹{order.total}</div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        order.status === "cancelled" || order.status === "rejected"
                          ? "bg-rose-100 text-rose-700"
                          : order.status === "pending_upi"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-leaf-100 text-leaf-700"
                      }`}
                    >
                      {order.status === "pending_upi"
                        ? t(lang, "statusPendingUpi")
                        : order.status === "cancelled"
                        ? t(lang, "statusCancelled")
                        : order.status === "rejected"
                        ? t(lang, "statusRejected")
                        : order.status === "delivered"
                        ? t(lang, "statusDelivered")
                        : order.status === "out_for_delivery"
                        ? t(lang, "statusOutForDelivery")
                        : order.status === "preparing"
                        ? t(lang, "statusPreparing")
                        : t(lang, "statusConfirmed")}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-1.5 border-y border-[#EEDCC0] dark:border-[#3A2E25] py-2.5">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-xs">
                      <span>
                        {it.quantity} × {lang === "hi" ? it.nameHi : it.nameEn}
                      </span>
                      <span className="font-bold">₹{it.price * it.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* 4-Step Live Tracker */}
                {order.status !== "cancelled" && order.status !== "rejected" && (
                  <div className="grid grid-cols-4 gap-1 pt-1">
                    {steps.map((st, idx) => {
                      const done = activeIdx >= idx;
                      const Icon = st.icon;
                      return (
                        <div key={st.key} className="flex flex-col items-center text-center">
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                              done
                                ? "border-leaf-600 bg-leaf-600 text-white"
                                : "border-[#EEDCC0] dark:border-[#3A2E25] text-[#9E8872]"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <span className={`mt-1 text-[10px] font-bold ${done ? "text-leaf-700 dark:text-leaf-400" : "opacity-60"}`}>
                            {lang === "hi" ? st.hi : st.en}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 5-Minute Cancel Countdown */}
                {order.status !== "cancelled" && order.status !== "rejected" && order.status !== "delivered" && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {canCancel ? (
                      <button
                        type="button"
                        onClick={() => handleCancelOrder(order)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white active:scale-95 transition"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>
                          {t(lang, "cancelOrderBtn")} ({Math.floor(remainingSec / 60)}m{" "}
                          {String(remainingSec % 60).padStart(2, "0")}s)
                        </span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6B5744] dark:text-cream-300">
                        <Clock className="h-3.5 w-3.5" />
                        {t(lang, "cancelWindowExpired")}
                      </span>
                    )}

                    <a
                      href={`tel:${db.settings.supportPhone}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-saffron-600"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>{lang === "hi" ? "सहायता कॉल" : "Support Call"}</span>
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Optional Rating & Review Section (never compulsory) */}
      {canReview && (
        <form
          onSubmit={handleSubmitReview}
          className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 shadow-card space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold">{t(lang, "writeReviewTitle")}</h3>
            <span className="text-[10px] font-semibold text-[#6B5744] dark:text-cream-300">
              {lang === "hi" ? "वैकल्पिक" : "Optional"}
            </span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`p-1 ${star <= rating ? "text-amber-500" : "text-gray-300"}`}
              >
                <Star className="h-6 w-6 fill-current" />
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={lang === "hi" ? "खाने के स्वाद के बारे में लिखें (वैकल्पिक)..." : "Share how the food tasted (optional)..."}
            className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] p-2.5 text-base"
          />
          <button
            type="submit"
            disabled={submittingReview}
            className="rounded-xl bg-leaf-600 px-4 py-2 text-xs font-bold text-white"
          >
            {t(lang, "submitReview")}
          </button>
        </form>
      )}
    </div>
  );
}
