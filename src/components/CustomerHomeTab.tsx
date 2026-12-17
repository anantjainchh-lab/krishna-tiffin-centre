"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  CheckCircle2,
  Star,
  Truck,
  ShieldCheck,
  CalendarClock,
  Plus,
  Play,
  Tag,
  UtensilsCrossed,
} from "lucide-react";
import { MenuItem, SubscriptionPlan } from "@/lib/types";
import { t } from "@/lib/i18n";
import { useApp } from "./AppContext";
import { OptionalContactBanner } from "./OptionalContactBanner";

interface CustomerHomeTabProps {
  onOrderNow: () => void;
  onBuyPlan: (plan: SubscriptionPlan) => void;
  onReplayIntro: () => void;
  onOpenSubscriptions: () => void;
  onOpenCustomizeAddons: () => void;
}

export function CustomerHomeTab({
  onOrderNow,
  onBuyPlan,
  onReplayIntro,
  onOpenSubscriptions,
  onOpenCustomizeAddons,
}: CustomerHomeTabProps) {
  const { db, lang, addToCart, toast, currentUser } = useApp();
  if (!db) return null;

  const activePlans = db.plans.filter((p) => p.active);
  const allDishes = db.menuItems.filter((m) => m.available);
  const activeCoupons = db.coupons.filter((c) => c.active);
  const hasActiveSub = Boolean(
    currentUser && db.subscriptions.some((s) => s.userId === currentUser.id && s.status === "active")
  );

  const handleQuickAdd = (item: MenuItem) => {
    addToCart(item, 1);
    toast(
      lang === "hi" ? `${item.nameHi} कार्ट में जोड़ा गया` : `${item.nameEn} added to cart`,
      "success"
    );
  };

  return (
    <div className="space-y-7 pb-6">
      {/* Food-Focused Homepage Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#241509] text-white shadow-warm"
      >
        <div className="relative flex min-h-[290px] sm:min-h-[330px] w-full flex-col justify-between p-4 sm:p-6">
          <img
            src="/images/hero-tiffin.jpg"
            alt="Traditional Indian Steel Tiffin Box"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A0E05] via-[#1A0E05]/65 to-[#1A0E05]/25" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-600/95 px-3 py-1 text-[11px] font-bold text-white shadow">
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
              {t(lang, "pureVegBadge")}
            </span>

            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex items-center gap-1.5 rounded-full bg-black/55 hover:bg-black/75 px-3 py-1 text-[11px] font-semibold text-cream-100 backdrop-blur-md active:scale-95 transition"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>{t(lang, "replayIntro")}</span>
            </button>
          </div>

          <div className="relative z-10 space-y-2.5">
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight drop-shadow">
              {t(lang, "heroHeadline")}
            </h1>
            <p className="max-w-xl text-xs sm:text-sm text-cream-200 leading-relaxed">{t(lang, "heroSub")}</p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOrderNow}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-saffron-600 to-saffron-500 px-5 py-3 text-sm font-extrabold text-white shadow-warm active:scale-95 transition"
              >
                <UtensilsCrossed className="h-4 w-4" />
                <span>{t(lang, "orderNow")}</span>
              </button>
              <a
                href="#plans-section"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md px-4 py-3 text-xs sm:text-sm font-bold text-white active:scale-95 transition"
              >
                <span>{t(lang, "viewPlans")}</span>
              </a>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Optional Contact Before Ordering */}
      <OptionalContactBanner />

      {/* Active Offers Strip */}
      {activeCoupons.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-1.5">
              <Tag className="h-4 w-4 text-saffron-600" />
              <span>{t(lang, "offersTitle")}</span>
            </h2>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {activeCoupons.map((cpn) => (
              <div
                key={cpn.id}
                className="min-w-[240px] sm:min-w-[270px] shrink-0 rounded-2xl border border-saffron-500/30 bg-gradient-to-br from-saffron-50 to-white dark:from-saffron-700/20 dark:to-[#1F1914] p-3.5 shadow-card"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="rounded-lg bg-saffron-600 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider text-white">
                    {cpn.code}
                  </span>
                  <span className="text-[11px] font-bold text-leaf-700 dark:text-leaf-400">
                    {cpn.discountType === "percent" ? `${cpn.value}% OFF` : `₹${cpn.value} OFF`}
                  </span>
                </div>
                <p className="text-xs font-bold">{lang === "hi" ? cpn.titleHi : cpn.titleEn}</p>
                <p className="text-[11px] text-[#6B5744] dark:text-cream-300 mt-0.5">
                  {lang === "hi" ? `न्यूनतम ऑर्डर ₹${cpn.minOrder}` : `Min order ₹${cpn.minOrder}`}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tiffin Customisation Callout */}
      <motion.section
        whileHover={{ y: -2 }}
        className="rounded-3xl border border-leaf-600/30 bg-gradient-to-r from-leaf-50 via-white to-saffron-50 dark:from-leaf-700/20 dark:via-[#1F1914] dark:to-saffron-700/15 p-4 sm:p-5 shadow-card"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-leaf-700 dark:text-leaf-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t(lang, "customizeBannerTitle")}</span>
            </div>
            <p className="text-xs text-[#6B5744] dark:text-cream-300">{t(lang, "customizeBannerDesc")}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            {hasActiveSub && (
              <button
                type="button"
                onClick={onOpenSubscriptions}
                className="rounded-xl border border-leaf-600 px-3.5 py-2 text-xs font-bold text-leaf-700 dark:text-leaf-400 active:scale-95 transition"
              >
                {lang === "hi" ? "स्किप कैलेंडर" : "Skip Calendar"}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCustomizeAddons}
              className="rounded-xl bg-leaf-600 px-4 py-2 text-xs font-bold text-white shadow-sm active:scale-95 transition"
            >
              {lang === "hi" ? "एक्स्ट्रा डिश जोड़ें" : "Add Extra Dishes"}
            </button>
          </div>
        </div>
      </motion.section>

      {/* Vertical Subscription Plan Cards (Spec: Vertical Plan List) */}
      <section id="plans-section" className="space-y-3.5">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold">{t(lang, "plansTitle")}</h2>
          <p className="text-xs sm:text-sm text-[#6B5744] dark:text-cream-300">{t(lang, "plansSubtitle")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activePlans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: index * 0.06 }}
              className={`relative flex flex-col justify-between rounded-3xl border p-4 sm:p-5 shadow-card transition ${
                plan.popular
                  ? "border-saffron-600 bg-gradient-to-b from-saffron-50/80 to-white dark:from-saffron-700/20 dark:to-[#1F1914] ring-2 ring-saffron-500/25"
                  : "border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914]"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 right-4 rounded-full bg-saffron-600 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
                  {lang === "hi" ? "सबसे लोकप्रिय" : "Most Popular"}
                </span>
              )}

              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      {plan.mealSlots.map((slot) => (
                        <span
                          key={slot}
                          className="rounded-full bg-leaf-100 dark:bg-leaf-700/30 px-2.5 py-0.5 text-[10px] font-bold uppercase text-leaf-700 dark:text-leaf-400"
                        >
                          {slot}
                        </span>
                      ))}
                      {plan.tier !== "daily" && (
                        <span className="rounded-full bg-saffron-100 dark:bg-saffron-700/30 px-2.5 py-0.5 text-[10px] font-bold text-saffron-700 dark:text-saffron-200">
                          {t(lang, "freeDeliveryTag")}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold">
                      {lang === "hi" ? plan.nameHi : plan.nameEn}
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-2xl font-extrabold text-saffron-600">₹{plan.price}</div>
                    <div className="text-[11px] font-semibold text-[#6B5744] dark:text-cream-300">
                      ₹{Math.round(plan.price / plan.includedMeals)} / {lang === "hi" ? "टिफिन" : "meal"}
                    </div>
                  </div>
                </div>

                {/* Key Stats Grid */}
                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FFF8E7] dark:bg-[#14100C] p-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <UtensilsCrossed className="h-4 w-4 text-saffron-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-[#6B5744] dark:text-cream-300">{t(lang, "mealsIncluded")}</div>
                      <div className="font-bold">
                        {plan.includedMeals} {lang === "hi" ? "भोजन" : "Meals"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-leaf-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-[#6B5744] dark:text-cream-300">{t(lang, "validityWindow")}</div>
                      <div className="font-bold">
                        {plan.maxValidityDays >= 450
                          ? `15 ${t(lang, "monthsLabel")}`
                          : `${plan.maxValidityDays} ${t(lang, "daysLabel")}`}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Features List */}
                <ul className="space-y-1.5 text-xs text-[#4A3828] dark:text-cream-200">
                  {(lang === "hi" ? plan.featuresHi : plan.featuresEn).map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-leaf-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onBuyPlan(plan)}
                className="mt-4 w-full rounded-2xl bg-gradient-to-r from-saffron-600 to-saffron-500 py-3 text-sm font-extrabold text-white shadow-warm active:scale-[0.98] transition"
              >
                {t(lang, "buySubscription")}
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* All Tiffins & Homemade Dishes (Available on All Dates) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-extrabold">
              {lang === "hi"
                ? `सभी टिफिन और घर के व्यंजन (${allDishes.length})`
                : `All Tiffins & Homemade Dishes (${allDishes.length})`}
            </h2>
            <p className="text-xs text-leaf-700 dark:text-leaf-400 font-semibold">
              {lang === "hi"
                ? "सभी तारीखों (सोमवार से रविवार) पर ताज़ा उपलब्ध"
                : "Available on all dates (Monday – Sunday)"}
            </p>
          </div>
          <button
            type="button"
            onClick={onOrderNow}
            className="text-xs font-extrabold text-saffron-600 underline"
          >
            {lang === "hi" ? "फ़िल्टर व खोजें" : "Filter & Search Menu"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {allDishes.map((item) => (
            <motion.div
              key={item.id}
              whileTap={{ scale: 0.99 }}
              className="flex gap-3 rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3 shadow-card"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.nameEn}
                  className="h-24 w-24 rounded-xl object-cover shrink-0"
                />
              ) : (
                <div className="h-24 w-24 rounded-xl bg-saffron-50 dark:bg-saffron-700/20 flex items-center justify-center shrink-0">
                  <UtensilsCrossed className="h-7 w-7 text-saffron-600" />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="inline-block rounded-full bg-leaf-50 dark:bg-leaf-700/25 px-2 py-0.5 text-[9px] font-bold text-leaf-700 dark:text-leaf-400">
                      {lang === "hi" ? "सभी दिन उपलब्ध" : "Available All Dates"}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold leading-snug line-clamp-2">
                    {lang === "hi" ? item.nameHi : item.nameEn}
                  </h3>
                  <p className="text-[11px] text-[#6B5744] dark:text-cream-300 line-clamp-2 mt-0.5">
                    {lang === "hi" ? item.descriptionHi : item.descriptionEn}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-1.5">
                  <span className="text-sm font-extrabold text-saffron-600">₹{item.price}</span>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(item)}
                    className="inline-flex items-center gap-1 rounded-xl bg-leaf-600 px-3 py-1.5 text-xs font-bold text-white active:scale-95 transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t(lang, "addToCart")}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why Families & Students Trust Us */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            icon: ShieldCheck,
            titleEn: "100% Pure Veg & Hygienic",
            titleHi: "100% शुद्ध शाकाहारी व स्वच्छ",
            descEn: "Freshly sourced vegetables, chakki atta & pure desi ghee.",
            descHi: "ताज़ी सब्ज़ियाँ, चक्की आटा और शुद्ध देसी घी।",
          },
          {
            icon: Truck,
            titleEn: "Free Delivery on Plans",
            titleHi: "प्लान पर मुफ़्त डिलीवरी",
            descEn: "Zero delivery fee on Weekly, Monthly & Yearly plans.",
            descHi: "साप्ताहिक, मासिक और वार्षिक प्लान पर ₹0 डिलीवरी शुल्क।",
          },
          {
            icon: CalendarClock,
            titleEn: "Smart Skip Carry-Forward",
            titleHi: "स्मार्ट स्किप कैरी-फॉरवर्ड",
            descEn: "Skip before cutoff & your meal validity extends +1 day.",
            descHi: "कटऑफ से पहले स्किप करने पर टिफिन वैधता +1 दिन बढ़ेगी।",
          },
        ].map((card, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white/80 dark:bg-[#1F1914] p-4 shadow-card"
          >
            <card.icon className="h-6 w-6 text-saffron-600 mb-2" />
            <h3 className="text-sm font-extrabold">{lang === "hi" ? card.titleHi : card.titleEn}</h3>
            <p className="text-xs text-[#6B5744] dark:text-cream-300 mt-1">
              {lang === "hi" ? card.descHi : card.descEn}
            </p>
          </div>
        ))}
      </section>

      {/* Verified Customer Reviews */}
      {db.reviews.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-extrabold">{t(lang, "reviewsTitle")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {db.reviews.slice(0, 6).map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 shadow-card"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div>
                    <div className="text-xs font-extrabold">{rev.customerName}</div>
                    <div className="text-[10px] text-[#6B5744] dark:text-cream-300">{rev.orderOrSubLabel}</div>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                {rev.comment && <p className="text-xs text-[#4A3828] dark:text-cream-200">{rev.comment}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
