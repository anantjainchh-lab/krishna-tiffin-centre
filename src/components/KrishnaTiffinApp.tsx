"use client";

import React, { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu as MenuIcon,
  X,
  Home,
  UtensilsCrossed,
  ClipboardList,
  ShoppingCart,
  User as UserIcon,
  Sun,
  Moon,
  Bell,
  Languages,
  CalendarDays,
  Info,
  HelpCircle,
  ShieldAlert,
  ShieldCheck,
  PhoneCall,
  MessageCircle,
} from "lucide-react";
import { SubscriptionPlan } from "@/lib/types";
import { t } from "@/lib/i18n";
import { AppProvider, useApp } from "./AppContext";
import { DabbaLogo } from "./DabbaLogo";
import { MotionSitesHeroIntro } from "./MotionSitesHeroIntro";
import { CustomerHomeTab } from "./CustomerHomeTab";
import { CustomerMenuTab } from "./CustomerMenuTab";
import { CustomerOrdersTab } from "./CustomerOrdersTab";
import { CustomerSkipCalendar } from "./CustomerSkipCalendar";
import { CustomerCartTab, CustomerInfoPages, CustomerProfileTab } from "./CustomerStaticPages";
import { CheckoutModal } from "./CheckoutModal";
import { AdminPortal } from "./AdminPortal";

type ScreenView =
  | "home"
  | "menu"
  | "orders"
  | "cart"
  | "profile"
  | "subscriptions"
  | "about"
  | "help"
  | "policy"
  | "admin";

