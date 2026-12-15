"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ClipboardCheck,
  MapPin,
  MessageSquarePlus,
  PackageSearch,
  ShoppingBag,
} from "lucide-react";
import { CatalogFilters, RxFilterValue } from "@/components/CatalogFilters";
import { MedicineCard } from "@/components/MedicineCard";
import { STORE_CONFIG } from "@/config/store";
import { usePharmacy } from "@/context/PharmacyContext";
import { Medicine, MedicineCategory } from "@/types/pharmacy";

export default function HomePage() {
  const router = useRouter();
  const { lang, t, loading, medicines, cartCount, cartTotal } = usePharmacy();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "ALL" | MedicineCategory
  >("ALL");
  const [rxFilter, setRxFilter] = useState<RxFilterValue>("ALL");

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return medicines.filter((med) => {
      if (selectedCategory !== "ALL" && med.category !== selectedCategory) {
        return false;
      }
      if (rxFilter !== "ALL" && med.prescriptionType !== rxFilter) {
        return false;
      }
      if (!q) return true;
      return (
        med.name.toLowerCase().includes(q) ||
        med.salt.toLowerCase().includes(q) ||
        med.manufacturer.toLowerCase().includes(q) ||
        med.category.toLowerCase().includes(q)
      );
    });
  }, [medicines, searchQuery, selectedCategory, rxFilter]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setRxFilter("ALL");
  };

  const handleRequestAvailability = (medicine: Medicine) => {
    const params = new URLSearchParams({
      medicine: medicine.name,
      salt: medicine.salt,
    });
    router.push(`/request-medicine?${params.toString()}`);
  };

  return (
    <div className="space-y-6 pb-16 sm:pb-6">
      {/* Calm, Trustworthy Storefront Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <span className="inline-block rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
              {t.hero.badge}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t.hero.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {t.hero.subtitle}
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                href="/request-medicine"
                className="touch-target inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              >
                <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                <span>{t.hero.requestCta}</span>
              </Link>
              <Link
                href="/track-order"
                className="touch-target inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                <span>{t.hero.trackCta}</span>
              </Link>
            </div>
          </div>

          {/* Tier-1/2 Visitor & Store Pickup Info Box */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 lg:col-span-4">
            <div className="flex items-start gap-2.5">
              <MapPin
                className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {t.hero.visitorNoteTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {t.hero.visitorNoteBody}
                </p>
                <p className="mt-2.5 border-t border-slate-200 pt-2 text-xs font-medium text-slate-700">
                  {lang === "hi"
                    ? STORE_CONFIG.addressHi
                    : lang === "hinglish"
                    ? STORE_CONFIG.addressHinglish
                    : STORE_CONFIG.addressEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Controls */}
      <CatalogFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        rxFilter={rxFilter}
        onRxFilterChange={setRxFilter}
        totalResults={filteredMedicines.length}
        onClear={handleClearFilters}
      />

      {/* Medicine Catalog Grid */}
      {loading ? (
        <div
          aria-label="Loading medicines"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-60 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="h-5 w-28 rounded bg-slate-200" />
              <div className="mt-3 h-5 w-3/4 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
              <div className="mt-6 space-y-2">
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-3 w-5/6 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredMedicines.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <PackageSearch
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            {lang === "hi"
              ? "कोई दवा नहीं मिली"
              : lang === "hinglish"
              ? "Koi dawai nahi mili"
              : "No matching medicines found"}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            {lang === "hi"
              ? "यदि आपको कोई विशेष दवा चाहिए तो आप सीधे उपलब्धता पूछ सकते हैं।"
              : lang === "hinglish"
              ? "Agar aapko koi khaas dawai chahiye to aap seedha availability pooch sakte hain."
              : "Looking for a specific brand or rare medicine? Request it directly and our pharmacist will confirm availability."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleClearFilters}
              className="touch-target rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t.filters.clearFilters}
            </button>
            <Link
              href={
                searchQuery.trim()
                  ? `/request-medicine?medicine=${encodeURIComponent(
                      searchQuery.trim()
                    )}`
                  : "/request-medicine"
              }
              className="touch-target inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              <span>{t.hero.requestCta}</span>
            </Link>
          </div>
        </div>
      ) : (
        <section
          aria-label="Medicine list"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredMedicines.map((medicine) => (
            <MedicineCard
              key={medicine.id}
              medicine={medicine}
              onRequestAvailability={handleRequestAvailability}
            />
          ))}
        </section>
      )}

      {/* Mobile Sticky Cart Summary Bar */}
      {cartCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-teal-800 bg-teal-800 px-4 py-3 text-white shadow-lg sm:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-teal-100">
                  {cartCount} {cartCount === 1 ? "item" : "items"}
                </p>
                <p className="text-sm font-bold">₹{cartTotal.toFixed(2)}</p>
              </div>
            </div>
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-teal-900"
            >
              <span>{t.nav.cart}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}