"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Database, Lang, MenuItem, ThemeMode, User } from "@/lib/types";

export interface CartItem {
  menuItemId: string;
  nameEn: string;
  nameHi: string;
  price: number;
  quantity: number;
  image: string;
}

interface ToastMsg {
  id: string;
  text: string;
  tone: "success" | "error" | "info";
}

interface AppContextValue {
  db: Database | null;
  loading: boolean;
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  currentUser: User | null;
  setCurrentUser: (u: User | null) => void;
  staffUser: User | null;
  setStaffUser: (u: User | null) => void;
  cart: CartItem[];
  addToCart: (item: MenuItem, qty?: number) => void;
  updateCartQty: (menuItemId: string, delta: number) => void;
  clearCart: () => void;
  refreshState: () => Promise<void>;
  toast: (text: string, tone?: "success" | "error" | "info") => void;
  toasts: ToastMsg[];
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<Database | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [staffUser, setStaffUserState] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const toast = useCallback((text: string, tone: "success" | "error" | "info" = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshState = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return;
      const data: Database = await res.json();
      setDb(data);

      setCurrentUserState((prev) => {
        if (!prev) return null;
        const fresh = data.users.find((u) => u.id === prev.id);
        return fresh || prev;
      });
    } catch {
      // ignore transient network glitches
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("ktc_lang") as Lang | null;
      if (savedLang === "en" || savedLang === "hi") setLangState(savedLang);

      const savedTheme = localStorage.getItem("ktc_theme") as ThemeMode | null;
      if (savedTheme === "light" || savedTheme === "dark") setThemeState(savedTheme);

      const savedUser = localStorage.getItem("ktc_user");
      if (savedUser) setCurrentUserState(JSON.parse(savedUser));

      const savedStaff = localStorage.getItem("ktc_staff");
      if (savedStaff) setStaffUserState(JSON.parse(savedStaff));

      const savedCart = localStorage.getItem("ktc_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
    } catch {
      // ignore
    }

    refreshState();
    const interval = setInterval(refreshState, 4000);
    return () => clearInterval(interval);
  }, [refreshState]);

  useEffect(() => {
    if (!db) return;
    const savedTheme = localStorage.getItem("ktc_theme");
    const effectiveTheme =
      !db.settings.darkModeEnabled
        ? "light"
        : savedTheme === "light" || savedTheme === "dark"
        ? savedTheme
        : db.settings.defaultTheme;
    setThemeState(effectiveTheme);
  }, [db]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("ktc_lang", l);
  };
  const toggleLang = () => setLang(lang === "en" ? "hi" : "en");

  const setTheme = (t: ThemeMode) => {
    if (db && !db.settings.darkModeEnabled && t === "dark") {
      toast(lang === "hi" ? "एडमिन द्वारा डार्क मोड बंद है" : "Dark Mode is disabled by Owner Admin", "info");
      return;
    }
    setThemeState(t);
    localStorage.setItem("ktc_theme", t);
  };
  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const setCurrentUser = (u: User | null) => {
    setCurrentUserState(u);
    if (u) localStorage.setItem("ktc_user", JSON.stringify(u));
    else localStorage.removeItem("ktc_user");
  };

  const setStaffUser = (u: User | null) => {
    setStaffUserState(u);
    if (u) localStorage.setItem("ktc_staff", JSON.stringify(u));
    else localStorage.removeItem("ktc_staff");
  };

  const persistCart = (next: CartItem[]) => {
    setCart(next);
    localStorage.setItem("ktc_cart", JSON.stringify(next));
  };

  const addToCart = (item: MenuItem, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.menuItemId === item.id);
      let next: CartItem[];
      if (idx >= 0) {
        next = prev.map((c, i) => (i === idx ? { ...c, quantity: c.quantity + qty } : c));
      } else {
        next = [
          ...prev,
          {
            menuItemId: item.id,
            nameEn: item.nameEn,
            nameHi: item.nameHi,
            price: item.price,
            quantity: qty,
            image: item.image,
          },
        ];
      }
      localStorage.setItem("ktc_cart", JSON.stringify(next));
      return next;
    });
  };

  const updateCartQty = (menuItemId: string, delta: number) => {
    setCart((prev) => {
      const next = prev
        .map((c) => (c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0);
      localStorage.setItem("ktc_cart", JSON.stringify(next));
      return next;
    });
  };

  const clearCart = () => persistCart([]);

  return (
    <AppContext.Provider
      value={{
        db,
        loading,
        lang,
        setLang,
        toggleLang,
        theme,
        setTheme,
        toggleTheme,
        currentUser,
        setCurrentUser,
        staffUser,
        setStaffUser,
        cart,
        addToCart,
        updateCartQty,
        clearCart,
        refreshState,
        toast,
        toasts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