function MainShell() {
  const { db, lang, toggleLang, theme, toggleTheme, cart, currentUser, refreshState, toasts } = useApp();
  const [showIntro, setShowIntro] = useState(true);
  const [screen, setScreen] = useState<ScreenView>("home");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Checkout Modal State
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutAuthOnly, setCheckoutAuthOnly] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState<"order" | "subscription">("order");
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [checkoutOpts, setCheckoutOpts] = useState<{
    fulfilment: "delivery" | "pickup";
    packagingId: string;
    couponCode: string;
    linkedSubscriptionId: string | null;
  }>({
    fulfilment: "delivery",
    packagingId: "steel-dabba",
    couponCode: "",
    linkedSubscriptionId: null,
  });

  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);
  const myNotifs = db
    ? db.notifications.filter((n) => n.userId === "all" || (currentUser && n.userId === currentUser.id))
    : [];
  const unreadCount = myNotifs.filter((n) => !n.read).length;

  const navigate = (next: ScreenView) => {
    setScreen(next);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMarkNotifsRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: currentUser?.id }),
    });
    await refreshState();
  };

  const handleIntroComplete = useCallback(() => setShowIntro(false), []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8E7] dark:bg-[#14100C] text-[#23180E] dark:text-cream-50">
      {/* MotionSites.ai-inspired Opening Tiffin Animation */}
      <MotionSitesHeroIntro visible={showIntro} lang={lang} onComplete={handleIntroComplete} />

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8]/92 dark:bg-[#1C1510]/92 backdrop-blur-md pt-safe">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 sm:px-5 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu drawer"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#241C16] active:scale-95 transition shrink-0"
            >
              <MenuIcon className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => navigate("home")}
              className="flex items-center gap-2 text-left min-w-0"
            >
              <DabbaLogo className="h-9 w-9 shrink-0" />
              <div className="min-w-0">
                <div className="truncate text-sm sm:text-base font-extrabold leading-tight">
                  {t(lang, "brandName")}
                </div>
                <div className="truncate text-[10px] sm:text-[11px] font-semibold text-leaf-700 dark:text-leaf-400">
                  {t(lang, "tagline")}
                </div>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Prominent Bilingual EN / हिन्दी One-Tap Toggle */}
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex h-10 items-center gap-1 rounded-xl border border-saffron-500/40 bg-saffron-50 dark:bg-saffron-700/20 px-2.5 text-xs font-extrabold text-saffron-700 dark:text-saffron-200 active:scale-95 transition"
              title="Switch English / हिन्दी"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === "en" ? "हिन्दी" : "EN"}</span>
            </button>

            {/* Theme Toggle */}
            {(!db || db.settings.darkModeEnabled) && (
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle Light/Dark theme"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#241C16] active:scale-95 transition"
              >
                {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              </button>
            )}

            {/* Notifications Bell */}
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#241C16] active:scale-95 transition"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-saffron-600 px-1 text-[10px] font-extrabold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Notifications Dropdown */}
      <AnimatePresence>
        {notifOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed right-3 top-16 z-50 w-80 max-w-[calc(100vw-24px)] rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3.5 shadow-2xl space-y-2.5"
          >
            <div className="flex items-center justify-between border-b border-[#EEDCC0] dark:border-[#3A2E25] pb-2">
              <span className="text-xs font-extrabold">{t(lang, "notificationsTitle")}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleMarkNotifsRead}
                  className="text-[11px] font-bold text-saffron-600 underline"
                >
                  {t(lang, "markAllRead")}
                </button>
                <button type="button" onClick={() => setNotifOpen(false)}>
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {myNotifs.length === 0 ? (
                <p className="text-xs text-[#6B5744] py-4 text-center">No notifications yet.</p>
              ) : (
                myNotifs.slice(0, 12).map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl p-2.5 text-xs ${
                      n.read ? "opacity-70 bg-black/5 dark:bg-white/5" : "bg-saffron-50 dark:bg-saffron-700/20"
                    }`}
                  >
                    <div className="font-extrabold">{lang === "hi" ? n.titleHi : n.titleEn}</div>
                    <div className="text-[11px] mt-0.5">{lang === "hi" ? n.messageHi : n.messageEn}</div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hamburger Drawer Menu */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 24, stiffness: 260 }}
              className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between bg-[#FFFDF8] dark:bg-[#1B1510] border-r border-[#EEDCC0] dark:border-[#3A2E25] p-5 pt-safe pb-safe shadow-2xl"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-[#EEDCC0] dark:border-[#3A2E25] pb-3">
                  <div className="flex items-center gap-2.5">
                    <DabbaLogo className="h-9 w-9" />
                    <div>
                      <div className="text-sm font-extrabold">{t(lang, "drawerTitle")}</div>
                      <div className="text-[10px] text-[#6B5744] dark:text-cream-300">{t(lang, "ownerLabel")}</div>
                    </div>
                  </div>
                  <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="space-y-1.5">
                  {[
                    { id: "subscriptions", icon: CalendarDays, label: t(lang, "drawerSubscriptions") },
                    { id: "about", icon: Info, label: t(lang, "drawerAbout") },
                    { id: "help", icon: HelpCircle, label: t(lang, "drawerHelp") },
                    { id: "policy", icon: ShieldAlert, label: t(lang, "drawerPolicy") },
                    { id: "admin", icon: ShieldCheck, label: t(lang, "drawerAdmin") },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id as ScreenView)}
                      className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-xs font-bold transition ${
                        screen === item.id
                          ? "bg-saffron-600 text-white"
                          : "hover:bg-saffron-50 dark:hover:bg-white/5"
                      }`}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </nav>
              </div>

              {/* Support-Only Contact Footer inside Drawer */}
              {db?.settings.supportVisible && (
                <div className="rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFF8E7] dark:bg-[#14100C] p-3.5 space-y-2 text-xs">
                  <div className="font-extrabold">{t(lang, "helpTitle")}</div>
                  <p className="text-[10px] text-[#6B5744] dark:text-cream-300">
                    {lang === "hi" ? "केवल सहायता व शिकायत हेतु" : "Strictly for Help & Issue Support"}
                  </p>
                  <div className="flex gap-2">
                    <a
                      href={`tel:${db.settings.supportPhone}`}
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-saffron-600 py-2 text-[11px] font-bold text-white"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>Call</span>
                    </a>
                    <a
                      href={`https://wa.me/${db.settings.supportWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-leaf-600 py-2 text-[11px] font-bold text-white"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-3 sm:px-5 pt-4 pb-24">
        {screen === "home" && (
          <CustomerHomeTab
            onOrderNow={() => navigate("menu")}
            onBuyPlan={(plan) => {
              setSelectedPlan(plan);
              setCheckoutMode("subscription");
              setCheckoutAuthOnly(false);
              setCheckoutOpen(true);
            }}
            onReplayIntro={() => setShowIntro(true)}
            onOpenSubscriptions={() => navigate("subscriptions")}
            onOpenCustomizeAddons={() => navigate("menu")}
          />
        )}

        {screen === "menu" && <CustomerMenuTab onGoToCart={() => navigate("cart")} />}

        {screen === "orders" && (
          <CustomerOrdersTab
            onBrowseMenu={() => navigate("menu")}
            onOpenLogin={() => {
              setSelectedPlan(null);
              setCheckoutMode("order");
              setCheckoutAuthOnly(true);
              setCheckoutOpen(true);
            }}
          />
        )}

        {screen === "cart" && (
          <CustomerCartTab
            onBrowseMenu={() => navigate("menu")}
            onProceedCheckout={(opts) => {
              setCheckoutOpts(opts);
              setSelectedPlan(null);
              setCheckoutMode("order");
              setCheckoutAuthOnly(false);
              setCheckoutOpen(true);
            }}
          />
        )}

        {screen === "profile" && (
          <CustomerProfileTab
            onOpenLogin={() => {
              setSelectedPlan(null);
              setCheckoutMode("order");
              setCheckoutAuthOnly(true);
              setCheckoutOpen(true);
            }}
            onOpenSubscriptions={() => navigate("subscriptions")}
            onOpenAdmin={() => navigate("admin")}
          />
        )}

        {screen === "subscriptions" && (
          <CustomerSkipCalendar
            onOpenLogin={() => {
              setSelectedPlan(null);
              setCheckoutMode("order");
              setCheckoutAuthOnly(true);
              setCheckoutOpen(true);
            }}
            onBrowsePlans={() => navigate("home")}
            onAddExtraDishes={() => navigate("menu")}
            onBuyPlan={(plan) => {
              setSelectedPlan(plan);
              setCheckoutMode("subscription");
              setCheckoutAuthOnly(false);
              setCheckoutOpen(true);
            }}
          />
        )}

        {(screen === "about" || screen === "help" || screen === "policy") && (
          <CustomerInfoPages page={screen} />
        )}

        {screen === "admin" && <AdminPortal onExit={() => navigate("home")} />}
      </main>

      {/* Mobile & Tablet Bottom Navigation Bar (Home, Menu, Subscription, Orders, Cart, Profile) */}
      {screen !== "admin" && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8]/95 dark:bg-[#1C1510]/95 backdrop-blur-md pb-safe">
          <div className="mx-auto grid max-w-3xl grid-cols-6 px-1.5 pt-1.5 pb-1">
            {(
              [
                { id: "home", icon: Home, label: t(lang, "navHome") },
                { id: "menu", icon: UtensilsCrossed, label: t(lang, "navMenu") },
                { id: "subscriptions", icon: CalendarDays, label: t(lang, "navSubscription") },
                { id: "orders", icon: ClipboardList, label: t(lang, "navOrders") },
                { id: "cart", icon: ShoppingCart, label: t(lang, "navCart"), badge: cartCount },
                { id: "profile", icon: UserIcon, label: t(lang, "navProfile") },
              ] as const
            ).map((navItem) => {
              const active = screen === navItem.id;
              return (
                <button
                  key={navItem.id}
                  type="button"
                  onClick={() => navigate(navItem.id)}
                  className={`relative flex flex-col items-center justify-center rounded-2xl py-1.5 text-[10px] sm:text-[11px] font-bold tracking-tight transition ${
                    active ? "text-saffron-600 dark:text-saffron-400" : "text-[#6B5744] dark:text-cream-300"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="bottom-nav-pill"
                      className="absolute inset-x-2 top-0.5 bottom-0.5 rounded-2xl bg-saffron-500/12 -z-10"
                    />
                  )}
                  <div className="relative">
                    <navItem.icon className="h-5 w-5" />
                    {"badge" in navItem && navItem.badge ? (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-saffron-600 px-1 text-[10px] font-extrabold text-white">
                        {navItem.badge}
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-0.5">{navItem.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Checkout & Mobile+OTP Modal */}
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        mode={checkoutMode}
        authOnly={checkoutAuthOnly}
        plan={selectedPlan}
        initialFulfilment={checkoutOpts.fulfilment}
        initialPackagingId={checkoutOpts.packagingId}
        initialCouponCode={checkoutOpts.couponCode}
        linkedSubscriptionId={checkoutOpts.linkedSubscriptionId}
        onSuccess={(createdType) => {
          navigate(createdType === "subscription" ? "subscriptions" : "orders");
        }}
      />

      {/* Toast Alerts */}
      <div className="pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 w-full max-w-sm px-4">
        <AnimatePresence>
          {toasts.map((toastItem) => (
            <motion.div
              key={toastItem.id}
              initial={{ opacity: 0, y: -12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              className={`rounded-2xl px-4 py-2.5 text-xs font-extrabold text-white shadow-xl text-center ${
                toastItem.tone === "error"
                  ? "bg-rose-600"
                  : toastItem.tone === "success"
                  ? "bg-leaf-600"
                  : "bg-[#2B1707]"
              }`}
            >
              {toastItem.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function KrishnaTiffinApp() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}
