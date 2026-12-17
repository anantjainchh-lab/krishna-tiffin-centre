"use client";

import React, { useState } from "react";
import { Shield, Lock, LogOut, ArrowLeft, KeyRound } from "lucide-react";
import { t } from "@/lib/i18n";
import { useApp } from "./AppContext";
import { AdminDailyOps } from "./AdminDailyOps";
import { AdminOwnerControls } from "./AdminOwnerControls";

export function AdminPortal({ onExit }: { onExit: () => void }) {
  const { lang, staffUser, setStaffUser, toast } = useApp();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"daily" | "owner">("daily");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "staff_login", username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Invalid credentials", "error");
        return;
      }
      setStaffUser(data.user);
      setMode(data.user.role === "owner" ? "owner" : "daily");
      toast(`Welcome, ${data.user.name}`, "success");
    } finally {
      setBusy(false);
    }
  };

  if (!staffUser) {
    return (
      <div className="mx-auto max-w-md space-y-5 py-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-saffron-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{lang === "hi" ? "वेबसाइट पर वापस जाएं" : "Back to Storefront"}</span>
        </button>

        <div className="rounded-3xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-2xl bg-saffron-600 p-2.5 text-white">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold">{t(lang, "adminPortalTitle")}</h1>
              <p className="text-xs text-[#6B5744] dark:text-cream-300">
                {lang === "hi" ? "ओनर एडमिन और सब-एडमिन लॉगिन" : "Role-based Owner & Sub-Admin Login"}
              </p>
            </div>
          </div>

          {/* Demo Credentials Card */}
          <div className="rounded-2xl border border-saffron-500/30 bg-saffron-50 dark:bg-saffron-700/20 p-3.5 text-xs space-y-1.5">
            <div className="font-extrabold flex items-center gap-1.5 text-saffron-700 dark:text-saffron-200">
              <KeyRound className="h-3.5 w-3.5" />
              <span>Demo Credentials (Click to Autofill)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setUsername("owner");
                  setPassword("krishna@owner");
                }}
                className="rounded-xl bg-white dark:bg-[#14100C] border border-[#EEDCC0] px-2.5 py-1.5 text-left font-semibold"
              >
                Owner: <strong>owner</strong> / <strong>krishna@owner</strong>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUsername("subadmin");
                  setPassword("sub123");
                }}
                className="rounded-xl bg-white dark:bg-[#14100C] border border-[#EEDCC0] px-2.5 py-1.5 text-left font-semibold"
              >
                Sub-Admin: <strong>subadmin</strong> / <strong>sub123</strong>
              </button>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block text-xs font-bold mb-1">
                {lang === "hi" ? "यूज़रनेम या ईमेल" : "Username or Email"}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="owner or rakesh@krishnatiffin.in"
                className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3.5 py-2.5 text-base"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-[#FFFDF8] dark:bg-[#14100C] px-3.5 py-2.5 text-base"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-2xl bg-saffron-600 py-3 text-sm font-extrabold text-white shadow-warm flex items-center justify-center gap-2"
            >
              <Lock className="h-4 w-4" />
              <span>{lang === "hi" ? "डैशबोर्ड खोलें" : "Sign In to Dashboard"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white dark:bg-[#1F1914] p-3.5 shadow-card">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExit}
            className="rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] p-2"
            title="Back to Store"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="text-sm font-extrabold">{staffUser.name}</div>
            <div className="text-[11px] font-bold uppercase text-leaf-600">
              {staffUser.role === "owner" ? t(lang, "ownerAdminTab") : t(lang, "subAdminTab")}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {staffUser.role === "owner" && (
            <div className="flex rounded-xl bg-[#FFF8E7] dark:bg-[#14100C] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMode("daily")}
                className={`rounded-lg px-3 py-1.5 ${mode === "daily" ? "bg-saffron-600 text-white" : ""}`}
              >
                {lang === "hi" ? "दैनिक कार्य" : "Daily Ops"}
              </button>
              <button
                type="button"
                onClick={() => setMode("owner")}
                className={`rounded-lg px-3 py-1.5 ${mode === "owner" ? "bg-[#2B1707] text-white" : ""}`}
              >
                {lang === "hi" ? "ओनर कंट्रोल" : "Owner Controls"}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setStaffUser(null)}
            className="inline-flex items-center gap-1 rounded-xl border border-rose-300 px-3 py-1.5 text-xs font-bold text-rose-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t(lang, "logout")}</span>
          </button>
        </div>
      </div>

      {staffUser.role === "owner" && mode === "owner" ? (
        <AdminOwnerControls />
      ) : (
        <AdminDailyOps staffName={staffUser.name} />
      )}
    </div>
  );
}
