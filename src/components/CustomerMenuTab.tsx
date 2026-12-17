"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, Minus, ShoppingBag, Sparkles, UtensilsCrossed } from "lucide-react";
import { DishBadge, MenuItem } from "@/lib/types";
import { t } from "@/lib/i18n";
import { useApp } from "./AppContext";
import { OptionalContactBanner } from "./OptionalContactBanner";

interface CustomerMenuTabProps {
  onGoToCart: () => void;
}

export function CustomerMenuTab({ onGoToCart }: CustomerMenuTabProps) {
  const { db, lang, cart, addToCart, updateCartQty, toast } = useApp();
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [priceFilter, setPriceFilter] = useState<"all" | "under50" | "50to100" | "over100">("all");

  if (!db) return null;

  const activeCategories = db.categories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder);

  const filteredItems = db.menuItems.filter((item) => {
    if (!item.available) return false;
    if (selectedCat !== "all" && item.categoryId !== selectedCat) return false;
    if (priceFilter === "under50" && item.price >= 50) return false;
    if (priceFilter === "50to100" && (item.price < 50 || item.price > 100)) return false;
    if (priceFilter === "over100" && item.price <= 100) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.nameEn.toLowerCase().includes(q) ||
        item.nameHi.toLowerCase().includes(q) ||
        item.descriptionEn.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const badgeLabel = (b: DishBadge) => {
    switch (b) {
      case "todays_special":
        return { text: t(lang, "badgeTodaysSpecial"), cls: "bg-saffron-600 text-white" };
      case "popular":
        return { text: t(lang, "badgePopular"), cls: "bg-amber-500 text-white" };
      case "recommended_addon":
        return { text: t(lang, "badgeRecommended"), cls: "bg-leaf-600 text-white" };
      case "festival_special":
        return { text: t(lang, "badgeFestival"), cls: "bg-purple-600 text-white" };
      case "sunday_special":
        return { text: t(lang, "badgeSunday"), cls: "bg-rose-600 text-white" };
    }
  };

  const getQty = (id: string) => cart.find((c) => c.menuItemId === id)?.quantity || 0;
  const totalCartItems = cart.reduce((s, c) => s + c.quantity, 0);
  const totalCartAmount = cart.reduce((s, c) => s + c.price * c.quantity, 0);

  const handleAdd = (item: MenuItem) => {
    addToCart(item, 1);
    toast(lang === "hi" ? `${item.nameHi} कार्ट में जोड़ा गया` : `${item.nameEn} added`, "success");
  };

  return (
    <div className="space-y-4 pb-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold">{t(lang, "menuTitle")}</h1>
        <p className="text-xs text-[#6B5744] dark:text-cream-300">{t(lang, "menuSubtitle")}</p>
      </div>

      <OptionalContactBanner compact />

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B5744]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t(lang, "searchPlaceholder")}
          className="w-full rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] pl-10 pr-4 py-3 text-base shadow-sm"
        />
      </div>

      {/* Category Chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSelectedCat("all")}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
            selectedCat === "all"
              ? "bg-saffron-600 text-white shadow-sm"
              : "bg-white dark:bg-[#1F1914] border border-[#EEDCC0] dark:border-[#3A2E25]"
          }`}
        >
          {t(lang, "allCategories")}
        </button>
        {activeCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCat(cat.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
              selectedCat === cat.id
                ? "bg-saffron-600 text-white shadow-sm"
                : "bg-white dark:bg-[#1F1914] border border-[#EEDCC0] dark:border-[#3A2E25]"
            }`}
          >
            {lang === "hi" ? cat.nameHi : cat.nameEn}
          </button>
        ))}
      </div>

      {/* Price Filters */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {(
          [
            { id: "all", label: t(lang, "priceAll") },
            { id: "under50", label: t(lang, "priceUnder50") },
            { id: "50to100", label: t(lang, "price50to100") },
            { id: "over100", label: t(lang, "priceOver100") },
          ] as const
        ).map((pf) => (
          <button
            key={pf.id}
            type="button"
            onClick={() => setPriceFilter(pf.id)}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
              priceFilter === pf.id
                ? "bg-leaf-600 text-white"
                : "bg-[#F5E9CE]/70 dark:bg-[#2A211A] text-[#5D4834] dark:text-cream-200"
            }`}
          >
            {pf.label}
          </button>
        ))}
      </div>

      {/* Menu Grid (Mobile 1-col, Tablet 2-col, Desktop 3-col) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item, idx) => {
          const qty = getQty(item.id);
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.04, 0.25) }}
              className="overflow-hidden rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] shadow-card flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 w-full overflow-hidden bg-saffron-50 dark:bg-saffron-700/15 flex items-center justify-center">
                  {item.image ? (
                    <img src={item.image} alt={item.nameEn} className="h-full w-full object-cover" />
                  ) : (
                    <UtensilsCrossed className="h-10 w-10 text-saffron-600" />
                  )}
                  {/* Pure Veg Dot */}
                  <span className="absolute top-2.5 left-2.5 flex h-5 w-5 items-center justify-center rounded border-2 border-leaf-600 bg-white">
                    <span className="h-2.5 w-2.5 rounded-full bg-leaf-600" />
                  </span>
                  {/* Badges */}
                  <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1">
                    {item.badges.slice(0, 2).map((b) => {
                      const info = badgeLabel(b);
                      return (
                        <span
                          key={b}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow ${info.cls}`}
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          {info.text}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 pb-2">
                  <div className="mb-1">
                    <span className="inline-block rounded-full bg-leaf-50 dark:bg-leaf-700/25 px-2 py-0.5 text-[10px] font-bold text-leaf-700 dark:text-leaf-400">
                      {lang === "hi" ? "सभी तारीखों पर उपलब्ध" : "Available All Dates (Mon–Sun)"}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold leading-snug">
                    {lang === "hi" ? item.nameHi : item.nameEn}
                  </h3>
                  <p className="mt-1 text-xs text-[#6B5744] dark:text-cream-300 line-clamp-2">
                    {lang === "hi" ? item.descriptionHi : item.descriptionEn}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between px-4 pb-4 pt-2">
                <div className="text-lg font-extrabold text-saffron-600">₹{item.price}</div>
                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={() => handleAdd(item)}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-saffron-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm active:scale-95 transition"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t(lang, "addToCart")}</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-saffron-600 bg-saffron-50 dark:bg-saffron-700/20 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, -1)}
                      className="rounded-xl p-1.5 text-saffron-700 dark:text-saffron-200 active:scale-90"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[20px] text-center text-sm font-extrabold">{qty}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, 1)}
                      className="rounded-xl p-1.5 text-saffron-700 dark:text-saffron-200 active:scale-90"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Floating Cart Bar on Mobile/Tablet */}
      {totalCartItems > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="sticky bottom-20 z-30"
        >
          <button
            type="button"
            onClick={onGoToCart}
            className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-leaf-600 to-leaf-500 px-4 py-3.5 text-white shadow-xl active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5" />
              <div className="text-left">
                <div className="text-xs font-bold">
                  {totalCartItems} {lang === "hi" ? "आइटम कार्ट में" : "Item(s) in Cart"}
                </div>
                <div className="text-sm font-extrabold">₹{totalCartAmount}</div>
              </div>
            </div>
            <span className="rounded-xl bg-white/20 px-3 py-1.5 text-xs font-extrabold">
              {lang === "hi" ? "कार्ट देखें →" : "View Cart →"}
            </span>
          </button>
        </motion.div>
      )}
    </div>
  );
}
