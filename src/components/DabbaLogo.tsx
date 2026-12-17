"use client";

import React from "react";

export function DabbaLogo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Krishna Tiffin Centre Logo"
    >
      <defs>
        <linearGradient id="dabbaSteel" x1="14" y1="16" x2="50" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5F7FA" />
          <stop offset="45%" stopColor="#CFD8DC" />
          <stop offset="100%" stopColor="#90A4AE" />
        </linearGradient>
        <linearGradient id="saffronBand" x1="16" y1="12" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF8F00" />
          <stop offset="100%" stopColor="#E65100" />
        </linearGradient>
      </defs>
      {/* Warm circular badge */}
      <circle cx="32" cy="32" r="30" fill="#FFF8E7" stroke="#E65100" strokeWidth="2.5" />
      {/* Handle Frame */}
      <path
        d="M17 24V15C17 11.6863 19.6863 9 23 9H41C44.3137 9 47 11.6863 47 15V24"
        stroke="#2E7D32"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Top Grip */}
      <rect x="26" y="7" width="12" height="4" rx="2" fill="#E65100" />
      {/* Top Lid */}
      <path d="M18 19C18 17.3431 19.3431 16 21 16H43C44.6569 16 46 17.3431 46 19V22H18V19Z" fill="url(#saffronBand)" />
      {/* Tier 1 */}
      <rect x="19" y="22.5" width="26" height="9.5" rx="2" fill="url(#dabbaSteel)" stroke="#546E7A" strokeWidth="1.2" />
      {/* Tier 2 */}
      <rect x="19" y="33" width="26" height="9.5" rx="2" fill="url(#dabbaSteel)" stroke="#546E7A" strokeWidth="1.2" />
      {/* Tier 3 */}
      <path d="M19 43.5H45V50C45 52.2091 43.2091 54 41 54H23C20.7909 54 19 52.2091 19 50V43.5Z" fill="url(#dabbaSteel)" stroke="#546E7A" strokeWidth="1.2" />
      {/* Side Latches */}
      <rect x="15.5" y="23" width="3.5" height="24" rx="1.5" fill="#E65100" />
      <rect x="45" y="23" width="3.5" height="24" rx="1.5" fill="#E65100" />
      {/* Fresh Leaf Accent */}
      <path
        d="M32 27C35 24 39 24.5 39 27.5C39 30.5 35 31 32 29.5C29 31 25 30.5 25 27.5C25 24.5 29 24 32 27Z"
        fill="#2E7D32"
      />
    </svg>
  );
}
