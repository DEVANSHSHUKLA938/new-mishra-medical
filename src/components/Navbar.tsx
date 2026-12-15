"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  Menu,
  Phone,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { Language } from "@/types/pharmacy";

const LANGUAGE_OPTIONS: { code: Language; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "hinglish", label: "Hinglish" },
  { code: "hi", label: "हिंदी" },
];

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, dict, cartCount, isHydrated } = usePharmacy();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: dict.nav.medicines },
    { href: "/request-medicine", label: dict.nav.requestMedicine },
    { href: "/track-order", label: dict.nav.trackOrder },
    { href: "/admin", label: dict.nav.admin },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#e6e1d8] glass-surface">
      {/* Top utility strip */}
      <div className="bg-[#0f5c52] text-emerald-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Clock className="h-3.5 w-3.5 text-emerald-200" />
              {dict.store.openHours}
            </span>
            <span className="hidden items-center gap-1.5 text-emerald-100/90 sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-200" />
              {dict.store.pharmacistBadge}
            </span>
          </div>
          <a
            href="tel:+919839042155"
            className="inline-flex items-center gap-1.5 font-semibold tracking-wide text-white hover:text-emerald-200 transition-colors"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>+91 98390 42155</span>
          </a>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f5c52] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <span className="font-serif text-lg font-bold tracking-tight">
              NM
            </span>
          </div>
          <div className="leading-tight">
            <p className="font-serif text-base font-bold tracking-tight text-[#142220] sm:text-lg">
              {dict.store.name}
            </p>
            <p className="text-[11px] font-medium text-[#52615e]">
              {dict.store.tagline}
            </p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-emerald-900/10 text-[#0f5c52] font-semibold"
                    : "text-[#52615e] hover:bg-stone-100 hover:text-[#142220]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Language + Cart + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <div
            className="hidden items-center rounded-full border border-[#e6e1d8] bg-white p-0.5 sm:flex"
            role="group"
            aria-label="Language switcher"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all ${
                  language === opt.code
                    ? "bg-[#0f5c52] text-white shadow-xs"
                    : "text-[#52615e] hover:text-[#142220]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Link
            href="/cart"
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#142220] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#0f5c52] active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">{dict.nav.cart}</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-400/20 px-1.5 text-xs font-bold text-emerald-200">
              {isHydrated ? cartCount : 0}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="touch-target inline-flex items-center justify-center rounded-xl border border-[#e6e1d8] bg-white p-2 text-[#142220] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e6e1d8] bg-white px-4 py-4 md:hidden animate-fade-rise">
          <div className="mb-3 flex items-center gap-1.5 rounded-xl bg-stone-100 p-1">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                  language === opt.code
                    ? "bg-[#0f5c52] text-white shadow-xs"
                    : "text-[#52615e]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`touch-target flex items-center rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-emerald-900/10 text-[#0f5c52] font-semibold"
                      : "text-[#142220] hover:bg-stone-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}