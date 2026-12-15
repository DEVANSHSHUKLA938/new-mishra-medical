"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  Phone,
  ShieldPlus,
  ShoppingBag,
  X,
} from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { usePharmacy } from "@/context/PharmacyContext";
import { Language } from "@/types/pharmacy";

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "hinglish", label: "Hinglish" },
  { code: "hi", label: "हिंदी" },
];

export function Navbar() {
  const pathname = usePathname();
  const { lang, setLang, t, cartCount } = usePharmacy();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t.nav.medicines },
    { href: "/request-medicine", label: t.nav.requestMedicine },
    { href: "/track-order", label: t.nav.trackOrder },
    { href: "/admin", label: t.nav.admin },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      {/* Top compact utility strip */}
      <div className="border-b border-slate-100 bg-teal-900 text-teal-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-medium">
              {lang === "hi"
                ? STORE_CONFIG.timingsHi
                : lang === "hinglish"
                ? STORE_CONFIG.timingsHinglish
                : STORE_CONFIG.timingsEn}
            </span>
          </div>
          <a
            href={`tel:${STORE_CONFIG.phoneDisplay.replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-1.5 font-medium text-white hover:underline"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{STORE_CONFIG.phoneDisplay}</span>
          </a>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 text-slate-900"
          onClick={() => setMobileMenuOpen(false)}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white">
            <ShieldPlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-bold leading-tight text-slate-900 sm:text-lg">
              {STORE_CONFIG.name}
            </p>
            <p className="hidden truncate text-xs text-slate-600 sm:block">
              {lang === "hi"
                ? STORE_CONFIG.taglineHi
                : lang === "hinglish"
                ? STORE_CONFIG.taglineHinglish
                : STORE_CONFIG.taglineEn}
            </p>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive(item.href)
                  ? "bg-teal-50 text-teal-800"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Controls: Language Switcher + Cart + Mobile Menu */}
        <div className="flex items-center gap-2">
          {/* 3-Way Language Switcher (Desktop & Tablet) */}
          <div
            role="group"
            aria-label="Language selector"
            className="hidden items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 sm:inline-flex"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLang(opt.code)}
                aria-pressed={lang === opt.code}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  lang === opt.code
                    ? "bg-teal-700 text-white"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Cart Button */}
          <Link
            href="/cart"
            onClick={() => setMobileMenuOpen(false)}
            className="touch-target relative inline-flex items-center gap-2 rounded-lg border border-teal-700 bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold text-teal-800">
              {cartCount}
            </span>
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="touch-target inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          {/* Mobile 3-Way Language Switcher */}
          <div className="mb-3 flex items-center justify-between gap-2 sm:hidden">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Language
            </span>
            <div
              role="group"
              aria-label="Language selector mobile"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  aria-pressed={lang === opt.code}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                    lang === opt.code
                      ? "bg-teal-700 text-white"
                      : "text-slate-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`touch-target flex items-center rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive(item.href)
                    ? "bg-teal-50 text-teal-800"
                    : "text-slate-800 hover:bg-slate-100"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}