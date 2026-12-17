"use client";

import React, { useState } from "react";
import {
  UtensilsCrossed,
  CalendarPlus,
  Tag,
  Truck,
  BarChart3,
  Settings as SettingsIcon,
  Plus,
  Trash2,
  Save,
  Clock,
  Star,
  KeyRound,
  CalendarDays,
  MessageSquarePlus,
  X,
  Users,
  AlertTriangle,
} from "lucide-react";
import { DishBadge, MealSlotConfig, User } from "@/lib/types";
import { useApp } from "./AppContext";

export function AdminOwnerControls() {
  const { db, lang, staffUser, setStaffUser, refreshState, toast } = useApp();
  const [ownerTab, setOwnerTab] = useState<
    "menu" | "weekly" | "plans" | "customers" | "holidays" | "offers" | "delivery" | "reports" | "system"
  >("menu");
  const [deleteCustTarget, setDeleteCustTarget] = useState<User | null>(null);

  // Quick add dish form
  const [dishNameEn, setDishNameEn] = useState("");
  const [dishNameHi, setDishNameHi] = useState("");
  const [dishPrice, setDishPrice] = useState("60");
  const [dishCat, setDishCat] = useState("cat-regular");
  const [dishImg, setDishImg] = useState("/images/thali-regular.jpg");

  // Category form
  const [catNameEn, setCatNameEn] = useState("");
  const [catNameHi, setCatNameHi] = useState("");

  // Holiday form
  const [holDate, setHolDate] = useState("");
  const [holReasonEn, setHolReasonEn] = useState("Festival Kitchen Holiday");
  const [holReasonHi, setHolReasonHi] = useState("त्योहार रसोई अवकाश");

  // Coupon form
  const [cpnCode, setCpnCode] = useState("");
  const [cpnValue, setCpnValue] = useState("30");
  const [cpnType, setCpnType] = useState<"flat" | "percent">("flat");

  // Sub-Admin form
  const [subName, setSubName] = useState("");
  const [subUser, setSubUser] = useState("");
  const [subEmail, setSubEmail] = useState("");
  const [subPass, setSubPass] = useState("");

  // Owner credentials form
  const [ownerUsername, setOwnerUsername] = useState(staffUser?.username || "owner");
  const [ownerEmail, setOwnerEmail] = useState(staffUser?.email || "rakesh@krishnatiffin.in");
  const [ownerNewPass, setOwnerNewPass] = useState("");
  const [ownerConfirmPass, setOwnerConfirmPass] = useState("");

  // Add Membership Plan form
  const [planNameEn, setPlanNameEn] = useState("");
  const [planNameHi, setPlanNameHi] = useState("");
  const [planTier, setPlanTier] = useState<"daily" | "weekly" | "monthly" | "yearly">("monthly");
  const [planPrice, setPlanPrice] = useState("2200");
  const [planMeals, setPlanMeals] = useState("30");
  const [planDuration, setPlanDuration] = useState("30");
  const [planMaxDays, setPlanMaxDays] = useState("40");
  const [planSlots, setPlanSlots] = useState<("dinner" | "lunch" | "breakfast")[]>(["dinner"]);
  const [planPopular, setPlanPopular] = useState(false);

  if (!db) return null;

  const adminCall = async (payload: Record<string, unknown>, msg: string) => {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Action failed", "error");
      return false;
    }
    await refreshState();
    toast(msg, "success");
    return true;
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>, onDone: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) onDone(data.url);
  };

  const totalOrderRev = db.orders
    .filter((o) => o.paymentStatus === "approved" && o.status !== "cancelled")
    .reduce((s, o) => s + o.total, 0);
  const totalSubRev = db.subscriptions
    .filter((s) => s.status === "active" || s.status === "expired")
    .reduce((s, sub) => s + sub.amountPaid, 0);

  const newRequestsCount = (db.dishRequests || []).filter((r) => r.status === "new").length;

  const tabs = [
    { id: "menu", icon: UtensilsCrossed, en: "Menu & Categories", hi: "मेनू व श्रेणियाँ" },
    {
      id: "weekly",
      icon: CalendarDays,
      en: `7-Day Menu & Demands${newRequestsCount ? ` (${newRequestsCount})` : ""}`,
      hi: `7-दिन मेनू व मांग${newRequestsCount ? ` (${newRequestsCount})` : ""}`,
    },
    { id: "plans", icon: CalendarPlus, en: "Plans & Meal Slots", hi: "प्लान व टाइम स्लॉट" },
    { id: "customers", icon: Users, en: "Customers", hi: "ग्राहक" },
    { id: "holidays", icon: Clock, en: "Holidays & Cutoffs", hi: "अवकाश व कटऑफ" },
    { id: "offers", icon: Tag, en: "Offers & Coupons", hi: "ऑफर व कूपन" },
    { id: "delivery", icon: Truck, en: "Delivery & Dabba", hi: "डिलीवरी व डिब्बा" },
    { id: "reports", icon: BarChart3, en: "Reports & Reviews", hi: "रिपोर्ट व समीक्षा" },
    { id: "system", icon: SettingsIcon, en: "System & API Keys", hi: "सिस्टम व API" },
  ] as const;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setOwnerTab(tb.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold transition ${
              ownerTab === tb.id
                ? "bg-[#2B1707] dark:bg-saffron-600 text-white shadow-sm"
                : "bg-white dark:bg-[#1F1914] border border-[#EEDCC0] dark:border-[#3A2E25]"
            }`}
          >
            <tb.icon className="h-3.5 w-3.5" />
            <span>{lang === "hi" ? tb.hi : tb.en}</span>
          </button>
        ))}
      </div>

      {/* 1. Menu & Category Manager */}
      {ownerTab === "menu" && (
        <div className="space-y-5">
          {/* Categories */}
          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <h3 className="text-sm font-extrabold">{lang === "hi" ? "श्रेणियाँ जोड़ें / हटाएं" : "Categories Manager"}</h3>
            <div className="flex flex-wrap gap-2">
              {db.categories.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8E7] dark:bg-[#14100C] border border-[#EEDCC0] px-3 py-1 text-xs font-bold"
                >
                  <span>{lang === "hi" ? c.nameHi : c.nameEn}</span>
                  <button
                    type="button"
                    onClick={() => adminCall({ action: "delete_category", categoryId: c.id }, "Category removed")}
                    className="text-rose-500"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={catNameEn}
                onChange={(e) => setCatNameEn(e.target.value)}
                placeholder="Category (English)"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={catNameHi}
                onChange={(e) => setCatNameHi(e.target.value)}
                placeholder="श्रेणी (हिंदी)"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={async () => {
                  const ok = await adminCall(
                    { action: "save_category", category: { nameEn: catNameEn, nameHi: catNameHi } },
                    "Category saved"
                  );
                  if (ok) {
                    setCatNameEn("");
                    setCatNameHi("");
                  }
                }}
                className="rounded-xl bg-leaf-600 py-2 text-xs font-bold text-white"
              >
                + {lang === "hi" ? "श्रेणी जोड़ें" : "Add Category"}
              </button>
            </div>
          </div>

          {/* Add Dish */}
          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <h3 className="text-sm font-extrabold">{lang === "hi" ? "नया व्यंजन जोड़ें" : "Add New Dish"}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={dishNameEn}
                onChange={(e) => setDishNameEn(e.target.value)}
                placeholder="Dish Name (English)"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={dishNameHi}
                onChange={(e) => setDishNameHi(e.target.value)}
                placeholder="व्यंजन का नाम (हिंदी)"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={dishPrice}
                onChange={(e) => setDishPrice(e.target.value)}
                placeholder="Price ₹"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <select
                value={dishCat}
                onChange={(e) => setDishCat(e.target.value)}
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              >
                {db.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="cursor-pointer rounded-xl border border-[#EEDCC0] px-3 py-2 text-xs font-bold">
                {lang === "hi" ? "फोटो अपलोड करें" : "Upload Dish Photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadImage(e, (url) => setDishImg(url))}
                />
              </label>
              <button
                type="button"
                onClick={async () => {
                  const ok = await adminCall(
                    {
                      action: "save_dish",
                      dish: {
                        nameEn: dishNameEn,
                        nameHi: dishNameHi || dishNameEn,
                        price: Number(dishPrice),
                        categoryId: dishCat,
                        image: dishImg,
                        badges: ["todays_special"],
                      },
                    },
                    "Dish added!"
                  );
                  if (ok) {
                    setDishNameEn("");
                    setDishNameHi("");
                  }
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-saffron-600 px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>{lang === "hi" ? "डिश जोड़ें" : "Add Dish"}</span>
              </button>
            </div>
          </div>

          {/* Existing Dishes Full Editor (Rewrite Names, Descriptions, Prices, Add/Delete Photos, Badges) */}
          <div className="space-y-3">
            {db.menuItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start gap-3">
                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    {item.image ? (
                      <img src={item.image} alt={item.nameEn} className="h-16 w-16 rounded-xl object-cover border border-[#EEDCC0]" />
                    ) : (
                      <div className="h-16 w-16 rounded-xl bg-saffron-50 dark:bg-saffron-700/20 flex items-center justify-center border border-[#EEDCC0]">
                        <UtensilsCrossed className="h-6 w-6 text-saffron-600" />
                      </div>
                    )}
                    <div className="flex gap-1">
                      <label className="cursor-pointer rounded-lg border border-[#EEDCC0] px-2 py-1 text-[10px] font-bold">
                        {item.image ? "Change" : "+ Photo"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadImage(e, (url) =>
                              adminCall({ action: "save_dish", dish: { ...item, image: url } }, "Dish photo updated")
                            )
                          }
                        />
                      </label>
                      {item.image && (
                        <button
                          type="button"
                          onClick={() =>
                            adminCall({ action: "save_dish", dish: { ...item, image: "" } }, "Dish picture deleted")
                          }
                          className="rounded-lg border border-rose-300 px-2 py-1 text-[10px] font-bold text-rose-600"
                          title="Delete picture"
                        >
                          Del
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-[200px] space-y-2 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        defaultValue={item.nameEn}
                        placeholder="Dish Name (English)"
                        onBlur={(e) => {
                          const v = e.target.value.trim();
                          if (v && v !== item.nameEn) {
                            adminCall({ action: "save_dish", dish: { ...item, nameEn: v } }, "Dish name updated");
                          }
                        }}
                        className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-2.5 py-1.5 text-xs font-bold"
                      />
                      <input
                        type="text"
                        defaultValue={item.nameHi}
                        placeholder="डिश का नाम (हिंदी)"
                        onBlur={(e) => {
                          const v = e.target.value.trim();
                          if (v && v !== item.nameHi) {
                            adminCall({ action: "save_dish", dish: { ...item, nameHi: v } }, "Hindi name updated");
                          }
                        }}
                        className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-2.5 py-1.5 text-xs font-bold"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        defaultValue={item.descriptionEn}
                        placeholder="Description (English)"
                        onBlur={(e) => {
                          const v = e.target.value.trim();
                          if (v !== item.descriptionEn) {
                            adminCall({ action: "save_dish", dish: { ...item, descriptionEn: v } }, "Description updated");
                          }
                        }}
                        className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-2.5 py-1.5 text-[11px]"
                      />
                      <input
                        type="text"
                        defaultValue={item.descriptionHi}
                        placeholder="विवरण (हिंदी)"
                        onBlur={(e) => {
                          const v = e.target.value.trim();
                          if (v !== item.descriptionHi) {
                            adminCall({ action: "save_dish", dish: { ...item, descriptionHi: v } }, "Hindi description updated");
                          }
                        }}
                        className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-2.5 py-1.5 text-[11px]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">₹</span>
                      <input
                        type="number"
                        defaultValue={item.price}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (val > 0 && val !== item.price) {
                            adminCall({ action: "save_dish", dish: { ...item, price: val } }, "Price updated");
                          }
                        }}
                        className="w-20 rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-2.5 py-1 text-xs font-bold"
                      />
                      <select
                        value={item.categoryId}
                        onChange={(e) =>
                          adminCall({ action: "save_dish", dish: { ...item, categoryId: e.target.value } }, "Category updated")
                        }
                        className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-2 py-1 text-xs"
                      >
                        {db.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nameEn}
                          </option>
                        ))}
                      </select>

                      <div className="flex flex-wrap gap-1">
                        {(["todays_special", "popular", "sunday_special", "festival_special"] as DishBadge[]).map((b) => {
                          const active = item.badges.includes(b);
                          return (
                            <button
                              key={b}
                              type="button"
                              onClick={() => {
                                const nextBadges = active
                                  ? item.badges.filter((x) => x !== b)
                                  : [...item.badges, b];
                                adminCall({ action: "save_dish", dish: { ...item, badges: nextBadges } }, "Badge updated");
                              }}
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                active ? "bg-saffron-600 text-white" : "bg-black/5 dark:bg-white/10"
                              }`}
                            >
                              {b.replace("_", " ")}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => adminCall({ action: "delete_dish", dishId: item.id }, "Dish deleted")}
                        className="ml-auto p-1.5 text-rose-500"
                        title="Delete dish"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 1B. 7-Day Weekly Menu Customizer & Customer Dish Demands */}
      {ownerTab === "weekly" && (
        <div className="space-y-5">
          {/* Customer Dish Demands / Custom Requests Section */}
          <div className="rounded-2xl border-2 border-saffron-500/35 bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold flex items-center gap-1.5 text-saffron-700 dark:text-saffron-300">
                <MessageSquarePlus className="h-4 w-4" />
                <span>
                  {lang === "hi"
                    ? `ग्राहकों की डिश मांग व कस्टम अनुरोध (${(db.dishRequests || []).length})`
                    : `Customer Dish Demands & Custom Requests (${(db.dishRequests || []).length})`}
                </span>
              </h3>
            </div>

            {(!db.dishRequests || db.dishRequests.length === 0) ? (
              <p className="text-xs text-[#6B5744] dark:text-cream-300">
                {lang === "hi" ? "अभी तक कोई ग्राहक मांग नहीं आई है।" : "No customer dish demands submitted yet."}
              </p>
            ) : (
              <div className="space-y-2.5">
                {db.dishRequests.map((reqItem) => (
                  <div
                    key={reqItem.id}
                    className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] p-3 text-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <strong className="text-sm">{reqItem.customerName}</strong>
                        {reqItem.customerMobile && <span className="ml-1.5 opacity-80">({reqItem.customerMobile})</span>}
                        <span className="ml-2 rounded-full bg-saffron-100 dark:bg-saffron-700/30 px-2 py-0.5 text-[10px] font-bold text-saffron-700 dark:text-saffron-200">
                          {reqItem.preferredDay}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          reqItem.status === "completed"
                            ? "bg-leaf-100 text-leaf-700"
                            : reqItem.status === "planned"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-purple-100 text-purple-800"
                        }`}
                      >
                        {reqItem.status}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-[#23180E] dark:text-cream-100">{reqItem.dishRequest}</p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {(["new", "planned", "completed"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            adminCall(
                              { action: "update_dish_request", requestId: reqItem.id, status: st },
                              `Request marked ${st}`
                            )
                          }
                          className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase ${
                            reqItem.status === st
                              ? "bg-leaf-600 text-white"
                              : "border border-[#EEDCC0] dark:border-[#3A2E25]"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          adminCall({ action: "delete_dish_request", requestId: reqItem.id }, "Demand deleted")
                        }
                        className="ml-auto text-rose-500 p-1"
                        title="Delete demand"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 7-Day Weekly Tiffin Menu Customizer (Rewrite Names, Notes, Add/Delete Pictures) */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold">
              {lang === "hi"
                ? "7-दिवसीय साप्ताहिक मेनू संपादित करें (डिश नाम बदलें, फोटो जोड़ें/हटाएं)"
                : "Customize 7-Day Subscription Menu (Rewrite Dish Names, Add or Delete Pictures)"}
            </h3>
            {(db.weeklyMenu || []).map((dayItem) => (
              <div
                key={dayItem.day}
                className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-saffron-600 px-3 py-1 text-xs font-extrabold text-white">
                    {dayItem.dayEn} / {dayItem.dayHi}
                  </span>
                  <label className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-leaf-600 px-3 py-1.5 text-[11px] font-bold text-white">
                    <Plus className="h-3.5 w-3.5" />
                    <span>{lang === "hi" ? "फोटो जोड़ें" : "Add Picture"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadImage(e, (url) =>
                          adminCall(
                            {
                              action: "save_weekly_day",
                              dayMenu: { ...dayItem, images: [...(dayItem.images || []), url] },
                            },
                            `${dayItem.dayEn} picture added!`
                          )
                        )
                      }
                    />
                  </label>
                </div>

                {/* Day Pictures Gallery with Delete Button */}
                {dayItem.images && dayItem.images.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {dayItem.images.map((imgSrc, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={imgSrc}
                          alt={`${dayItem.dayEn} ${idx + 1}`}
                          className="h-16 w-20 rounded-xl object-cover border border-[#EEDCC0]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            adminCall(
                              {
                                action: "save_weekly_day",
                                dayMenu: {
                                  ...dayItem,
                                  images: dayItem.images.filter((_, i) => i !== idx),
                                },
                              },
                              `${dayItem.dayEn} picture removed`
                            )
                          }
                          className="absolute -top-1.5 -right-1.5 rounded-full bg-rose-600 p-1 text-white shadow"
                          title="Delete picture"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-bold block mb-1">Dishes Name (English)</label>
                    <input
                      type="text"
                      defaultValue={dayItem.dishesEn}
                      onBlur={(e) => {
                        const v = e.target.value.trim();
                        if (v !== dayItem.dishesEn) {
                          adminCall(
                            { action: "save_weekly_day", dayMenu: { ...dayItem, dishesEn: v } },
                            `${dayItem.dayEn} dishes updated`
                          );
                        }
                      }}
                      className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">डिश का नाम (हिंदी)</label>
                    <input
                      type="text"
                      defaultValue={dayItem.dishesHi}
                      onBlur={(e) => {
                        const v = e.target.value.trim();
                        if (v !== dayItem.dishesHi) {
                          adminCall(
                            { action: "save_weekly_day", dayMenu: { ...dayItem, dishesHi: v } },
                            `${dayItem.dayEn} Hindi dishes updated`
                          );
                        }
                      }}
                      className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Note / Highlight (English)</label>
                    <input
                      type="text"
                      defaultValue={dayItem.notesEn}
                      onBlur={(e) => {
                        const v = e.target.value.trim();
                        if (v !== dayItem.notesEn) {
                          adminCall(
                            { action: "save_weekly_day", dayMenu: { ...dayItem, notesEn: v } },
                            `${dayItem.dayEn} note updated`
                          );
                        }
                      }}
                      className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">नोट (हिंदी)</label>
                    <input
                      type="text"
                      defaultValue={dayItem.notesHi}
                      onBlur={(e) => {
                        const v = e.target.value.trim();
                        if (v !== dayItem.notesHi) {
                          adminCall(
                            { action: "save_weekly_day", dayMenu: { ...dayItem, notesHi: v } },
                            `${dayItem.dayEn} Hindi note updated`
                          );
                        }
                      }}
                      className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Subscription Plan & Meal Slot Manager */}
      {ownerTab === "plans" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <h3 className="text-sm font-extrabold">
              {lang === "hi" ? "मील स्लॉट नियंत्रण (डिनर / लंच / नाश्ता)" : "Meal Slots Activation (Launch Dinner + Future Lunch/Breakfast)"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {db.settings.mealSlots.map((slot: MealSlotConfig) => (
                <div
                  key={slot.id}
                  className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold">{lang === "hi" ? slot.nameHi : slot.nameEn}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextSlots = db.settings.mealSlots.map((s) =>
                          s.id === slot.id ? { ...s, active: !s.active } : s
                        );
                        adminCall({ action: "save_settings", settings: { mealSlots: nextSlots } }, "Meal slot updated");
                      }}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        slot.active ? "bg-leaf-600 text-white" : "bg-gray-200 dark:bg-white/10"
                      }`}
                    >
                      {slot.active ? "ACTIVE" : "INACTIVE"}
                    </button>
                  </div>
                  <div className="text-[11px] text-[#6B5744] dark:text-cream-300">
                    Skip Cutoff: <strong>{slot.skipCutoffTime}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add New Membership Plan */}
          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <h3 className="text-sm font-extrabold">
              {lang === "hi" ? "नया मेंबरशिप प्लान जोड़ें" : "Add New Membership Plan"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <input
                type="text"
                value={planNameEn}
                onChange={(e) => setPlanNameEn(e.target.value)}
                placeholder="Plan Name (English, e.g. Student Special Monthly)"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={planNameHi}
                onChange={(e) => setPlanNameHi(e.target.value)}
                placeholder="प्लान का नाम (हिंदी)"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <select
                value={planTier}
                onChange={(e) => setPlanTier(e.target.value as "daily" | "weekly" | "monthly" | "yearly")}
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
              <input
                type="number"
                value={planPrice}
                onChange={(e) => setPlanPrice(e.target.value)}
                placeholder="Price ₹"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <div>
                <label className="block font-bold mb-1 text-[11px]">Included Meals</label>
                <input
                  type="number"
                  value={planMeals}
                  onChange={(e) => setPlanMeals(e.target.value)}
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1 text-[11px]">Duration Days</label>
                  <input
                    type="number"
                    value={planDuration}
                    onChange={(e) => setPlanDuration(e.target.value)}
                    className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-[11px]">Max Validity Days</label>
                  <input
                    type="number"
                    value={planMaxDays}
                    onChange={(e) => setPlanMaxDays(e.target.value)}
                    className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-bold">Slots:</span>
              {(["dinner", "lunch", "breakfast"] as const).map((slot) => {
                const checked = planSlots.includes(slot);
                return (
                  <label key={slot} className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setPlanSlots((prev) =>
                          e.target.checked ? [...prev, slot] : prev.filter((s) => s !== slot)
                        );
                      }}
                    />
                    <span className="capitalize">{slot}</span>
                  </label>
                );
              })}

              <label className="inline-flex items-center gap-1.5 font-bold cursor-pointer ml-auto">
                <input
                  type="checkbox"
                  checked={planPopular}
                  onChange={(e) => setPlanPopular(e.target.checked)}
                />
                <span>Mark Popular</span>
              </label>
            </div>

            <button
              type="button"
              onClick={async () => {
                const meals = Number(planMeals) || 30;
                const dur = Number(planDuration) || meals;
                const maxD = Number(planMaxDays) || dur;
                const ok = await adminCall(
                  {
                    action: "save_plan",
                    plan: {
                      nameEn: planNameEn,
                      nameHi: planNameHi || planNameEn,
                      tier: planTier,
                      mealSlots: planSlots.length ? planSlots : ["dinner"],
                      durationDays: dur,
                      includedMeals: meals,
                      maxValidityDays: maxD,
                      price: Number(planPrice),
                      popular: planPopular,
                      featuresEn: [
                        `${meals} Meals (usable within ${maxD} days)`,
                        "₹0 Free Home Delivery",
                        "Smart Skip Carry-Forward",
                      ],
                      featuresHi: [
                        `${meals} भोजन (${maxD} दिनों की वैधता)`,
                        "₹0 मुफ़्त होम डिलीवरी",
                        "स्मार्ट स्किप कैरी-फॉरवर्ड",
                      ],
                    },
                  },
                  lang === "hi" ? "मेंबरशिप प्लान जुड़ गया!" : "Membership plan added!"
                );
                if (ok) {
                  setPlanNameEn("");
                  setPlanNameHi("");
                  setPlanPopular(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-600 px-4 py-2.5 text-xs font-extrabold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>{lang === "hi" ? "मेंबरशिप प्लान जोड़ें" : "Add Membership Plan"}</span>
            </button>
          </div>

          <div className="space-y-3">
            {db.plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold">{lang === "hi" ? plan.nameHi : plan.nameEn}</div>
                    <div className="text-xs text-[#6B5744] dark:text-cream-300">
                      Tier: {plan.tier} • {plan.includedMeals} meals / {plan.maxValidityDays} max days
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold">₹</span>
                    <input
                      type="number"
                      defaultValue={plan.price}
                      onBlur={(e) => {
                        const p = Number(e.target.value);
                        if (p > 0 && p !== plan.price) {
                          adminCall({ action: "save_plan", plan: { ...plan, price: p } }, "Plan price updated");
                        }
                      }}
                      className="w-24 rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-2.5 py-1.5 text-sm font-bold"
                    />
                    <span className="text-xs font-bold">Max Days:</span>
                    <input
                      type="number"
                      defaultValue={plan.maxValidityDays}
                      onBlur={(e) => {
                        const d = Number(e.target.value);
                        if (d > 0 && d !== plan.maxValidityDays) {
                          adminCall({ action: "save_plan", plan: { ...plan, maxValidityDays: d } }, "Validity updated");
                        }
                      }}
                      className="w-20 rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-2.5 py-1.5 text-sm font-bold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        adminCall({ action: "save_plan", plan: { ...plan, active: !plan.active } }, "Plan visibility updated")
                      }
                      className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold ${
                        plan.active ? "bg-leaf-600 text-white" : "bg-gray-200 dark:bg-white/10"
                      }`}
                    >
                      {plan.active ? "Active" : "Paused"}
                    </button>
                    <button
                      type="button"
                      onClick={() => adminCall({ action: "delete_plan", planId: plan.id }, "Membership plan deleted")}
                      className="rounded-xl border border-rose-300 p-2 text-rose-600 hover:bg-rose-50"
                      aria-label="Delete membership plan"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* 2-Meal Skip Carry-Forward Setting */}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-[#EEDCC0] dark:border-[#3A2E25]">
                  <span>2-Meal Skip Rule (if Lunch+Dinner):</span>
                  <select
                    value={plan.twoMealSkipRule}
                    onChange={(e) =>
                      adminCall(
                        { action: "save_plan", plan: { ...plan, twoMealSkipRule: e.target.value } },
                        "Skip rule updated"
                      )
                    }
                    className="rounded-lg border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-2 py-1 text-xs font-bold"
                  >
                    <option value="one_day">Skipping both adds +1 Day</option>
                    <option value="two_credits">Each skipped meal adds +1 Credit (2 Credits)</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2B. Customer Management & Delete with Warning */}
      {ownerTab === "customers" && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-amber-500/35 bg-amber-50 dark:bg-amber-950/25 p-3 text-xs font-semibold text-amber-950 dark:text-amber-100 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              {lang === "hi"
                ? "ग्राहक हटाने से उनके सक्रिय सब्सक्रिप्शन, ऑर्डर, स्टील डिब्बा लॉग और सूचनाएं भी स्थायी रूप से हट जाएंगी।"
                : "Warning: Deleting a customer permanently removes their account, subscriptions, orders, steel dabba logs, and notifications."}
            </span>
          </div>

          {db.users.filter((u) => u.role === "customer").length === 0 ? (
            <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-6 text-center text-xs">
              {lang === "hi" ? "कोई पंजीकृत ग्राहक नहीं है।" : "No registered customers found."}
            </div>
          ) : (
            <div className="space-y-2.5">
              {db.users
                .filter((u) => u.role === "customer")
                .map((cust) => {
                  const custSubs = db.subscriptions.filter((s) => s.userId === cust.id).length;
                  const custOrders = db.orders.filter((o) => o.userId === cust.id).length;
                  return (
                    <div
                      key={cust.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3.5 text-xs"
                    >
                      <div>
                        <div className="text-sm font-extrabold">{cust.name}</div>
                        <div className="text-[#6B5744] dark:text-cream-300">
                          {cust.mobile} • {custSubs} {lang === "hi" ? "प्लान" : "plan(s)"} • {custOrders}{" "}
                          {lang === "hi" ? "ऑर्डर" : "order(s)"} • {lang === "hi" ? "स्टील डिब्बे" : "Dabbas"}:{" "}
                          <strong>{cust.dabbasInHand}</strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDeleteCustTarget(cust)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/30 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 active:scale-95 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{lang === "hi" ? "ग्राहक हटाएं" : "Delete Customer"}</span>
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* 3. Holidays, Manual Extensions & Cutoff Controls */}
      {ownerTab === "holidays" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <h3 className="text-sm font-extrabold">
              {lang === "hi"
                ? "विशेष रसोई अवकाश जोड़ें (सभी सक्रिय प्लान +1 दिन बढ़ेंगे)"
                : "Mark Special Kitchen Holiday (Auto-Extends ALL Active Plans +1 Day)"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="date"
                value={holDate}
                onChange={(e) => setHolDate(e.target.value)}
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={holReasonEn}
                onChange={(e) => setHolReasonEn(e.target.value)}
                placeholder="Reason (English)"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={async () => {
                  const ok = await adminCall(
                    { action: "add_holiday", date: holDate, reasonEn: holReasonEn, reasonHi: holReasonHi },
                    "Kitchen Holiday marked & active plans extended +1 day!"
                  );
                  if (ok) setHolDate("");
                }}
                className="rounded-xl bg-purple-600 py-2 text-xs font-bold text-white"
              >
                + Mark Holiday (+1 Day All)
              </button>
            </div>
            {db.holidays.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl bg-purple-50 dark:bg-purple-950/30 px-3 py-2 text-xs">
                <span>
                  <strong>{h.date}</strong> — {h.reasonEn} ({h.extendedCount} plans extended)
                </span>
                <button
                  type="button"
                  onClick={() => adminCall({ action: "delete_holiday", holidayId: h.id }, "Holiday removed")}
                  className="text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Individual Manual Subscription Extension */}
          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold">
              {lang === "hi" ? "ग्राहक सब्सक्रिप्शन मैनुअल विस्तार (+X दिन)" : "Manual Individual Subscription Extension"}
            </h3>
            {db.subscriptions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] p-3 text-xs"
              >
                <div>
                  <div className="font-extrabold">
                    {sub.customerName} ({sub.customerMobile})
                  </div>
                  <div className="text-[#6B5744] dark:text-cream-300">
                    {sub.planNameEn} • Ends: <strong>{sub.currentEndDate}</strong>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[1, 3, 7].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={async () => {
                        const res = await fetch("/api/subscriptions", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "extend", subscriptionId: sub.id, extraDays: days }),
                        });
                        if (res.ok) {
                          await refreshState();
                          toast(`Extended +${days} days!`, "success");
                        }
                      }}
                      className="rounded-xl bg-leaf-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      +{days}d
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Cutoffs, Cancel Window & Sunday Rules */}
          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <h3 className="text-sm font-extrabold">Cutoffs, Cancellation Window & Sunday Service</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Dinner Skip Cutoff (HH:mm)</label>
                <input
                  type="time"
                  defaultValue={db.settings.mealSlots[0]?.skipCutoffTime || "16:00"}
                  onBlur={(e) => {
                    const nextSlots = db.settings.mealSlots.map((s, idx) =>
                      idx === 0 ? { ...s, skipCutoffTime: e.target.value } : s
                    );
                    adminCall({ action: "save_settings", settings: { mealSlots: nextSlots } }, "Skip deadline updated");
                  }}
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Cancel Window (Minutes)</label>
                <input
                  type="number"
                  defaultValue={db.settings.cancelWindowMinutes}
                  onBlur={(e) =>
                    adminCall(
                      { action: "save_settings", settings: { cancelWindowMinutes: Number(e.target.value) || 5 } },
                      "Cancel window updated"
                    )
                  }
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Sunday Service Rule</label>
                <select
                  value={db.settings.sundayMode}
                  onChange={(e) =>
                    adminCall({ action: "save_settings", settings: { sundayMode: e.target.value } }, "Sunday mode saved")
                  }
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                >
                  <option value="special">Sunday Special Treat</option>
                  <option value="regular">Regular Dinner Service</option>
                  <option value="off">Sunday Off-Day</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Offers & Coupons */}
      {ownerTab === "offers" && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <h3 className="text-sm font-extrabold">Create Coupon Code</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={cpnCode}
                onChange={(e) => setCpnCode(e.target.value.toUpperCase())}
                placeholder="CODE (e.g. DIWALI50)"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm uppercase font-bold"
              />
              <select
                value={cpnType}
                onChange={(e) => setCpnType(e.target.value as "flat" | "percent")}
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              >
                <option value="flat">Flat ₹ Off</option>
                <option value="percent">% Percent Off</option>
              </select>
              <input
                type="number"
                value={cpnValue}
                onChange={(e) => setCpnValue(e.target.value)}
                placeholder="Value"
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={async () => {
                  const ok = await adminCall(
                    {
                      action: "save_coupon",
                      coupon: { code: cpnCode, discountType: cpnType, value: Number(cpnValue), minOrder: 100 },
                    },
                    "Coupon created!"
                  );
                  if (ok) setCpnCode("");
                }}
                className="rounded-xl bg-saffron-600 py-2 text-xs font-bold text-white"
              >
                + Add Coupon
              </button>
            </div>
          </div>

          {db.coupons.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3 text-xs"
            >
              <div>
                <span className="rounded bg-saffron-600 px-2 py-0.5 font-extrabold text-white mr-2">{c.code}</span>
                <strong>{c.discountType === "percent" ? `${c.value}%` : `₹${c.value}`} OFF</strong> • Used{" "}
                {c.usedCount}/{c.usageLimit}
              </div>
              <button
                type="button"
                onClick={() => adminCall({ action: "delete_coupon", couponId: c.id }, "Coupon deleted")}
                className="text-rose-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 5. Delivery & Packaging Settings */}
      {ownerTab === "delivery" && (
        <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-4 text-xs">
          <h3 className="text-sm font-extrabold">Delivery Rates, Radius & Steel Dabba Deposit</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold block mb-1">Flat One-Time Delivery Fee (₹)</label>
              <input
                type="number"
                defaultValue={db.settings.flatDeliveryFee}
                onBlur={(e) =>
                  adminCall(
                    { action: "save_settings", settings: { flatDeliveryFee: Number(e.target.value) } },
                    "Delivery fee updated"
                  )
                }
                className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Free Delivery Min Order (₹)</label>
              <input
                type="number"
                defaultValue={db.settings.freeDeliveryMinOrder}
                onBlur={(e) =>
                  adminCall(
                    { action: "save_settings", settings: { freeDeliveryMinOrder: Number(e.target.value) } },
                    "Min order updated"
                  )
                }
                className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Delivery Radius (km)</label>
              <input
                type="number"
                defaultValue={db.settings.deliveryRadiusKm}
                onBlur={(e) =>
                  adminCall(
                    { action: "save_settings", settings: { deliveryRadiusKm: Number(e.target.value) } },
                    "Radius updated"
                  )
                }
                className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#EEDCC0] dark:border-[#3A2E25]">
            <h4 className="font-extrabold">Packaging Options & Optional Deposit</h4>
            {db.settings.packagingOptions.map((pkg) => (
              <div key={pkg.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF8E7] dark:bg-[#14100C] p-2.5">
                <span className="font-bold">{pkg.nameEn}</span>
                <div className="flex items-center gap-2">
                  <span>Deposit ₹:</span>
                  <input
                    type="number"
                    defaultValue={pkg.depositAmount}
                    onBlur={(e) => {
                      const next = db.settings.packagingOptions.map((p) =>
                        p.id === pkg.id ? { ...p, depositAmount: Number(e.target.value) || 0 } : p
                      );
                      adminCall({ action: "save_settings", settings: { packagingOptions: next } }, "Deposit updated");
                    }}
                    className="w-20 rounded-lg border border-[#EEDCC0] px-2 py-1"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Revenue Reports, SMS Queue & Review Moderation */}
      {ownerTab === "reports" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4">
              <div className="text-xs text-[#6B5744] dark:text-cream-300">Total Verified Revenue</div>
              <div className="text-2xl font-extrabold text-leaf-600">₹{totalOrderRev + totalSubRev}</div>
            </div>
            <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4">
              <div className="text-xs text-[#6B5744] dark:text-cream-300">Subscriptions Revenue</div>
              <div className="text-2xl font-extrabold text-saffron-600">₹{totalSubRev}</div>
            </div>
            <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4">
              <div className="text-xs text-[#6B5744] dark:text-cream-300">One-Time & Add-On Orders</div>
              <div className="text-2xl font-extrabold">₹{totalOrderRev}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold">Review Moderation</h3>
            {db.reviews.map((rev) => (
              <div key={rev.id} className="flex items-start justify-between gap-2 rounded-xl bg-[#FFF8E7] dark:bg-[#14100C] p-3 text-xs">
                <div>
                  <div className="font-bold flex items-center gap-1">
                    {rev.customerName}
                    <span className="inline-flex text-amber-500 ml-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-current" />
                      ))}
                    </span>
                  </div>
                  <p className="mt-0.5">{rev.comment}</p>
                </div>
                <button
                  type="button"
                  onClick={() => adminCall({ action: "delete_review", reviewId: rev.id }, "Review deleted")}
                  className="text-rose-500 p-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-2">
            <h3 className="text-sm font-extrabold">SMS Notification Queue (Demo / Live Log)</h3>
            <div className="max-h-48 overflow-y-auto space-y-1.5 text-[11px]">
              {db.smsLogs.slice(0, 15).map((s) => (
                <div key={s.id} className="rounded-lg bg-[#FFF8E7] dark:bg-[#14100C] p-2">
                  <strong>{s.mobile}</strong> [{s.status}] — {s.message}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. System & API Settings */}
      {ownerTab === "system" && (
        <div className="space-y-4 text-xs">
          {/* Owner Admin Email, Username & Password */}
          <div className="rounded-2xl border-2 border-saffron-500/35 bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <h3 className="text-sm font-extrabold flex items-center gap-1.5 text-saffron-700 dark:text-saffron-300">
              <KeyRound className="h-4 w-4" />
              <span>
                {lang === "hi"
                  ? "ओनर एडमिन खाता (ईमेल, यूज़रनेम व पासवर्ड बदलें)"
                  : "Owner Admin Account (Change Email, Username & Password)"}
              </span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">{lang === "hi" ? "एडमिन यूज़रनेम" : "Admin Username"}</label>
                <input
                  type="text"
                  value={ownerUsername}
                  onChange={(e) => setOwnerUsername(e.target.value)}
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">{lang === "hi" ? "एडमिन ईमेल" : "Admin Email"}</label>
                <input
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="rakesh@krishnatiffin.in"
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">
                  {lang === "hi" ? "नया पासवर्ड (वैकल्पिक)" : "New Password (leave blank to keep current)"}
                </label>
                <input
                  type="password"
                  value={ownerNewPass}
                  onChange={(e) => setOwnerNewPass(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">
                  {lang === "hi" ? "नए पासवर्ड की पुष्टि करें" : "Confirm New Password"}
                </label>
                <input
                  type="password"
                  value={ownerConfirmPass}
                  onChange={(e) => setOwnerConfirmPass(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                if (ownerNewPass && ownerNewPass !== ownerConfirmPass) {
                  toast(lang === "hi" ? "दोनों पासवर्ड मेल नहीं खाते" : "Passwords do not match", "error");
                  return;
                }
                const ok = await adminCall(
                  {
                    action: "update_owner_credentials",
                    userId: staffUser?.id,
                    username: ownerUsername,
                    email: ownerEmail,
                    newPassword: ownerNewPass,
                  },
                  lang === "hi" ? "एडमिन ईमेल और पासवर्ड अपडेट हो गए!" : "Admin email & password updated!"
                );
                if (ok && staffUser) {
                  setStaffUser({ ...staffUser, username: ownerUsername, email: ownerEmail });
                  setOwnerNewPass("");
                  setOwnerConfirmPass("");
                }
              }}
              className="rounded-xl bg-saffron-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm"
            >
              {lang === "hi" ? "ईमेल और पासवर्ड सहेजें" : "Save Admin Email & Password"}
            </button>
          </div>

          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <h3 className="text-sm font-extrabold flex items-center gap-1.5">
              <Save className="h-4 w-4 text-saffron-600" />
              <span>UPI, Support, Theme & Live API Keys</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Owner UPI ID</label>
                <input
                  type="text"
                  defaultValue={db.settings.upiId}
                  onBlur={(e) => adminCall({ action: "save_settings", settings: { upiId: e.target.value } }, "UPI ID saved")}
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Support Phone / WhatsApp</label>
                <input
                  type="text"
                  defaultValue={db.settings.supportPhone}
                  onBlur={(e) =>
                    adminCall(
                      {
                        action: "save_settings",
                        settings: {
                          supportPhone: e.target.value,
                          supportWhatsapp: e.target.value.replace(/\D/g, "").slice(-10),
                        },
                      },
                      "Support contact updated"
                    )
                  }
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Google Maps API Key (Optional)</label>
                <input
                  type="text"
                  defaultValue={db.settings.googleMapsApiKey}
                  placeholder="Paste key or leave blank for demo map"
                  onBlur={(e) =>
                    adminCall({ action: "save_settings", settings: { googleMapsApiKey: e.target.value } }, "Maps key saved")
                  }
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">SMS OTP API Key (Optional)</label>
                <input
                  type="text"
                  defaultValue={db.settings.smsApiKey}
                  placeholder="Paste key or leave blank for Demo OTP 123456"
                  onBlur={(e) =>
                    adminCall({ action: "save_settings", settings: { smsApiKey: e.target.value } }, "SMS key saved")
                  }
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <label className="flex items-center gap-2 font-bold">
                <span>Default Visitor Theme:</span>
                <select
                  value={db.settings.defaultTheme}
                  onChange={(e) =>
                    adminCall({ action: "save_settings", settings: { defaultTheme: e.target.value } }, "Default theme updated")
                  }
                  className="rounded-lg border border-[#EEDCC0] px-2 py-1"
                >
                  <option value="light">Light Mode</option>
                  <option value="dark">Dark Mode</option>
                </select>
              </label>

              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={db.settings.darkModeEnabled}
                  onChange={(e) =>
                    adminCall(
                      { action: "save_settings", settings: { darkModeEnabled: e.target.checked } },
                      "Dark mode availability updated"
                    )
                  }
                />
                <span>Allow Dark Mode Toggle</span>
              </label>

              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={db.settings.supportVisible}
                  onChange={(e) =>
                    adminCall(
                      { action: "save_settings", settings: { supportVisible: e.target.checked } },
                      "Support visibility updated"
                    )
                  }
                />
                <span>Show Support Buttons</span>
              </label>

              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={db.settings.contactBeforeOrderingEnabled !== false}
                  onChange={(e) =>
                    adminCall(
                      { action: "save_settings", settings: { contactBeforeOrderingEnabled: e.target.checked } },
                      "Contact-before-ordering setting updated"
                    )
                  }
                />
                <span>Optional Contact Before Ordering</span>
              </label>

              <label className="cursor-pointer rounded-xl border border-[#EEDCC0] px-3 py-2 font-bold">
                Upload Custom UPI QR Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleUploadImage(e, (url) =>
                      adminCall({ action: "save_settings", settings: { upiQrImage: url } }, "Custom UPI QR uploaded")
                    )
                  }
                />
              </label>
            </div>
          </div>

          {/* Sub-Admin Accounts */}
          <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <h3 className="text-sm font-extrabold">Sub-Admin Staff Accounts</h3>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <input
                type="text"
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder="Staff Name"
                className="rounded-xl border border-[#EEDCC0] px-3 py-2"
              />
              <input
                type="text"
                value={subUser}
                onChange={(e) => setSubUser(e.target.value)}
                placeholder="Username"
                className="rounded-xl border border-[#EEDCC0] px-3 py-2"
              />
              <input
                type="email"
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="Email (optional)"
                className="rounded-xl border border-[#EEDCC0] px-3 py-2"
              />
              <input
                type="text"
                value={subPass}
                onChange={(e) => setSubPass(e.target.value)}
                placeholder="Password"
                className="rounded-xl border border-[#EEDCC0] px-3 py-2"
              />
              <button
                type="button"
                onClick={async () => {
                  const ok = await adminCall(
                    { action: "save_subadmin", name: subName, username: subUser, email: subEmail, password: subPass },
                    "Sub-Admin added!"
                  );
                  if (ok) {
                    setSubName("");
                    setSubUser("");
                    setSubEmail("");
                    setSubPass("");
                  }
                }}
                className="rounded-xl bg-leaf-600 py-2 font-bold text-white"
              >
                + Create Sub-Admin
              </button>
            </div>

            {db.users
              .filter((u) => u.role === "subadmin")
              .map((sa) => (
                <div key={sa.id} className="flex items-center justify-between rounded-xl bg-[#FFF8E7] dark:bg-[#14100C] p-2.5">
                  <span>
                    <strong>{sa.name}</strong> (user: {sa.username}
                    {sa.email ? ` • ${sa.email}` : ""})
                  </span>
                  <button
                    type="button"
                    onClick={() => adminCall({ action: "delete_subadmin", userId: sa.id }, "Sub-Admin deleted")}
                    className="text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Delete Customer Warning Confirmation Modal */}
      {deleteCustTarget && (
        <div
          onClick={() => setDeleteCustTarget(null)}
          className="fixed inset-0 z-[105] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#FFFDF8] dark:bg-[#1E1813] border-2 border-rose-500/50 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-6 w-6 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600">
                  {lang === "hi" ? "स्थायी विलोपन चेतावनी" : "Permanent Delete Warning"}
                </div>
                <h3 className="text-base font-extrabold mt-0.5">
                  {lang === "hi"
                    ? `क्या आप ग्राहक "${deleteCustTarget.name}" को हटाना चाहते हैं?`
                    : `Delete customer "${deleteCustTarget.name}"?`}
                </h3>
              </div>
            </div>

            <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 p-3 text-xs text-rose-900 dark:text-rose-100 space-y-1">
              <p className="font-bold">
                {deleteCustTarget.name} ({deleteCustTarget.mobile})
              </p>
              <p>
                {lang === "hi"
                  ? "चेतावनी: इस ग्राहक के सभी सब्सक्रिप्शन, ऑर्डर, स्टील डिब्बा रिकॉर्ड और समीक्षाएं हमेशा के लिए हट जाएंगी। इसे वापस नहीं लाया जा सकता!"
                  : "Warning: All subscriptions, orders, steel dabba records, notifications, and reviews for this customer will be permanently deleted. This action cannot be undone!"}
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteCustTarget(null)}
                className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] px-4 py-2 text-xs font-bold"
              >
                {lang === "hi" ? "रद्द करें" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = deleteCustTarget;
                  setDeleteCustTarget(null);
                  await adminCall(
                    { action: "delete_customer", userId: target.id },
                    lang === "hi" ? `ग्राहक ${target.name} हटाया गया` : `Customer ${target.name} deleted`
                  );
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-extrabold text-white"
              >
                {lang === "hi" ? "हाँ, स्थायी रूप से हटाएं" : "Yes, Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
