"use client";

import React, { useState } from "react";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  MapPin,
  PhoneCall,
  MessageCircle,
  ShieldAlert,
  HeartHandshake,
  Package,
  LogOut,
  UserCheck,
  Sparkles,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { useApp } from "./AppContext";
import { GpsLocationPicker } from "./GpsLocationPicker";

export function CustomerCartTab({
  onBrowseMenu,
  onProceedCheckout,
}: {
  onBrowseMenu: () => void;
  onProceedCheckout: (opts: {
    fulfilment: "delivery" | "pickup";
    packagingId: string;
    couponCode: string;
    linkedSubscriptionId: string | null;
  }) => void;
}) {
  const { db, lang, cart, addToCart, updateCartQty, currentUser } = useApp();
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const [packagingId, setPackagingId] = useState("steel-dabba");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [linkSub, setLinkSub] = useState(true);

  if (!db) return null;

  const activeSub = currentUser
    ? db.subscriptions.find((s) => s.userId === currentUser.id && s.status === "active")
    : undefined;

  const recommendedAddons = db.menuItems
    .filter((m) => m.available && m.isAddon && !cart.some((c) => c.menuItemId === m.id))
    .slice(0, 4);

  const subtotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const validCpn = appliedCoupon
    ? db.coupons.find(
        (c) =>
          c.active &&
          c.code.toUpperCase() === appliedCoupon.trim().toUpperCase() &&
          subtotal >= c.minOrder
      )
    : undefined;
  const discount = validCpn
    ? validCpn.discountType === "percent"
      ? Math.round((subtotal * validCpn.value) / 100)
      : Math.min(validCpn.value, subtotal)
    : 0;
  const net = Math.max(0, subtotal - discount);
  const deliveryFee =
    fulfilment === "pickup" ||
    (activeSub && linkSub) ||
    net >= db.settings.freeDeliveryMinOrder
      ? 0
      : db.settings.flatDeliveryFee;
  const pkg = db.settings.packagingOptions.find((p) => p.id === packagingId);
  const deposit = pkg ? pkg.depositAmount : 0;
  const total = net + deliveryFee + deposit;

  if (cart.length === 0) {
    return (
      <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-8 text-center space-y-4">
        <ShoppingCart className="mx-auto h-12 w-12 text-saffron-500/60" />
        <h2 className="font-display text-xl font-extrabold">{t(lang, "cartTitle")}</h2>
        <p className="text-xs text-[#6B5744] dark:text-cream-300">{t(lang, "emptyCart")}</p>
        <button
          type="button"
          onClick={onBrowseMenu}
          className="rounded-2xl bg-saffron-600 px-6 py-3 text-xs font-extrabold text-white shadow-warm"
        >
          {t(lang, "browseMenu")}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <h1 className="font-display text-2xl font-extrabold">{t(lang, "cartTitle")}</h1>

      {!currentUser && (
        <div className="rounded-2xl border border-saffron-500/30 bg-saffron-50 dark:bg-saffron-700/20 px-3.5 py-2.5 text-xs font-semibold text-saffron-700 dark:text-saffron-200">
          <Sparkles className="inline h-3.5 w-3.5 mr-1.5" />
          {t(lang, "loginRequiredNote")}
        </div>
      )}

      {/* Cart Items */}
      <div className="space-y-2.5">
        {cart.map((item) => (
          <div
            key={item.menuItemId}
            className="flex items-center gap-3 rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3 shadow-card"
          >
            <img src={item.image} alt={item.nameEn} className="h-16 w-16 rounded-xl object-cover shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-extrabold truncate">{lang === "hi" ? item.nameHi : item.nameEn}</div>
              <div className="text-xs font-bold text-saffron-600">₹{item.price}</div>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] px-1.5 py-1">
              <button type="button" onClick={() => updateCartQty(item.menuItemId, -1)} className="p-1">
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[18px] text-center text-xs font-extrabold">{item.quantity}</span>
              <button type="button" onClick={() => updateCartQty(item.menuItemId, 1)} className="p-1">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Smart Add-On Suggestions */}
      {recommendedAddons.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B5744] dark:text-cream-300">
            {lang === "hi" ? "अपने टिफिन के साथ यह भी जोड़ें" : "Smart Add-On Suggestions"}
          </h3>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {recommendedAddons.map((addon) => (
              <div
                key={addon.id}
                className="min-w-[165px] shrink-0 rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-2.5 flex flex-col justify-between"
              >
                <div className="flex items-center gap-2">
                  <img src={addon.image} alt={addon.nameEn} className="h-10 w-10 rounded-lg object-cover" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{lang === "hi" ? addon.nameHi : addon.nameEn}</div>
                    <div className="text-xs font-extrabold text-saffron-600">₹{addon.price}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(addon, 1)}
                  className="mt-2 w-full rounded-xl bg-leaf-600 py-1.5 text-[11px] font-bold text-white"
                >
                  + {t(lang, "addToCart")}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Link with Active Subscription */}
      {activeSub && (
        <label className="flex items-center justify-between rounded-2xl border border-leaf-600/30 bg-leaf-50 dark:bg-leaf-700/20 p-3 text-xs cursor-pointer">
          <div>
            <div className="font-extrabold text-leaf-700 dark:text-leaf-400">
              {lang === "hi" ? "मेरे सक्रिय डिनर टिफिन के साथ भेजें (₹0 डिलीवरी)" : "Send alongside my Active Dinner Tiffin (₹0 Delivery)"}
            </div>
            <div className="text-[11px] opacity-80">{lang === "hi" ? activeSub.planNameHi : activeSub.planNameEn}</div>
          </div>
          <input
            type="checkbox"
            checked={linkSub}
            onChange={(e) => setLinkSub(e.target.checked)}
            className="h-5 w-5 accent-leaf-600"
          />
        </label>
      )}

      {/* Fulfilment & Coupon */}
      <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setFulfilment("delivery")}
            className={`rounded-xl border py-2.5 text-xs font-bold ${
              fulfilment === "delivery" ? "border-saffron-600 bg-saffron-50 text-saffron-700" : "border-[#EEDCC0]"
            }`}
          >
            {t(lang, "homeDelivery")}
          </button>
          <button
            type="button"
            onClick={() => setFulfilment("pickup")}
            className={`rounded-xl border py-2.5 text-xs font-bold ${
              fulfilment === "pickup" ? "border-saffron-600 bg-saffron-50 text-saffron-700" : "border-[#EEDCC0]"
            }`}
          >
            {lang === "hi" ? "सेल्फ-पिकअप" : "Self-Pickup"}
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
            placeholder={t(lang, "couponPlaceholder")}
            className="flex-1 rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-sm font-bold uppercase"
          />
          <button
            type="button"
            onClick={() => setAppliedCoupon(couponInput)}
            className="rounded-xl bg-saffron-600 px-4 py-2 text-xs font-bold text-white"
          >
            {t(lang, "applyCoupon")}
          </button>
        </div>

        <div className="space-y-1 text-xs pt-1 border-t border-[#EEDCC0] dark:border-[#3A2E25]">
          <div className="flex justify-between">
            <span>{lang === "hi" ? "आइटम कुल" : "Subtotal"}</span>
            <span>₹{subtotal}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-leaf-600 font-bold">
              <span>Discount ({validCpn?.code})</span>
              <span>-₹{discount}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>{lang === "hi" ? "डिलीवरी शुल्क" : "Delivery Fee"}</span>
            <span className={deliveryFee === 0 ? "text-leaf-600 font-bold" : ""}>
              {deliveryFee === 0 ? "₹0 (Free)" : `₹${deliveryFee}`}
            </span>
          </div>
          <div className="flex justify-between text-base font-extrabold pt-1">
            <span>{lang === "hi" ? "कुल देय" : "Total"}</span>
            <span className="text-saffron-600">₹{total}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onProceedCheckout({
              fulfilment,
              packagingId,
              couponCode: validCpn?.code || "",
              linkedSubscriptionId: activeSub && linkSub ? activeSub.id : null,
            })
          }
          className="w-full rounded-2xl bg-gradient-to-r from-saffron-600 to-saffron-500 py-3.5 text-sm font-extrabold text-white shadow-warm active:scale-[0.98] transition"
        >
          {t(lang, "proceedCheckout")} • ₹{total}
        </button>
      </div>
    </div>
  );
}

export function CustomerProfileTab({
  onOpenLogin,
  onOpenSubscriptions,
  onOpenAdmin,
}: {
  onOpenLogin: () => void;
  onOpenSubscriptions: () => void;
  onOpenAdmin: () => void;
}) {
  const { db, lang, currentUser, setCurrentUser, refreshState, toast } = useApp();
  const [addingAddr, setAddingAddr] = useState(false);
  const [label, setLabel] = useState("Home");
  const [fullAddress, setFullAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [coords, setCoords] = useState({ lat: 23.2615, lng: 77.4148 });

  if (!db) return null;

  const handleSaveAddr = async () => {
    if (!currentUser || !fullAddress.trim()) return;
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_address",
        userId: currentUser.id,
        address: { label, fullAddress, landmark, lat: coords.lat, lng: coords.lng, isDefault: true },
      }),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      setCurrentUser(data.user);
      setAddingAddr(false);
      setFullAddress("");
      setLandmark("");
      await refreshState();
      toast(lang === "hi" ? "पता सहेजा गया!" : "Address saved!", "success");
    }
  };

  const handleDeleteAddr = async (addressId: string) => {
    if (!currentUser) return;
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_address", userId: currentUser.id, addressId }),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      setCurrentUser(data.user);
      await refreshState();
    }
  };

  return (
    <div className="space-y-4 pb-8">
      <h1 className="font-display text-2xl font-extrabold">{t(lang, "navProfile")}</h1>

      {!currentUser ? (
        <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-6 text-center space-y-3">
          <UserCheck className="mx-auto h-10 w-10 text-saffron-600" />
          <h2 className="text-lg font-extrabold">{t(lang, "loginTitle")}</h2>
          <p className="text-xs text-[#6B5744] dark:text-cream-300">{t(lang, "loginSub")}</p>
          <button
            type="button"
            onClick={onOpenLogin}
            className="rounded-2xl bg-saffron-600 px-6 py-3 text-xs font-extrabold text-white shadow-warm"
          >
            {t(lang, "loginTitle")}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 flex items-center justify-between">
            <div>
              <div className="text-lg font-extrabold">{currentUser.name}</div>
              <div className="text-xs font-semibold text-leaf-600">{currentUser.mobile} • OTP Verified</div>
              <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-saffron-50 dark:bg-saffron-700/20 px-2.5 py-0.5 text-xs font-bold text-saffron-700 dark:text-saffron-200">
                <Package className="h-3.5 w-3.5" />
                {t(lang, "dabbasInHand")}: {currentUser.dabbasInHand}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCurrentUser(null)}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-300 px-3 py-2 text-xs font-bold text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t(lang, "logout")}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenSubscriptions}
            className="w-full rounded-2xl bg-leaf-600 py-3 text-xs font-extrabold text-white shadow-sm"
          >
            {t(lang, "drawerSubscriptions")} →
          </button>

          {/* Saved Addresses */}
          <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-saffron-600" />
                <span>{lang === "hi" ? "सहेजे गए डिलीवरी पते" : "Saved Delivery Addresses"}</span>
              </h3>
              <button
                type="button"
                onClick={() => setAddingAddr(!addingAddr)}
                className="text-xs font-bold text-saffron-600 underline"
              >
                {addingAddr ? (lang === "hi" ? "बंद करें" : "Cancel") : t(lang, "addNewAddress")}
              </button>
            </div>

            {addingAddr && (
              <div className="space-y-2.5 border-b border-[#EEDCC0] dark:border-[#3A2E25] pb-3">
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Label (Home / PG / Office)"
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-base"
                />
                <input
                  type="text"
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  placeholder={lang === "hi" ? "पूरा पता लिखें" : "Full Address"}
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-base"
                />
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder={lang === "hi" ? "पास का लैंडमार्क" : "Landmark"}
                  className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3 py-2 text-base"
                />
                <GpsLocationPicker
                  lat={coords.lat}
                  lng={coords.lng}
                  storeCoords={db.settings.storeCoords}
                  deliveryRadiusKm={db.settings.deliveryRadiusKm}
                  googleMapsApiKey={db.settings.googleMapsApiKey}
                  lang={lang}
                  onChange={setCoords}
                />
                <button
                  type="button"
                  onClick={handleSaveAddr}
                  className="w-full rounded-xl bg-leaf-600 py-2.5 text-xs font-bold text-white"
                >
                  {t(lang, "saveAddress")}
                </button>
              </div>
            )}

            <div className="space-y-2">
              {currentUser.addresses.map((a) => (
                <div
                  key={a.id}
                  className="flex items-start justify-between gap-2 rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] p-3 text-xs"
                >
                  <div>
                    <div className="font-bold">
                      {a.label} {a.isDefault && <span className="text-leaf-600">(Default)</span>}
                    </div>
                    <div className="text-[#6B5744] dark:text-cream-300">{a.fullAddress}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddr(a.id)}
                    className="p-1.5 text-rose-500"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white/70 dark:bg-[#1F1914] p-4 flex items-center justify-between">
        <span className="text-xs font-bold">{t(lang, "drawerAdmin")}</span>
        <button
          type="button"
          onClick={onOpenAdmin}
          className="rounded-xl bg-[#2B1707] dark:bg-saffron-600 px-3.5 py-2 text-xs font-bold text-white"
        >
          {lang === "hi" ? "एडमिन खोलें" : "Open Staff Portal"}
        </button>
      </div>
    </div>
  );
}

export function CustomerInfoPages({ page }: { page: "about" | "help" | "policy" }) {
  const { db, lang } = useApp();
  if (!db) return null;

  if (page === "about") {
    return (
      <div className="space-y-4 pb-8">
        <h1 className="font-display text-2xl font-extrabold">{t(lang, "aboutTitle")}</h1>
        <div className="overflow-hidden rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] shadow-card">
          <img src="/images/thali-regular.jpg" alt="Krishna Tiffin Thali" className="h-52 w-full object-cover" />
          <div className="p-5 space-y-3 text-sm leading-relaxed">
            <h2 className="text-lg font-extrabold text-saffron-600">
              {lang === "hi" ? db.settings.businessNameHi : db.settings.businessNameEn}
            </h2>
            <p>
              {lang === "hi"
                ? `संचालक ${db.settings.ownerNameHi} द्वारा संचालित कृष्णा टिफिन सेंटर (${db.settings.addressHi}) छात्रों, ऑफिस कर्मचारियों और परिवारों को 100% शुद्ध शाकाहारी, स्वच्छ और घर जैसा स्वादिष्ट भोजन उपलब्ध कराता है।`
                : `Led by ${db.settings.ownerName}, ${db.settings.businessNameEn} (${db.settings.addressEn}) serves 100% pure vegetarian, hygienic, freshly cooked homemade dinner tiffins for students, working professionals, and families.`}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs">
              <div className="rounded-2xl bg-[#FFF8E7] dark:bg-[#14100C] p-3">
                <div className="font-bold text-saffron-600">{lang === "hi" ? "पता" : "Kitchen Address"}</div>
                <div>{lang === "hi" ? db.settings.addressHi : db.settings.addressEn}</div>
              </div>
              <div className="rounded-2xl bg-[#FFF8E7] dark:bg-[#14100C] p-3">
                <div className="font-bold text-leaf-600">{lang === "hi" ? "डिनर समय" : "Dinner Service Timings"}</div>
                <div>
                  Delivery: {db.settings.mealSlots[0]?.deliveryWindow} • Pickup: {db.settings.mealSlots[0]?.pickupWindow}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (page === "help") {
    return (
      <div className="space-y-4 pb-8">
        <h1 className="font-display text-2xl font-extrabold">{t(lang, "helpTitle")}</h1>
        <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-5 space-y-4 shadow-card">
          <div className="flex items-start gap-3">
            <HeartHandshake className="h-7 w-7 text-saffron-600 shrink-0" />
            <div>
              <h2 className="text-base font-extrabold">{t(lang, "ownerLabel")}</h2>
              <p className="text-xs text-[#6B5744] dark:text-cream-300 mt-0.5">{t(lang, "helpSub")}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/35 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs font-semibold text-amber-900 dark:text-amber-100">
            {t(lang, "websiteOrderOnlyNote")}
          </div>

          {db.settings.supportVisible && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={`tel:${db.settings.supportPhone}`}
                className="flex items-center justify-center gap-2 rounded-2xl bg-saffron-600 py-3.5 text-sm font-extrabold text-white shadow-warm"
              >
                <PhoneCall className="h-4 w-4" />
                <span>{t(lang, "callOwner")}</span>
              </a>
              <a
                href={`https://wa.me/${db.settings.supportWhatsapp}?text=${encodeURIComponent(
                  "Hello Rakesh ji, I need help regarding my Krishna Tiffin Centre order/subscription."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl bg-leaf-600 py-3.5 text-sm font-extrabold text-white shadow-sm"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t(lang, "whatsappOwner")}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <h1 className="font-display text-2xl font-extrabold">{t(lang, "policyTitle")}</h1>
      <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-5 space-y-4 text-xs sm:text-sm leading-relaxed shadow-card">
        <div className="flex items-start gap-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 p-3.5 text-rose-900 dark:text-rose-100">
          <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <p className="font-semibold">{t(lang, "noRefundWarning")}</p>
        </div>

        <div className="space-y-2">
          <h3 className="font-extrabold text-base">
            {lang === "hi" ? "1. 5-मिनट ऑर्डर कैंसलेशन नियम" : "1. 5-Minute Order Cancellation Window"}
          </h3>
          <p>
            {lang === "hi"
              ? `ग्राहक ऑर्डर करने के ${db.settings.cancelWindowMinutes} मिनट के भीतर वेबसाइट से ऑर्डर रद्द कर सकते हैं। समय समाप्त होने के बाद कैंसल बटन हट जाता है। कोई भी रिफंड ऑनलाइन नहीं होगा—इसके लिए सीधे राकेश कुशवाहा (${db.settings.supportPhone}) से संपर्क करें।`
              : `Customers can cancel one-time orders within ${db.settings.cancelWindowMinutes} minutes from the Orders screen. After the timer ends, cancellation locks automatically. No automated online refunds are issued; call or WhatsApp Rakesh Kushwaha (${db.settings.supportPhone}) for assistance.`}
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="font-extrabold text-base">
            {lang === "hi" ? "2. स्मार्ट स्किप और वैधता नियम" : "2. Subscription Validity & Meal-Skip Carry-Forward"}
          </h3>
          <p>
            {lang === "hi"
              ? "साप्ताहिक (7 टिफिन → 10 दिन), मासिक (30 टिफिन → 40 दिन) और वार्षिक (365 टिफिन → 15 महीने) वैधता सीमा है। कटऑफ से पहले टिफिन स्किप करने पर अंतिम तिथि +1 दिन बढ़ती है। अधिकतम वैधता समाप्त होने के बाद बचे टिफिन समाप्त हो जाते हैं।"
              : "Weekly (7 meals within 10 days), Monthly (30 meals within 40 days), and Yearly (365 meals within 15 months) caps apply. Skipping before daily cutoff preserves the meal and extends your end date by +1 day up to the max cap."}
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="font-extrabold text-base">
            {lang === "hi" ? "3. डिलीवरी शुल्क और स्टील डिब्बा नियम" : "3. Delivery Fee & Returnable Steel Dabba"}
          </h3>
          <p>
            {lang === "hi"
              ? `सभी सब्सक्रिप्शन पर डिलीवरी ₹0 (मुफ़्त) है। सिंगल ऑर्डर पर ₹${db.settings.flatDeliveryFee} डिलीवरी शुल्क (या ₹${db.settings.freeDeliveryMinOrder}+ पर मुफ़्त) लागू है। नियमित ग्राहकों को भरोसे पर स्टील डिब्बा दिया जाता है।`
              : `Weekly, Monthly & Yearly subscriptions include ₹0 Free Delivery within ${db.settings.deliveryRadiusKm} km of Behind District Hospital. One-time orders carry a flat ₹${db.settings.flatDeliveryFee} delivery fee (free above ₹${db.settings.freeDeliveryMinOrder}). Returnable steel dabbas are issued on trust.`}
          </p>
        </div>
      </div>
    </div>
  );
}
