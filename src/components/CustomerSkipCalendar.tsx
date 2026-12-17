"use client";

import React, { useState } from "react";
import {
  CalendarDays,
  Lock,
  CheckCircle2,
  Sparkles,
  Utensils,
  PlusCircle,
  Package,
  RotateCcw,
  ArrowRight,
  UserCheck,
  MessageSquarePlus,
  Send,
} from "lucide-react";
import { addDays, formatDateNice, isBeforeCutoff, todayIST } from "@/lib/dateUtils";
import { CustomerSubscription, MealSlotId, SubscriptionPlan } from "@/lib/types";
import { t } from "@/lib/i18n";
import { useApp } from "./AppContext";

interface CustomerSkipCalendarProps {
  onOpenLogin: () => void;
  onBrowsePlans: () => void;
  onAddExtraDishes: (subId: string) => void;
  onBuyPlan?: (plan: SubscriptionPlan) => void;
}

function daysBetweenInclusive(startStr: string, endStr: string): number {
  const [y1, m1, d1] = startStr.split("-").map(Number);
  const [y2, m2, d2] = endStr.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.max(1, Math.round((t2 - t1) / 86400000) + 1);
}

export function CustomerSkipCalendar({
  onOpenLogin,
  onBrowsePlans,
  onAddExtraDishes,
  onBuyPlan,
}: CustomerSkipCalendarProps) {
  const { db, lang, currentUser, setCurrentUser, refreshState, toast } = useApp();
  const [busyKey, setBusyKey] = useState("");
  const [showAllDaysLimit, setShowAllDaysLimit] = useState(45);
  const [reqName, setReqName] = useState("");
  const [reqMobile, setReqMobile] = useState("");
  const [reqDay, setReqDay] = useState("Any Day");
  const [reqText, setReqText] = useState("");
  const [reqSending, setReqSending] = useState(false);

  if (!db) return null;

  const handleSubmitDishRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqText.trim()) {
      toast(lang === "hi" ? "कृपया अपनी पसंद की डिश लिखें" : "Please write your dish or demand", "error");
      return;
    }
    setReqSending(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: reqName.trim() || currentUser?.name || "Guest Customer",
          customerMobile: reqMobile.trim() || currentUser?.mobile || "",
          preferredDay: reqDay,
          dishRequest: reqText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not submit demand", "error");
        return;
      }
      setReqText("");
      await refreshState();
      toast(
        lang === "hi"
          ? "आपकी डिश की मांग एडमिन पैनल में भेज दी गई है!"
          : "Your dish demand has been sent to the Owner Admin Panel!",
        "success"
      );
    } finally {
      setReqSending(false);
    }
  };

  const loginDemoSubscriber = () => {
    const demoCust = db.users.find((u) => u.id === "user-demo-cust") || db.users.find((u) => u.role === "customer");
    if (demoCust) {
      setCurrentUser(demoCust);
      toast(
        lang === "hi"
          ? `डेमो सब्सक्राइबर (${demoCust.name}) लोड हो गया!`
          : `Loaded Demo Subscriber (${demoCust.name})!`,
        "success"
      );
    }
  };

  const activePlans = db.plans.filter((p) => p.active);
  const mySubs = currentUser ? db.subscriptions.filter((s) => s.userId === currentUser.id) : [];
  const today = todayIST();

  const handleSkip = async (sub: CustomerSubscription, date: string, mealSlot: MealSlotId) => {
    const k = `${sub.id}-${date}-${mealSlot}`;
    setBusyKey(k);
    try {
      const res = await fetch("/api/subscriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "skip_meal", subscriptionId: sub.id, date, mealSlot }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not skip meal", "error");
        return;
      }
      await refreshState();
      toast(
        lang === "hi"
          ? `${formatDateNice(date, "hi")} का टिफिन स्किप हुआ — +1 दिन (${formatDateNice(
              data.subscription.currentEndDate,
              "hi"
            )}) जुड़ गया!`
          : `Skipped ${formatDateNice(date, "en")} — +1 extra meal day added through ${formatDateNice(
              data.subscription.currentEndDate,
              "en"
            )}!`,
        "success"
      );
    } finally {
      setBusyKey("");
    }
  };

  const handleUnskip = async (sub: CustomerSubscription, date: string, mealSlot: MealSlotId) => {
    const k = `${sub.id}-${date}-${mealSlot}`;
    setBusyKey(k);
    try {
      const res = await fetch("/api/subscriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unskip_meal", subscriptionId: sub.id, date, mealSlot }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not undo skip", "error");
        return;
      }
      await refreshState();
      toast(lang === "hi" ? "स्किप वापस ले लिया गया" : "Meal restored to schedule", "info");
    } finally {
      setBusyKey("");
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-extrabold">{t(lang, "skipCalendarTitle")}</h1>
          <p className="text-xs text-[#6B5744] dark:text-cream-300">
            {lang === "hi"
              ? "सभी भोजन यहाँ दिखते हैं। एक टिफिन स्किप करने पर वह स्वतः 40 दिनों की अधिकतम सीमा तक अगले दिन जुड़ जाता है।"
              : "All meals are shown below. Skipping 1 meal automatically adds 1 extra meal day up to the plan's max validity cap (40 days for Monthly)."}
          </p>
        </div>

        {currentUser && (
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] px-3.5 py-2 text-xs font-bold">
            <Package className="h-4 w-4 text-saffron-600" />
            <span>
              {t(lang, "dabbasInHand")}: <strong className="text-saffron-600">{currentUser.dabbasInHand}</strong>
            </span>
          </div>
        )}
      </div>

      {!currentUser ? (
        <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-6 text-center space-y-3">
          <h2 className="font-display text-xl font-extrabold">{t(lang, "skipCalendarTitle")}</h2>
          <p className="text-xs text-[#6B5744] dark:text-cream-300">
            {lang === "hi"
              ? "अपने सभी 30–40 दिनों के टिफिन और स्किप कैलेंडर देखने के लिए लॉगिन करें, या नीचे से नया प्लान खरीदें।"
              : "Login with Mobile + OTP to view your active 40-day Skip Calendar, or choose a subscription plan below."}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenLogin}
              className="rounded-2xl bg-saffron-600 px-5 py-3 text-xs font-extrabold text-white"
            >
              {t(lang, "loginTitle")}
            </button>
            <button
              type="button"
              onClick={loginDemoSubscriber}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-leaf-600 px-4 py-3 text-xs font-extrabold text-leaf-700 dark:text-leaf-400"
            >
              <UserCheck className="h-4 w-4" />
              <span>{lang === "hi" ? "डेमो 40-दिन कैलेंडर देखें" : "Preview Demo 40-Day Calendar"}</span>
            </button>
          </div>
        </div>
      ) : mySubs.length === 0 ? (
        <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-6 text-center space-y-3">
          <p className="text-sm text-[#6B5744] dark:text-cream-300">
            {lang === "hi" ? "आपके पास अभी कोई सब्सक्रिप्शन नहीं है।" : "You have no tiffin subscriptions yet."}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={onBrowsePlans}
              className="rounded-2xl bg-saffron-600 px-5 py-3 text-xs font-extrabold text-white"
            >
              {t(lang, "viewPlans")}
            </button>
            <button
              type="button"
              onClick={loginDemoSubscriber}
              className="rounded-2xl border border-leaf-600 px-4 py-3 text-xs font-extrabold text-leaf-700 dark:text-leaf-400"
            >
              {lang === "hi" ? "डेमो 40-दिन कैलेंडर देखें" : "Preview Demo 40-Day Calendar"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {mySubs.map((sub) => {
            const totalWindowDays = daysBetweenInclusive(sub.startDate, sub.maxValidUntil);
            const activeSpanDays = daysBetweenInclusive(sub.startDate, sub.currentEndDate);
            const visibleCount = Math.min(totalWindowDays, showAllDaysLimit);
            const allDates = Array.from({ length: visibleCount }, (_, i) => addDays(sub.startDate, i));

            // Track sequential meal number across non-skipped, non-holiday scheduled days
            let mealCounter = 0;

            return (
              <div
                key={sub.id}
                className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 sm:p-5 shadow-card space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase mb-1 ${
                        sub.status === "active"
                          ? "bg-leaf-100 text-leaf-700"
                          : sub.status === "pending_upi"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {sub.status === "active"
                        ? lang === "hi"
                          ? "सक्रिय (Active)"
                          : "Active"
                        : sub.status === "pending_upi"
                        ? t(lang, "statusPendingUpi")
                        : sub.status}
                    </span>
                    <h2 className="text-lg font-extrabold">{lang === "hi" ? sub.planNameHi : sub.planNameEn}</h2>
                  </div>

                  {sub.status === "active" && (
                    <button
                      type="button"
                      onClick={() => onAddExtraDishes(sub.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-600 px-3.5 py-2 text-xs font-bold text-white active:scale-95 transition"
                    >
                      <PlusCircle className="h-4 w-4" />
                      <span>{lang === "hi" ? "एक्स्ट्रा डिश जोड़ें" : "Add Extra Dishes"}</span>
                    </button>
                  )}
                </div>

                {/* Buying Date & Serving Start Date */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-50 dark:bg-saffron-700/20 border border-saffron-500/30 px-3 py-1.5 font-bold text-saffron-700 dark:text-saffron-200">
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span>
                      {lang === "hi" ? "खरीदने / भुगतान की तिथि:" : "Date of Buying:"}{" "}
                      {formatDateNice(sub.createdAt.slice(0, 10), lang)}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-leaf-50 dark:bg-leaf-700/20 border border-leaf-600/30 px-3 py-1.5 font-bold text-leaf-700 dark:text-leaf-400">
                    <Utensils className="h-3.5 w-3.5" />
                    <span>
                      {lang === "hi" ? "टिफिन सेवा शुरू:" : "Serving Started:"}{" "}
                      {formatDateNice(sub.startDate, lang)}{" "}
                      {sub.startDate === sub.createdAt.slice(0, 10)
                        ? lang === "hi"
                          ? "(भुगतान के दिन से)"
                          : "(Day of Payment)"
                        : ""}
                    </span>
                  </span>
                </div>

                {/* Subscription Metrics + Carry-Forward Summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-2xl bg-[#FFF8E7] dark:bg-[#14100C] p-3 text-center">
                  <div>
                    <div className="text-[10px] text-[#6B5744] dark:text-cream-300">{t(lang, "remainingMeals")}</div>
                    <div className="text-base sm:text-lg font-extrabold text-saffron-600">
                      {sub.remainingMeals}/{sub.totalMeals}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#6B5744] dark:text-cream-300">
                      {lang === "hi" ? "स्किप व जुड़े दिन" : "Skipped → Added"}
                    </div>
                    <div className="text-base sm:text-lg font-extrabold text-leaf-600">
                      +{sub.skippedDates.length} {lang === "hi" ? "दिन" : "Days"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#6B5744] dark:text-cream-300">{t(lang, "currentEndDate")}</div>
                    <div className="text-xs sm:text-sm font-extrabold">{formatDateNice(sub.currentEndDate, lang)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#6B5744] dark:text-cream-300">
                      {lang === "hi" ? `अधिकतम (${totalWindowDays} दिन)` : `Max Cap (${totalWindowDays} Days)`}
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold text-leaf-600">
                      {formatDateNice(sub.maxValidUntil, lang)}
                    </div>
                  </div>
                </div>

                {/* Carry-forward Window Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-[#6B5744] dark:text-cream-300">
                    <span>
                      {lang === "hi"
                        ? `सक्रिय अवधि: ${activeSpanDays} / ${totalWindowDays} दिन`
                        : `Active Span: ${activeSpanDays} / ${totalWindowDays} Calendar Days`}
                    </span>
                    <span className="text-leaf-700 dark:text-leaf-400">
                      {totalWindowDays - activeSpanDays}{" "}
                      {lang === "hi" ? "दिन कैरी-फॉरवर्ड उपलब्ध" : "carry-forward days remaining"}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEDCC0] dark:bg-[#3A2E25]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-saffron-600 to-leaf-600 transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.round((activeSpanDays / totalWindowDays) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* Full All-Meals Calendar Grid */}
                {sub.status === "active" && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4 text-saffron-600" />
                        <span>
                          {lang === "hi"
                            ? `सभी ${visibleCount} दिनों का टिफिन कैलेंडर`
                            : `Complete ${visibleCount}-Day Meal Calendar (All Meals Shown)`}
                        </span>
                      </h3>
                      <span className="text-[11px] font-semibold text-[#6B5744] dark:text-cream-300">
                        Cutoff: {db.settings.mealSlots.find((m) => m.id === "dinner")?.skipCutoffTime || "16:00"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {allDates.map((dateStr, dayIdx) => {
                        const holiday = db.holidays.find((h) => h.date === dateStr);
                        const isPast = dateStr < today;
                        const isScheduled = dateStr <= sub.currentEndDate;
                        const isBonusReserve = dateStr > sub.currentEndDate;
                        const isExtendedDay =
                          isScheduled && dayIdx >= sub.totalMeals; // day beyond initial plan duration unlocked via skip/holiday

                        const skippedAllSlots =
                          isScheduled &&
                          !holiday &&
                          sub.mealSlots.every((sl) =>
                            sub.skippedDates.some((sk) => sk.date === dateStr && sk.mealSlot === sl)
                          );

                        if (isScheduled && !holiday && !skippedAllSlots) {
                          mealCounter += 1;
                        }
                        const currentMealNum = mealCounter;

                        return (
                          <div
                            key={dateStr}
                            className={`rounded-2xl border p-2.5 text-xs space-y-2 transition ${
                              holiday
                                ? "border-purple-400 bg-purple-50 dark:bg-purple-950/20"
                                : isBonusReserve
                                ? "border-dashed border-[#D9C6A5] dark:border-[#3A2E25] bg-[#FFF8E7]/50 dark:bg-[#14100C]/40 opacity-75"
                                : isExtendedDay
                                ? "border-leaf-500 bg-leaf-50/70 dark:bg-leaf-950/25"
                                : "border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C]"
                            }`}
                          >
                            <div className="flex items-center justify-between font-bold gap-1">
                              <span className="truncate">{formatDateNice(dateStr, lang)}</span>
                              {dateStr === today ? (
                                <span className="rounded bg-saffron-600 px-1.5 py-0.5 text-[9px] text-white shrink-0">
                                  TODAY
                                </span>
                              ) : isExtendedDay ? (
                                <span className="rounded bg-leaf-600 px-1.5 py-0.5 text-[9px] text-white shrink-0">
                                  +ADDED
                                </span>
                              ) : (
                                <span className="text-[10px] opacity-60 shrink-0">D{dayIdx + 1}</span>
                              )}
                            </div>

                            {holiday ? (
                              <div className="flex items-center gap-1 text-[10px] font-bold text-purple-700 dark:text-purple-300">
                                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                                <span>{lang === "hi" ? holiday.reasonHi : holiday.reasonEn}</span>
                              </div>
                            ) : isBonusReserve ? (
                              <div className="rounded-xl border border-dashed border-[#D9C6A5] dark:border-[#3A2E25] py-1.5 px-2 text-center text-[10px] font-semibold text-[#6B5744] dark:text-cream-300">
                                <ArrowRight className="inline h-3 w-3 mr-0.5" />
                                {lang === "hi" ? "अतिरिक्त दिन (स्किप पर खुलेगा)" : "Reserve Day (Unlocks on Skip)"}
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                {!skippedAllSlots && (
                                  <div className="text-[10px] font-bold text-[#6B5744] dark:text-cream-300">
                                    {lang === "hi" ? `टिफिन #${currentMealNum}` : `Meal #${currentMealNum}`}
                                    {isPast ? (lang === "hi" ? " • पूर्ण" : " • Served") : ""}
                                  </div>
                                )}

                                {sub.mealSlots.map((slot) => {
                                  const slotCfg = db.settings.mealSlots.find((s) => s.id === slot);
                                  const skipped = sub.skippedDates.some(
                                    (sk) => sk.date === dateStr && sk.mealSlot === slot
                                  );
                                  const openForSkip = isBeforeCutoff(dateStr, slotCfg?.skipCutoffTime || "16:00");
                                  const k = `${sub.id}-${dateStr}-${slot}`;

                                  return (
                                    <div key={slot}>
                                      {skipped ? (
                                        <div className="space-y-1">
                                          <div className="flex items-center justify-center gap-1 rounded-xl bg-leaf-100 dark:bg-leaf-700/30 py-1 text-[10px] font-bold text-leaf-700 dark:text-leaf-400">
                                            <CheckCircle2 className="h-3 w-3" />
                                            <span>{lang === "hi" ? "स्किप (+1 जुड़ा)" : "Skipped (+1 Added)"}</span>
                                          </div>
                                          {openForSkip && (
                                            <button
                                              type="button"
                                              disabled={busyKey === k}
                                              onClick={() => handleUnskip(sub, dateStr, slot)}
                                              className="w-full inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-[#6B5744] underline"
                                            >
                                              <RotateCcw className="h-2.5 w-2.5" />
                                              <span>{lang === "hi" ? "वापस लें" : "Undo Skip"}</span>
                                            </button>
                                          )}
                                        </div>
                                      ) : openForSkip ? (
                                        <button
                                          type="button"
                                          disabled={busyKey === k}
                                          onClick={() => handleSkip(sub, dateStr, slot)}
                                          className="w-full rounded-xl border border-saffron-600/50 bg-saffron-50 dark:bg-saffron-700/20 py-1.5 text-[11px] font-bold text-saffron-700 dark:text-saffron-200 active:scale-95 transition"
                                        >
                                          <Utensils className="inline h-3 w-3 mr-1" />
                                          {sub.mealSlots.length > 1 ? `Skip ${slot} (+1d)` : t(lang, "skipMealBtn")}
                                        </button>
                                      ) : (
                                        <div className="flex items-center justify-center gap-1 rounded-xl bg-black/5 dark:bg-white/5 py-1.5 text-[10px] font-semibold opacity-65">
                                          <Lock className="h-3 w-3" />
                                          <span>{isPast ? (lang === "hi" ? "डिलीवर हुआ" : "Completed") : t(lang, "cutoffLocked")}</span>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {totalWindowDays > visibleCount && (
                      <button
                        type="button"
                        onClick={() => setShowAllDaysLimit((prev) => prev + 45)}
                        className="w-full rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] py-2.5 text-xs font-bold text-saffron-600"
                      >
                        {lang === "hi"
                          ? `और दिन दिखाएं (${visibleCount}/${totalWindowDays})`
                          : `Show More Days (${visibleCount} of ${totalWindowDays})`}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Available Subscription Plans (Buy Directly from Subscription Tab) */}
      {onBuyPlan && (
        <section className="space-y-3 pt-2">
          <div>
            <h2 className="font-display text-xl font-extrabold">{t(lang, "plansTitle")}</h2>
            <p className="text-xs text-leaf-700 dark:text-leaf-400 font-semibold">
              {lang === "hi"
                ? "भुगतान के दिन से ही टिफिन सेवा शुरू • ₹0 मुफ़्त डिलीवरी"
                : "Dishes start serving on the day of payment • ₹0 Free Delivery"}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {activePlans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-col justify-between rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 shadow-card space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold">{lang === "hi" ? plan.nameHi : plan.nameEn}</h3>
                    <p className="text-xs text-[#6B5744] dark:text-cream-300 mt-0.5">
                      {plan.includedMeals} {lang === "hi" ? "भोजन" : "Meals"} •{" "}
                      {plan.maxValidityDays >= 450
                        ? `15 ${t(lang, "monthsLabel")}`
                        : `${plan.maxValidityDays} ${t(lang, "daysLabel")}`}
                    </p>
                  </div>
                  <div className="text-xl font-extrabold text-saffron-600">₹{plan.price}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onBuyPlan(plan)}
                  className="w-full rounded-2xl bg-gradient-to-r from-saffron-600 to-saffron-500 py-2.5 text-xs font-extrabold text-white shadow-warm active:scale-[0.98] transition"
                >
                  {t(lang, "buySubscription")}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7-Day Subscription Meal Menu (Monday to Sunday — What We Serve Each Day) */}
      <section className="space-y-3 pt-2">
        <div>
          <h2 className="font-display text-xl font-extrabold flex items-center gap-2">
            <Utensils className="h-5 w-5 text-saffron-600" />
            <span>
              {lang === "hi"
                ? "7-दिवसीय साप्ताहिक टिफिन मेनू (किस दिन क्या मिलेगा)"
                : "7-Day Subscription Menu (What We Serve Each Day)"}
            </span>
          </h2>
          <p className="text-xs text-[#6B5744] dark:text-cream-300">
            {lang === "hi"
              ? "सोमवार से रविवार तक हर दिन ताज़ा घर जैसा शुद्ध शाकाहारी डिनर।"
              : "See the exact homemade pure-veg dishes served from Monday to Sunday."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {(db.weeklyMenu || []).map((dayItem) => (
            <div
              key={dayItem.day}
              className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 shadow-card space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-saffron-600 px-3 py-1 text-xs font-extrabold text-white">
                  {lang === "hi" ? dayItem.dayHi : dayItem.dayEn}
                </span>
                <span className="text-[11px] font-bold text-leaf-700 dark:text-leaf-400">
                  {lang === "hi" ? "100% शुद्ध शाकाहारी" : "100% Pure Veg"}
                </span>
              </div>

              {dayItem.images && dayItem.images.length > 0 && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {dayItem.images.map((imgSrc, idx) => (
                    <img
                      key={idx}
                      src={imgSrc}
                      alt={`${dayItem.dayEn} dish ${idx + 1}`}
                      className="h-24 w-32 rounded-2xl object-cover shrink-0 border border-[#EEDCC0] dark:border-[#3A2E25]"
                    />
                  ))}
                </div>
              )}

              <div className="text-xs sm:text-sm font-extrabold leading-snug">
                {lang === "hi" ? dayItem.dishesHi : dayItem.dishesEn}
              </div>
              {(lang === "hi" ? dayItem.notesHi : dayItem.notesEn) && (
                <p className="text-[11px] text-[#6B5744] dark:text-cream-300">
                  {lang === "hi" ? dayItem.notesHi : dayItem.notesEn}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Customer Custom Dish & Demand Box */}
      <section className="rounded-3xl border-2 border-saffron-500/30 bg-gradient-to-br from-saffron-50/70 to-white dark:from-saffron-700/15 dark:to-[#1F1914] p-4 sm:p-5 shadow-card space-y-3">
        <div className="flex items-start gap-2.5">
          <MessageSquarePlus className="h-5 w-5 text-saffron-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-extrabold">
              {lang === "hi"
                ? "अपनी पसंद की डिश या विशेष मांग लिखें"
                : "Write Your Dish Preference or Custom Demand"}
            </h2>
            <p className="text-xs text-[#6B5744] dark:text-cream-300">
              {lang === "hi"
                ? "कोई खास सब्जी, रोटी या कम मसाले की मांग लिखें — यह सीधे ओनर एडमिन पैनल में दिखेगी।"
                : "Request a dish you'd love in the 7-day menu or share dietary preferences — shown directly in the Owner Admin Panel."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmitDishRequest} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={reqName}
              onChange={(e) => setReqName(e.target.value)}
              placeholder={currentUser?.name || (lang === "hi" ? "आपका नाम (वैकल्पिक)" : "Your Name (Optional)")}
              className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3 py-2 text-base"
            />
            <input
              type="tel"
              value={reqMobile}
              onChange={(e) => setReqMobile(e.target.value)}
              placeholder={currentUser?.mobile || (lang === "hi" ? "मोबाइल नंबर (वैकल्पिक)" : "Mobile (Optional)")}
              className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3 py-2 text-base"
            />
            <select
              value={reqDay}
              onChange={(e) => setReqDay(e.target.value)}
              className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3 py-2 text-base font-semibold"
            >
              <option value="Any Day">{lang === "hi" ? "कोई भी दिन" : "Any Day"}</option>
              {(db.weeklyMenu || []).map((d) => (
                <option key={d.day} value={d.dayEn}>
                  {lang === "hi" ? d.dayHi : d.dayEn}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={2}
            value={reqText}
            onChange={(e) => setReqText(e.target.value)}
            placeholder={
              lang === "hi"
                ? "उदा.: बुधवार को पालक पनीर या बेसन चिल्ला रखें / दाल कम तीखी रखें..."
                : "e.g., Please serve Palak Paneer on Wednesday / Keep dal less spicy..."
            }
            className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] p-3 text-base"
          />

          <button
            type="submit"
            disabled={reqSending}
            className="inline-flex items-center gap-2 rounded-2xl bg-leaf-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm active:scale-95 transition disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>
              {reqSending
                ? lang === "hi"
                  ? "भेज रहे हैं..."
                  : "Sending..."
                : lang === "hi"
                ? "डिश मांग भेजें"
                : "Submit Dish Demand"}
            </span>
          </button>
        </form>
      </section>
    </div>
  );
}
