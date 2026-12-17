"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, Leaf } from "lucide-react";
import { Lang } from "@/lib/types";
import { t } from "@/lib/i18n";

interface MotionSitesHeroIntroProps {
  visible: boolean;
  lang: Lang;
  onComplete: () => void;
}

export function MotionSitesHeroIntro({ visible, lang, onComplete }: MotionSitesHeroIntroProps) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      onCompleteRef.current();
    }, 3600);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="motionsites-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#FFF8E7] via-[#FFEED6] to-[#FFE0B2] dark:from-[#1A130D] dark:via-[#22170F] dark:to-[#14100C] px-5 py-8 pt-safe pb-safe"
        >
          {/* Ambient MotionSites-style glowing radial orbs */}
          <motion.div
            animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.6, 0.35] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-saffron-500/25 blur-3xl"
          />
          <motion.div
            animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.25, 0.5, 0.25] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-leaf-600/20 blur-3xl"
          />

          {/* Top Bar with Pure Veg Badge & Skip */}
          <div className="relative z-10 flex w-full max-w-xl items-center justify-between">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-leaf-600/30 bg-white/80 dark:bg-black/40 px-3 py-1.5 text-xs font-semibold text-leaf-700 dark:text-leaf-500 shadow-sm backdrop-blur-md"
            >
              <Leaf className="h-3.5 w-3.5" />
              <span>{t(lang, "pureVegBadge")}</span>
            </motion.div>

            <motion.button
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              onClick={onComplete}
              className="inline-flex items-center gap-1 rounded-full bg-white/85 dark:bg-white/10 px-4 py-2 text-xs font-bold text-[#3D2614] dark:text-cream-100 shadow-sm backdrop-blur-md active:scale-95 transition"
            >
              <span>{t(lang, "skipIntro")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          </div>

          {/* Centerpiece: Exploded Animated 3-Tier Steel Tiffin Box with Rising Steam, Roti, Sabzi, Dal */}
          <div className="relative z-10 flex flex-col items-center justify-center my-auto w-full max-w-md">
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
              {/* Rising Steam Ribbons */}
              {[0, 1, 2, 3].map((i) => (
                <motion.svg
                  key={i}
                  viewBox="0 0 40 100"
                  className="pointer-events-none absolute top-0"
                  style={{ left: `${28 + i * 14}%`, width: 32, height: 96 }}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{
                    opacity: [0, 0.75, 0],
                    y: [25, -35],
                    x: [0, i % 2 === 0 ? 8 : -8, 0],
                  }}
                  transition={{
                    duration: 2.1,
                    delay: 0.7 + i * 0.25,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                >
                  <path
                    d="M20 90 C8 70, 32 50, 18 30 C10 18, 24 8, 20 2"
                    stroke="url(#steamGrad)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <defs>
                    <linearGradient id="steamGrad" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor="#E65100" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                </motion.svg>
              ))}

              {/* Floating Spice & Coriander Leaf Particles */}
              {[
                { x: -95, y: -45, delay: 0.9, color: "#2E7D32", size: 12 },
                { x: 100, y: -30, delay: 1.1, color: "#E65100", size: 10 },
                { x: -85, y: 55, delay: 1.3, color: "#FFA726", size: 9 },
                { x: 92, y: 60, delay: 1.0, color: "#2E7D32", size: 11 },
              ].map((p, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                  animate={{
                    opacity: [0, 1, 0.85],
                    scale: [0.4, 1.1, 1],
                    x: p.x,
                    y: [p.y + 10, p.y - 8, p.y],
                    rotate: [0, 25, -15],
                  }}
                  transition={{ delay: p.delay, duration: 1.8, ease: "easeOut" }}
                  className="absolute rounded-full shadow-md"
                  style={{
                    width: p.size,
                    height: p.size,
                    backgroundColor: p.color,
                  }}
                />
              ))}

              {/* Animated Tiffin SVG Assembly */}
              <motion.div
                initial={{ y: 50, scale: 0.78, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 150, damping: 16 }}
                className="relative w-64 h-64 sm:w-72 sm:h-72"
              >
                {/* Top Lid Lifting Off */}
                <motion.div
                  initial={{ y: 42, rotate: 0 }}
                  animate={{ y: -14, rotate: -10 }}
                  transition={{ delay: 0.65, type: "spring", stiffness: 120, damping: 14 }}
                  className="absolute left-1/2 -translate-x-1/2 top-4 z-30"
                >
                  <svg width="144" height="44" viewBox="0 0 144 44" fill="none">
                    <path
                      d="M36 24V12C36 7.5 40 4 45 4H99C104 4 108 7.5 108 12V24"
                      stroke="#2E7D32"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <rect x="54" y="1" width="36" height="8" rx="4" fill="#E65100" />
                    <path d="M16 26C16 20.5 20.5 16 26 16H118C123.5 16 128 20.5 128 26V36H16V26Z" fill="url(#lidSteel)" stroke="#546E7A" strokeWidth="2" />
                    <rect x="16" y="30" width="112" height="6" rx="2" fill="#E65100" />
                    <defs>
                      <linearGradient id="lidSteel" x1="16" y1="16" x2="128" y2="36" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="50%" stopColor="#CFD8DC" />
                        <stop offset="100%" stopColor="#90A4AE" />
                      </linearGradient>
                    </defs>
                  </svg>
                </motion.div>

                {/* Tier 1: Soft Ghee Tawa Rotis */}
                <motion.div
                  initial={{ y: 54, x: 0 }}
                  animate={{ y: 44, x: -24 }}
                  transition={{ delay: 0.78, type: "spring", stiffness: 115, damping: 14 }}
                  className="absolute left-1/2 -translate-x-1/2 z-20"
                >
                  <div className="relative flex flex-col items-center">
                    {/* Roti Stack */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.05 }}
                      className="flex items-center gap-1.5 rounded-full bg-amber-100/95 dark:bg-amber-900/70 border border-amber-400 px-3 py-1 shadow-md mb-1"
                    >
                      <span className="inline-block h-3.5 w-3.5 rounded-full bg-amber-500 border border-amber-700" />
                      <span className="text-[11px] font-bold text-amber-900 dark:text-amber-100">
                        {lang === "hi" ? "गरम घी रोटी" : "Ghee Tawa Roti"}
                      </span>
                    </motion.div>
                    <div className="w-32 h-11 rounded-xl bg-gradient-to-r from-slate-100 via-slate-200 to-slate-400 border-2 border-slate-500 shadow-lg flex items-center justify-center">
                      <div className="w-24 h-2.5 rounded-full bg-amber-600/35" />
                    </div>
                  </div>
                </motion.div>

                {/* Tier 2: Paneer & Aloo Gobhi Sabzi */}
                <motion.div
                  initial={{ y: 98, x: 0 }}
                  animate={{ y: 108, x: 26 }}
                  transition={{ delay: 0.85, type: "spring", stiffness: 115, damping: 14 }}
                  className="absolute left-1/2 -translate-x-1/2 z-20"
                >
                  <div className="relative flex flex-col items-center">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.15 }}
                      className="flex items-center gap-1.5 rounded-full bg-orange-100/95 dark:bg-orange-950/80 border border-saffron-500 px-3 py-1 shadow-md mb-1"
                    >
                      <span className="inline-block h-3.5 w-3.5 rounded-full bg-saffron-600 border border-orange-800" />
                      <span className="text-[11px] font-bold text-saffron-700 dark:text-orange-100">
                        {lang === "hi" ? "पनीर व मौसमी सब्जी" : "Paneer & Sabzi"}
                      </span>
                    </motion.div>
                    <div className="w-32 h-11 rounded-xl bg-gradient-to-r from-slate-100 via-slate-200 to-slate-400 border-2 border-slate-500 shadow-lg flex items-center justify-center">
                      <div className="w-24 h-2.5 rounded-full bg-saffron-600/45" />
                    </div>
                  </div>
                </motion.div>

                {/* Tier 3: Steaming Desi Ghee Dal Tadka */}
                <motion.div
                  initial={{ y: 142, x: 0 }}
                  animate={{ y: 172, x: -10 }}
                  transition={{ delay: 0.92, type: "spring", stiffness: 115, damping: 14 }}
                  className="absolute left-1/2 -translate-x-1/2 z-20"
                >
                  <div className="relative flex flex-col items-center">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.25 }}
                      className="flex items-center gap-1.5 rounded-full bg-yellow-100/95 dark:bg-yellow-950/80 border border-yellow-500 px-3 py-1 shadow-md mb-1"
                    >
                      <span className="inline-block h-3.5 w-3.5 rounded-full bg-yellow-400 border border-yellow-700" />
                      <span className="text-[11px] font-bold text-yellow-900 dark:text-yellow-100">
                        {lang === "hi" ? "देसी घी दाल तड़का" : "Desi Ghee Dal"}
                      </span>
                    </motion.div>
                    <div className="w-32 h-12 rounded-b-2xl rounded-t-lg bg-gradient-to-r from-slate-100 via-slate-200 to-slate-400 border-2 border-slate-500 shadow-xl flex items-center justify-center">
                      <div className="w-24 h-3 rounded-full bg-yellow-500/45" />
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* Kinetic Brand Title */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.6 }}
              className="mt-4 text-center"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-saffron-600/12 px-3 py-1 text-xs font-bold uppercase tracking-wider text-saffron-700 dark:text-saffron-300 mb-2">
                <Sparkles className="h-3.5 w-3.5" />
                <span>MotionSites.ai Crafted Experience</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#2B1707] dark:text-cream-50">
                {t(lang, "brandName")}
              </h1>
              <p className="mt-1.5 text-sm sm:text-base font-medium text-[#6B4A2E] dark:text-cream-200">
                {t(lang, "introSubtitle")}
              </p>
            </motion.div>
          </div>

          {/* Bottom Progress Bar */}
          <div className="relative z-10 w-full max-w-xs">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-saffron-600/15">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 3.5, ease: "linear" }}
                className="h-full rounded-full bg-gradient-to-r from-saffron-600 via-saffron-400 to-leaf-600"
              />
            </div>
            <p className="mt-2 text-center text-[11px] font-medium text-[#7C5A3B] dark:text-cream-300">
              {t(lang, "addressShort")}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
