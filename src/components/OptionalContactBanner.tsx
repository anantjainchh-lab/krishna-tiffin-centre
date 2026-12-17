"use client";

import React from "react";
import { PhoneCall, MessageCircle } from "lucide-react";
import { useApp } from "./AppContext";

export function OptionalContactBanner({ compact = false }: { compact?: boolean }) {
  const { db, lang } = useApp();
  if (!db || !db.settings.supportVisible || db.settings.contactBeforeOrderingEnabled === false) {
    return null;
  }

  return (
    <div
      className={`rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] bg-white/85 dark:bg-[#1F1914] ${
        compact ? "p-3" : "p-3.5 sm:p-4"
      } shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-2.5`}
    >
      <div className="min-w-0">
        <div className="text-xs font-extrabold text-[#23180E] dark:text-cream-50">
          {lang === "hi"
            ? "ऑर्डर करने से पहले बात करें? (वैकल्पिक)"
            : "Questions? Contact Before Ordering (Optional)"}
        </div>
        <div className="text-[11px] text-[#6B5744] dark:text-cream-300">
          {lang === "hi"
            ? "सीधे वेबसाइट से ऑर्डर करें, या किसी सवाल के लिए कॉल/व्हाट्सऐप करें।"
            : "Order directly anytime, or optionally call/WhatsApp Rakesh Kushwaha first."}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <a
          href={`tel:${db.settings.supportPhone}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-600 px-3 py-2 text-[11px] font-bold text-white active:scale-95 transition"
        >
          <PhoneCall className="h-3.5 w-3.5" />
          <span>{lang === "hi" ? "कॉल" : "Call"}</span>
        </a>
        <a
          href={`https://wa.me/${db.settings.supportWhatsapp}?text=${encodeURIComponent(
            "Namaste Rakesh ji, I have a question before ordering from Krishna Tiffin Centre."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-leaf-600 px-3 py-2 text-[11px] font-bold text-white active:scale-95 transition"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
