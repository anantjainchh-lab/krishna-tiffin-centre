"use client";

import React, { useState } from "react";
import { MapPin, Navigation, ExternalLink, CheckCircle2 } from "lucide-react";
import { Lang } from "@/lib/types";

interface GpsLocationPickerProps {
  lat: number;
  lng: number;
  storeCoords: { lat: number; lng: number };
  deliveryRadiusKm: number;
  googleMapsApiKey?: string;
  lang: Lang;
  onChange: (coords: { lat: number; lng: number }) => void;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export function GpsLocationPicker({
  lat,
  lng,
  storeCoords,
  deliveryRadiusKm,
  googleMapsApiKey,
  lang,
  onChange,
}: GpsLocationPickerProps) {
  const [locating, setLocating] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string>("");

  const distanceKm = haversineKm(storeCoords.lat, storeCoords.lng, lat, lng);
  const withinRadius = distanceKm <= deliveryRadiusKm;

  const detectGps = () => {
    setLocating(true);
    setGpsStatus("");
    if (!navigator.geolocation) {
      setLocating(false);
      setGpsStatus(lang === "hi" ? "GPS उपलब्ध नहीं है, मानचित्र पर टैप करें" : "GPS unavailable, tap on map to place pin");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setLocating(false);
        setGpsStatus(lang === "hi" ? "वर्तमान GPS लोकेशन सेट हो गई!" : "Current GPS location pinned!");
      },
      () => {
        // Fallback near Behind District Hospital if permission denied on desktop/simulator
        onChange({
          lat: Number((storeCoords.lat + 0.0042).toFixed(5)),
          lng: Number((storeCoords.lng + 0.0035).toFixed(5)),
        });
        setLocating(false);
        setGpsStatus(
          lang === "hi"
            ? "डेमो GPS पिन (जिला अस्पताल क्षेत्र) सेट किया गया। पिन बदलने के लिए मैप पर टैप करें।"
            : "Demo GPS pin near District Hospital applied. Tap map below to adjust."
        );
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleInteractiveMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    const newLat = Number((storeCoords.lat - ry * 0.04).toFixed(5));
    const newLng = Number((storeCoords.lng + rx * 0.04).toFixed(5));
    onChange({ lat: newLat, lng: newLng });
    setGpsStatus(lang === "hi" ? "मैप पिन अपडेट हो गया" : "Map pin updated");
  };

  // Pin relative offset on interactive canvas
  const pinX = Math.min(92, Math.max(8, 50 + ((lng - storeCoords.lng) / 0.04) * 100));
  const pinY = Math.min(90, Math.max(10, 50 - ((lat - storeCoords.lat) / 0.04) * 100));

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={detectGps}
          disabled={locating}
          className="inline-flex items-center gap-2 rounded-xl bg-leaf-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm active:scale-95 transition disabled:opacity-60"
        >
          <Navigation className={`h-4 w-4 ${locating ? "animate-spin" : ""}`} />
          <span>
            {locating
              ? lang === "hi"
                ? "लोकेशन खोज रहे हैं..."
                : "Detecting GPS..."
              : lang === "hi"
              ? "मेरी वर्तमान GPS लोकेशन चुनें"
              : "Use Current GPS Location"}
          </span>
        </button>

        <a
          href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-xl border border-[#EEDCC0] dark:border-[#3A2E25] px-3 py-2 text-xs font-semibold text-saffron-700 dark:text-saffron-300"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Google Maps</span>
        </a>
      </div>

      {googleMapsApiKey ? (
        <div className="overflow-hidden rounded-2xl border border-[#EEDCC0] dark:border-[#3A2E25] h-44">
          <iframe
            title="Google Maps Location"
            className="w-full h-full border-0"
            loading="lazy"
            src={`https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(googleMapsApiKey)}&q=${lat},${lng}&zoom=15`}
          />
        </div>
      ) : (
        <div
          onClick={handleInteractiveMapClick}
          role="button"
          tabIndex={0}
          className="relative h-44 w-full cursor-crosshair overflow-hidden rounded-2xl border-2 border-dashed border-saffron-500/40 bg-[#F7EEDB] dark:bg-[#231B15] select-none"
        >
          {/* Decorative local street grid */}
          <svg className="absolute inset-0 h-full w-full opacity-45" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="mapgrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#C9AE82" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#mapgrid)" />
            <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#D69E5C" strokeWidth="3" strokeDasharray="6 4" />
            <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#D69E5C" strokeWidth="3" strokeDasharray="6 4" />
            <circle cx="50%" cy="50%" r="42" fill="#2E7D32" fillOpacity="0.08" stroke="#2E7D32" strokeDasharray="4 4" />
          </svg>

          {/* Kitchen Center Marker */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
            <div className="rounded-full bg-leaf-600 px-2 py-0.5 text-[10px] font-bold text-white shadow">
              {lang === "hi" ? "कृष्णा रसोई" : "Krishna Kitchen"}
            </div>
          </div>

          {/* Customer GPS Pin */}
          <div
            style={{ left: `${pinX}%`, top: `${pinY}%` }}
            className="absolute -translate-x-1/2 -translate-y-full pointer-events-none transition-all duration-200"
          >
            <div className="flex flex-col items-center">
              <div className="rounded-full bg-saffron-600 p-1.5 text-white shadow-lg ring-4 ring-saffron-500/30">
                <MapPin className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between rounded-xl bg-white/90 dark:bg-black/75 px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm">
            <span>
              📍 {lat.toFixed(4)}, {lng.toFixed(4)}
            </span>
            <span className={withinRadius ? "font-bold text-leaf-600" : "font-bold text-amber-600"}>
              {distanceKm} km ({withinRadius ? (lang === "hi" ? "डिलीवरी क्षेत्र में" : "In Delivery Zone") : lang === "hi" ? "पिकअप अनुशंसित" : "Outside Radius"})
            </span>
          </div>
        </div>
      )}

      {gpsStatus && (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-leaf-700 dark:text-leaf-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{gpsStatus}</span>
        </p>
      )}
    </div>
  );
}
