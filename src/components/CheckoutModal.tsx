"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Phone,
  ShieldCheck,
  MapPin,
  Copy,
  Check,
  Upload,
  AlertTriangle,
  Smartphone,
  Sparkles,
  Package,
  Truck,
  Store,
} from "lucide-react";
import { Address, SubscriptionPlan } from "@/lib/types";
import { t } from "@/lib/i18n";
import { formatDateNice, todayIST } from "@/lib/dateUtils";
import { useApp } from "./AppContext";
import { GpsLocationPicker } from "./GpsLocationPicker";
import { OptionalContactBanner } from "./OptionalContactBanner";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  mode: "order" | "subscription";
  authOnly?: boolean;
  plan?: SubscriptionPlan | null;
  initialFulfilment?: "delivery" | "pickup";
  initialPackagingId?: string;
  initialCouponCode?: string;
  linkedSubscriptionId?: string | null;
  onSuccess: (createdType: "order" | "subscription") => void;
}

export function CheckoutModal({
  open,
  onClose,
  mode,
  authOnly = false,
  plan,
  initialFulfilment = "delivery",
  initialPackagingId = "steel-dabba",
  initialCouponCode = "",
  linkedSubscriptionId = null,
  onSuccess,
}: CheckoutModalProps) {
  const { db, lang, currentUser, setCurrentUser, cart, clearCart, refreshState, toast } = useApp();

  // Auth states
  const [mobile, setMobile] = useState("");
  const [name, setName] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  // Address & fulfilment states
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">(initialFulfilment);
  const [packagingId, setPackagingId] = useState(initialPackagingId);
  const [scheduledDate, setScheduledDate] = useState(todayIST());
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [showNewAddr, setShowNewAddr] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrLine, setAddrLine] = useState("");
  const [addrLandmark, setAddrLandmark] = useState("");
  const [addrCoords, setAddrCoords] = useState({ lat: 23.2615, lng: 77.4148 });

  // Coupon & Payment states
  const [couponInput, setCouponInput] = useState(initialCouponCode);
  const [appliedCoupon, setAppliedCoupon] = useState(initialCouponCode);
  const [utr, setUtr] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setFulfilment(initialFulfilment);
      setPackagingId(initialPackagingId);
      setCouponInput(initialCouponCode);
      setAppliedCoupon(initialCouponCode);
      setUtr("");
      setScreenshotUrl("");
      setOtpSent(false);
      setOtp("");
      setScheduledDate(todayIST());
    }
  }, [open, initialFulfilment, initialPackagingId, initialCouponCode]);

  useEffect(() => {
    if (currentUser?.addresses?.length) {
      const def = currentUser.addresses.find((a) => a.isDefault) || currentUser.addresses[0];
      setSelectedAddressId(def.id);
      setShowNewAddr(false);
    } else if (currentUser) {
      setShowNewAddr(true);
    }
  }, [currentUser]);

  // Compute totals safely before early return so hooks order never changes
  const rawSubtotal =
    mode === "subscription" && plan
      ? plan.price
      : cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const validCoupon =
    db && appliedCoupon
      ? db.coupons.find(
          (c) =>
            c.active &&
            c.code.toUpperCase() === appliedCoupon.trim().toUpperCase() &&
            c.usedCount < c.usageLimit &&
            rawSubtotal >= c.minOrder
        )
      : undefined;

  const discount = validCoupon
    ? validCoupon.discountType === "percent"
      ? Math.round((rawSubtotal * validCoupon.value) / 100)
      : Math.min(validCoupon.value, rawSubtotal)
    : 0;

  const netAmount = Math.max(0, rawSubtotal - discount);

  const isFreeSubDelivery = mode === "subscription" || Boolean(linkedSubscriptionId);
  const deliveryFee =
    !db || fulfilment === "pickup" || isFreeSubDelivery || netAmount >= db.settings.freeDeliveryMinOrder
      ? 0
      : db.settings.flatDeliveryFee;

  const selectedPkg = db?.settings.packagingOptions.find((p) => p.id === packagingId);
  const dabbaDeposit = selectedPkg ? selectedPkg.depositAmount : 0;
  const totalPayable = netAmount + deliveryFee + dabbaDeposit;

  const upiId = db?.settings.upiId || "";
  const upiPayeeName = db?.settings.upiPayeeName || "Krishna Tiffin Centre";
  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
    upiPayeeName
  )}&am=${totalPayable}&cu=INR&tn=${encodeURIComponent(
    mode === "subscription" ? `KTC Plan ${plan?.nameEn || ""}` : "Krishna Tiffin Order"
  )}`;

  // Generate QR dynamically when total changes (always runs unconditionally before early return)
  useEffect(() => {
    if (!open || !upiId) return;
    QRCode.toDataURL(upiDeepLink, { width: 240, margin: 1 })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [open, upiDeepLink, upiId]);

  if (!open || !db) return null;

  const handleSendOtp = async () => {
    setAuthBusy(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send_otp", mobile }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Invalid mobile number", "error");
        return;
      }
      setOtpSent(true);
      toast(
        data.demoMode
          ? lang === "hi"
            ? "डेमो OTP 123456 भेजा गया"
            : "Demo OTP 123456 sent!"
          : lang === "hi"
          ? "OTP भेजा गया"
          : "OTP sent!",
        "success"
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    setAuthBusy(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify_otp", mobile, otp, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Verification failed", "error");
        return;
      }
      setCurrentUser(data.user);
      await refreshState();
      toast(lang === "hi" ? "मोबाइल सत्यापित हो गया!" : "Mobile verified!", "success");
      if (authOnly) {
        onClose();
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveAddress = async () => {
    if (!currentUser || !addrLine.trim()) {
      toast(lang === "hi" ? "कृपया पूरा पता लिखें" : "Please enter full delivery address", "error");
      return;
    }
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_address",
        userId: currentUser.id,
        address: {
          label: addrLabel || "Home",
          fullAddress: addrLine.trim(),
          landmark: addrLandmark.trim(),
          lat: addrCoords.lat,
          lng: addrCoords.lng,
          isDefault: true,
        },
      }),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      setCurrentUser(data.user);
      setSelectedAddressId(data.user.addresses[0]?.id || "");
      setShowNewAddr(false);
      setAddrLine("");
      setAddrLandmark("");
      await refreshState();
      toast(lang === "hi" ? "पता सहेजा गया!" : "Address saved!", "success");
    }
  };

  const compressImage = (file: File): Promise<Blob> => {
    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const maxDim = 1080;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => resolve(blob || file), "image/jpeg", 0.8);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });
  };

  const handleUploadScreenshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const compressed = await compressImage(file);
      const fd = new FormData();
      fd.append("file", compressed, "payment-proof.jpg");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setScreenshotUrl(data.url);
        toast(lang === "hi" ? "स्क्रीनशॉट अपलोड हो गया" : "Screenshot uploaded!", "success");
      } else {
        toast("Upload failed", "error");
      }
    } finally {
      setUploadingImg(false);
    }
  };

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(db.settings.upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitFinal = async () => {
    if (!currentUser) return;
    let activeAddress: Address | null = null;
    if (fulfilment === "delivery") {
      activeAddress = currentUser.addresses.find((a) => a.id === selectedAddressId) || currentUser.addresses[0] || null;
      if (!activeAddress) {
        toast(lang === "hi" ? "कृपया डिलीवरी पता जोड़ें या चुनें" : "Please save/select a delivery address", "error");
        return;
      }
    }

    if (!/^\d{12}$/.test(utr.trim())) {
      toast(
        lang === "hi" ? "कृपया सही 12-अंकों का UPI UTR नंबर दर्ज करें" : "Please enter a valid 12-digit UPI UTR number",
        "error"
      );
      return;
    }
    if (!screenshotUrl) {
      toast(
        lang === "hi" ? "कृपया भुगतान का स्क्रीनशॉट अपलोड करें" : "Please upload your UPI payment screenshot",
        "error"
      );
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === "subscription" ? "/api/subscriptions" : "/api/orders";
      const payload =
        mode === "subscription"
          ? {
              userId: currentUser.id,
              customerName: currentUser.name,
              customerMobile: currentUser.mobile,
              planId: plan?.id,
              fulfilment,
              packagingId,
              address: activeAddress,
              couponCode: validCoupon?.code || null,
              upiUtr: utr.trim(),
              paymentScreenshot: screenshotUrl,
            }
          : {
              userId: currentUser.id,
              customerName: currentUser.name,
              customerMobile: currentUser.mobile,
              type: linkedSubscriptionId ? "addon" : "onetime",
              linkedSubscriptionId,
              scheduledDate,
              items: cart,
              couponCode: validCoupon?.code || null,
              fulfilment,
              packagingId,
              address: activeAddress,
              upiUtr: utr.trim(),
              paymentScreenshot: screenshotUrl,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Checkout failed", "error");
        return;
      }

      if (mode === "order") clearCart();
      await refreshState();
      toast(
        lang === "hi"
          ? "भुगतान सत्यापन के लिए सबमिट हो गया!"
          : "Submitted! Pending quick UPI verification.",
        "success"
      );
      onSuccess(mode);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4">
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF8] dark:bg-[#1E1813] border border-[#EEDCC0] dark:border-[#3A2E25] shadow-2xl p-4 sm:p-6 pb-safe"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#EEDCC0] dark:border-[#3A2E25] pb-3 mb-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#23180E] dark:text-cream-50">
                {authOnly
                  ? t(lang, "loginTitle")
                  : mode === "subscription"
                  ? lang === "hi"
                    ? `सब्सक्रिप्शन चेकआउट: ${plan?.nameHi}`
                    : `Buy Plan: ${plan?.nameEn}`
                  : lang === "hi"
                  ? "ऑर्डर चेकआउट और UPI भुगतान"
                  : "Checkout & Direct UPI Payment"}
              </h2>
              {!authOnly && (
                <p className="text-xs text-[#6B5744] dark:text-cream-300">
                  {lang === "hi" ? "कुल देय राशि:" : "Total Payable:"}{" "}
                  <span className="font-extrabold text-saffron-600 text-sm">₹{totalPayable}</span>
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-4">
            <OptionalContactBanner compact />
          </div>

          {/* Step 1: Mobile + OTP Login if not logged in */}
          {!currentUser ? (
            <div className="space-y-4">
              {!db.settings.smsApiKey && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-saffron-500/30 bg-saffron-50 dark:bg-saffron-700/20 px-3.5 py-2.5 text-xs font-semibold text-saffron-700 dark:text-saffron-200">
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>{t(lang, "demoOtpBanner")}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setName("Aarav Sharma");
                      setMobile("9876543210");
                      setOtpSent(true);
                      setOtp("123456");
                    }}
                    className="rounded-xl bg-saffron-600 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    {lang === "hi" ? "डेमो भरें" : "Autofill Demo"}
                  </button>
                </div>
              )}

              <div>
                <h3 className="text-base font-bold">{t(lang, "loginTitle")}</h3>
                <p className="text-xs text-[#6B5744] dark:text-cream-300">{t(lang, "loginSub")}</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">{t(lang, "fullNameLabel")}</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === "hi" ? "आपका पूरा नाम" : "e.g., Rahul Verma"}
                    className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3.5 py-2.5 text-base"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t(lang, "mobileLabel")}</label>
                  <div className="flex gap-2">
                    <span className="flex items-center rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFF8E7] dark:bg-[#2A211A] px-3 text-sm font-bold">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(-10))}
                      placeholder="9876543210"
                      className="flex-1 rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3.5 py-2.5 text-base"
                    />
                  </div>
                </div>

                {!otpSent ? (
                  <button
                    onClick={handleSendOtp}
                    disabled={authBusy || mobile.length < 10}
                    className="w-full rounded-2xl bg-saffron-600 py-3 text-sm font-bold text-white shadow-warm active:scale-[0.98] transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <Phone className="h-4 w-4" />
                    <span>{t(lang, "sendOtp")}</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        {lang === "hi" ? "6-अंकों का OTP दर्ज करें" : "Enter 6-Digit OTP"}
                      </label>
                      <input
                        type="tel"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                        placeholder="123456"
                        className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3.5 py-2.5 text-center text-lg font-extrabold tracking-[0.4em]"
                      />
                    </div>
                    <button
                      onClick={handleVerifyOtp}
                      disabled={authBusy || otp.length < 6}
                      className="w-full rounded-2xl bg-leaf-600 py-3 text-sm font-bold text-white shadow-sm active:scale-[0.98] transition disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>{t(lang, "verifyOtp")}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Verified User Pill */}
              <div className="flex items-center justify-between rounded-2xl bg-leaf-50 dark:bg-leaf-700/20 border border-leaf-600/25 px-3.5 py-2 text-xs">
                <span className="font-bold text-leaf-700 dark:text-leaf-400">
                  ✓ {currentUser.name} ({currentUser.mobile})
                </span>
                <span className="text-[11px] font-semibold text-leaf-700 dark:text-leaf-400">OTP Verified</span>
              </div>

              {mode === "subscription" && (
                <div className="rounded-2xl border border-saffron-500/30 bg-saffron-50 dark:bg-saffron-700/20 px-3.5 py-2 text-xs font-bold text-saffron-700 dark:text-saffron-200">
                  {lang === "hi"
                    ? `✓ खरीद तिथि व टिफिन शुरू होने की तिथि: ${formatDateNice(todayIST(), "hi")} (भुगतान के दिन से शुरू)`
                    : `✓ Date of Buying & Serving Starts: ${formatDateNice(todayIST(), "en")} (Starts on Day of Payment)`}
                </div>
              )}

              {/* Fulfilment & Packaging */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5744] dark:text-cream-300">
                  {t(lang, "fulfilmentTitle")}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFulfilment("delivery")}
                    className={`flex items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-bold transition ${
                      fulfilment === "delivery"
                        ? "border-saffron-600 bg-saffron-50 text-saffron-700 dark:bg-saffron-700/20 dark:text-saffron-200"
                        : "border-[#EEDCC0] dark:border-[#3A2E25]"
                    }`}
                  >
                    <Truck className="h-4 w-4" />
                    <span>{t(lang, "homeDelivery")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfilment("pickup")}
                    className={`flex items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-bold transition ${
                      fulfilment === "pickup"
                        ? "border-saffron-600 bg-saffron-50 text-saffron-700 dark:bg-saffron-700/20 dark:text-saffron-200"
                        : "border-[#EEDCC0] dark:border-[#3A2E25]"
                    }`}
                  >
                    <Store className="h-4 w-4" />
                    <span>{lang === "hi" ? "सेल्फ-पिकअप" : "Self-Pickup"}</span>
                  </button>
                </div>

                {/* Packaging Options */}
                {mode === "order" && (
                  <div className="pt-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5744] dark:text-cream-300 mb-1">
                      {lang === "hi" ? "टिफिन डिलीवरी / पिकअप तारीख (सभी दिन उपलब्ध)" : "Select Date (Available All Dates)"}
                    </label>
                    <input
                      type="date"
                      min={todayIST()}
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value || todayIST())}
                      className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3 py-2 text-base font-bold"
                    />
                  </div>
                )}

                <label className="block text-xs font-bold uppercase tracking-wider text-[#6B5744] dark:text-cream-300 pt-1">
                  {t(lang, "packagingTitle")}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {db.settings.packagingOptions
                    .filter((p) => p.active && (!p.forSubscriptionsOnly || mode === "subscription"))
                    .map((pkg) => (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setPackagingId(pkg.id)}
                        className={`flex items-center justify-between rounded-2xl border px-3 py-2.5 text-left text-xs transition ${
                          packagingId === pkg.id
                            ? "border-leaf-600 bg-leaf-50 dark:bg-leaf-700/20 font-bold"
                            : "border-[#EEDCC0] dark:border-[#3A2E25]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-saffron-600 shrink-0" />
                          <span>{lang === "hi" ? pkg.nameHi : pkg.nameEn}</span>
                        </span>
                        <span className="font-bold text-leaf-700 dark:text-leaf-400">
                          {pkg.depositAmount > 0 ? `+₹${pkg.depositAmount}` : "₹0"}
                        </span>
                      </button>
                    ))}
                </div>
              </div>

              {/* Delivery Address + GPS Picker */}
              {fulfilment === "delivery" && (
                <div className="space-y-3 rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] p-3.5 bg-white/60 dark:bg-black/20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-saffron-600" />
                      {t(lang, "addressTitle")}
                    </span>
                    {currentUser.addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowNewAddr(!showNewAddr)}
                        className="text-xs font-bold text-saffron-600 underline"
                      >
                        {showNewAddr ? (lang === "hi" ? "सहेजे गए पते देखें" : "Saved Addresses") : t(lang, "addNewAddress")}
                      </button>
                    )}
                  </div>

                  {!showNewAddr && currentUser.addresses.length > 0 ? (
                    <div className="space-y-2">
                      {currentUser.addresses.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setSelectedAddressId(a.id)}
                          className={`w-full rounded-xl border p-2.5 text-left text-xs transition ${
                            selectedAddressId === a.id
                              ? "border-saffron-600 bg-saffron-50 dark:bg-saffron-700/20"
                              : "border-[#EEDCC0] dark:border-[#3A2E25]"
                          }`}
                        >
                          <div className="font-bold">{a.label}</div>
                          <div className="text-[#6B5744] dark:text-cream-300">{a.fullAddress}</div>
                          {a.landmark && <div className="text-[11px] opacity-80">Near: {a.landmark}</div>}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-3 gap-2">
                        {["Home", "PG / Hostel", "Office"].map((lbl) => (
                          <button
                            key={lbl}
                            type="button"
                            onClick={() => setAddrLabel(lbl)}
                            className={`rounded-xl border py-1.5 text-xs font-semibold ${
                              addrLabel === lbl ? "border-saffron-600 bg-saffron-50 text-saffron-700" : "border-[#EEDCC0]"
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={addrLine}
                        onChange={(e) => setAddrLine(e.target.value)}
                        placeholder={lang === "hi" ? "मकान नं., गली, मोहल्ला" : "House No, Street, Colony"}
                        className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3 py-2 text-base"
                      />
                      <input
                        type="text"
                        value={addrLandmark}
                        onChange={(e) => setAddrLandmark(e.target.value)}
                        placeholder={lang === "hi" ? "पास का लैंडमार्क (वैकल्पिक)" : "Nearby Landmark (Optional)"}
                        className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3 py-2 text-base"
                      />
                      <GpsLocationPicker
                        lat={addrCoords.lat}
                        lng={addrCoords.lng}
                        storeCoords={db.settings.storeCoords}
                        deliveryRadiusKm={db.settings.deliveryRadiusKm}
                        googleMapsApiKey={db.settings.googleMapsApiKey}
                        lang={lang}
                        onChange={setAddrCoords}
                      />
                      <button
                        type="button"
                        onClick={handleSaveAddress}
                        className="w-full rounded-xl bg-leaf-600 py-2.5 text-xs font-bold text-white"
                      >
                        {t(lang, "saveAddress")}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Coupon & Price Summary */}
              <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] p-3.5 space-y-2 bg-white/60 dark:bg-black/20">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder={t(lang, "couponPlaceholder")}
                    className="flex-1 rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3 py-2 text-sm font-bold uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(couponInput)}
                    className="rounded-xl bg-saffron-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    {t(lang, "applyCoupon")}
                  </button>
                </div>
                <div className="text-xs space-y-1 pt-1">
                  <div className="flex justify-between">
                    <span>{lang === "hi" ? "मूल राशि" : "Subtotal"}</span>
                    <span>₹{rawSubtotal}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-leaf-600 font-bold">
                      <span>{lang === "hi" ? `कूपन छूट (${validCoupon?.code})` : `Coupon (${validCoupon?.code})`}</span>
                      <span>-₹{discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>{lang === "hi" ? "डिलीवरी शुल्क" : "Delivery Fee"}</span>
                    <span className={deliveryFee === 0 ? "text-leaf-600 font-bold" : ""}>
                      {deliveryFee === 0 ? (lang === "hi" ? "₹0 (मुफ़्त)" : "₹0 (Free)") : `₹${deliveryFee}`}
                    </span>
                  </div>
                  {dabbaDeposit > 0 && (
                    <div className="flex justify-between">
                      <span>{lang === "hi" ? "स्टील डिब्बा डिपॉजिट" : "Steel Dabba Deposit"}</span>
                      <span>₹{dabbaDeposit}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#EEDCC0] dark:border-[#3A2E25] pt-1.5 text-sm font-extrabold">
                    <span>{lang === "hi" ? "कुल भुगतान" : "Total Payable"}</span>
                    <span className="text-saffron-600">₹{totalPayable}</span>
                  </div>
                </div>
              </div>

              {/* Direct UPI QR & UTR Section */}
              <div className="rounded-2xl border-2 border-saffron-500/40 bg-gradient-to-b from-saffron-50/70 to-white dark:from-saffron-700/15 dark:to-[#18130E] p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-saffron-700 dark:text-saffron-300">
                    {t(lang, "upiCheckoutTitle")}
                  </h3>
                  <span className="rounded-full bg-leaf-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    GPay • PhonePe • Paytm
                  </span>
                </div>
                <p className="text-xs text-[#6B5744] dark:text-cream-300">{t(lang, "upiScanPay")}</p>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="rounded-2xl bg-white p-2.5 shadow-md border border-[#EEDCC0] shrink-0">
                    {db.settings.upiQrImage ? (
                      <img src={db.settings.upiQrImage} alt="UPI QR" className="h-36 w-36 object-contain" />
                    ) : qrDataUrl ? (
                      <img src={qrDataUrl} alt="UPI QR" className="h-36 w-36" />
                    ) : (
                      <div className="h-36 w-36 flex items-center justify-center text-xs">QR Loading...</div>
                    )}
                  </div>

                  <div className="flex-1 w-full space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3 py-2">
                      <span className="text-xs font-bold truncate">{db.settings.upiId}</span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="inline-flex items-center gap-1 rounded-lg bg-saffron-100 dark:bg-saffron-700/30 px-2.5 py-1 text-[11px] font-bold text-saffron-700 dark:text-saffron-200"
                      >
                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        <span>{copied ? t(lang, "copied") : t(lang, "copyUpiId")}</span>
                      </button>
                    </div>

                    <a
                      href={upiDeepLink}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2E7D32] py-2.5 text-xs font-bold text-white shadow-sm active:scale-95 transition"
                    >
                      <Smartphone className="h-4 w-4" />
                      <span>
                        {t(lang, "openUpiApp")} (₹{totalPayable})
                      </span>
                    </a>
                  </div>
                </div>

                {/* UTR + Screenshot */}
                <div className="space-y-2.5 pt-1">
                  <div>
                    <label className="block text-xs font-bold mb-1">{t(lang, "utrLabel")} *</label>
                    <input
                      type="tel"
                      maxLength={12}
                      value={utr}
                      onChange={(e) => setUtr(e.target.value.replace(/\D/g, ""))}
                      placeholder="e.g., 412345678901"
                      className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#14100C] px-3.5 py-2.5 text-base font-bold tracking-wider"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">{t(lang, "screenshotLabel")} *</label>
                    <label className="flex cursor-pointer items-center justify-between rounded-xl border-2 border-dashed border-saffron-500/40 bg-white dark:bg-[#14100C] px-3.5 py-2.5 text-xs font-semibold">
                      <span className="flex items-center gap-2">
                        <Upload className="h-4 w-4 text-saffron-600" />
                        <span>
                          {uploadingImg
                            ? lang === "hi"
                              ? "अपलोड हो रहा है..."
                              : "Uploading..."
                            : screenshotUrl
                            ? lang === "hi"
                              ? "स्क्रीनशॉट अपलोड हो गया ✓"
                              : "Screenshot Uploaded ✓"
                            : lang === "hi"
                            ? "गैलरी / कैमरा से स्क्रीनशॉट चुनें"
                            : "Choose Payment Screenshot"}
                        </span>
                      </span>
                      <input type="file" accept="image/*" onChange={handleUploadScreenshot} className="hidden" />
                    </label>
                    {screenshotUrl && (
                      <img
                        src={screenshotUrl}
                        alt="Payment proof"
                        className="mt-2 h-24 w-24 rounded-xl object-cover border border-[#EEDCC0]"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Strict No-Refund Policy Notice */}
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 p-3 text-[11px] text-amber-950 dark:text-amber-100">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{t(lang, "noRefundWarning")}</span>
              </div>

              <button
                type="button"
                onClick={handleSubmitFinal}
                disabled={submitting}
                className="w-full rounded-2xl bg-gradient-to-r from-saffron-600 to-saffron-500 py-3.5 text-sm font-extrabold text-white shadow-warm active:scale-[0.98] transition disabled:opacity-50"
              >
                {submitting
                  ? lang === "hi"
                    ? "सबमिट हो रहा है..."
                    : "Submitting..."
                  : `${t(lang, "submitOrder")} • ₹${totalPayable}`}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
