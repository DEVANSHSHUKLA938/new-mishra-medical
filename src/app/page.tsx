"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { CatalogFilters } from "@/components/CatalogFilters";
import { MedicineCard } from "@/components/MedicineCard";
import { usePharmacy } from "@/context/PharmacyContext";
import { MedicineCategory, PrescriptionType } from "@/types/pharmacy";

export default function HomePage() {
  const { dict, medicines, isHydrated } = usePharmacy();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<MedicineCategory | "ALL">("ALL");
  const [rxFilter, setRxFilter] = useState<PrescriptionType | "ALL">("ALL");

  const filteredMedicines = useMemo(() => {
    const query = search.trim().toLowerCase();

    return medicines.filter((med) => {
      if (category !== "ALL" && med.category !== category) {
        return false;
      }
      if (rxFilter !== "ALL" && med.prescriptionType !== rxFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        med.name.toLowerCase().includes(query) ||
        med.salt.toLowerCase().includes(query) ||
        med.manufacturer.toLowerCase().includes(query) ||
        med.category.toLowerCase().includes(query)
      );
    });
  }, [medicines, search, category, rxFilter]);

  const handleResetFilters = () => {
    setSearch("");
    setCategory("ALL");
    setRxFilter("ALL");
  };

  return (
    <div className="space-y-8 animate-fade-rise">
      {/* Bento Hero Section */}
      <section className="grid gap-4 lg:grid-cols-12">
        {/* Main Editorial Card */}
        <div className="relative overflow-hidden rounded-3xl border border-[#e6e1d8] bg-white p-6 shadow-xs sm:p-8 lg:col-span-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-emerald-900/5 blur-2xl" />

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#0f5c52]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {dict.hero.eyebrow}
          </span>

          <h1 className="mt-4 max-w-2xl font-serif text-3xl font-bold leading-tight tracking-tight text-[#142220] sm:text-4xl">
            {dict.hero.title}
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#52615e] sm:text-base">
            {dict.hero.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/request-medicine"
              className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#0f5c52] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0a423b] active:scale-[0.98]"
            >
              <span>{dict.hero.ctaRequest}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/track-order"
              className="touch-target inline-flex items-center gap-2 rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-5 py-2.5 text-sm font-semibold text-[#142220] transition-colors hover:border-[#0f5c52]/40 hover:bg-white"
            >
              <PackageSearch className="h-4 w-4 text-[#0f5c52]" />
              <span>{dict.hero.ctaTrack}</span>
            </Link>
          </div>
        </div>

        {/* Right Side Bento Stack */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          {/* Visitor / Location Card */}
          <div className="flex-1 rounded-3xl border border-[#e6e1d8] bg-[#0f5c52] p-6 text-white shadow-xs">
            <div className="flex items-center gap-2 text-emerald-200">
              <MapPin className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                {dict.hero.visitorTitle}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-emerald-50/95">
              {dict.hero.visitorText}
            </p>
            <p className="mt-4 border-t border-emerald-800/80 pt-3 text-xs font-medium text-emerald-200">
              Main Market Road, Near Hospital Chowk
            </p>
          </div>

          {/* Quick Trust Strip */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#e6e1d8] bg-white p-4">
              <CheckCircle2 className="h-4 w-4 text-[#0f5c52]" />
              <p className="mt-2 text-xs font-bold text-[#142220]">
                Batch Checked
              </p>
              <p className="mt-0.5 text-[11px] text-[#52615e]">
                Authorized stockists only
              </p>
            </div>
            <div className="rounded-2xl border border-[#e6e1d8] bg-white p-4">
              <Truck className="h-4 w-4 text-[#0f5c52]" />
              <p className="mt-2 text-xs font-bold text-[#142220]">
                Pickup &amp; Local
              </p>
              <p className="mt-0.5 text-[11px] text-[#52615e]">
                Free delivery above ₹499
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <CatalogFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        rxFilter={rxFilter}
        onRxFilterChange={setRxFilter}
        resultCount={isHydrated ? filteredMedicines.length : 0}
        onReset={handleResetFilters}
      />

      {/* Medicine Grid */}
      {!isHydrated ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-2xl border border-[#e6e1d8] bg-white/80 p-5"
            />
          ))}
        </div>
      ) : filteredMedicines.length > 0 ? (
        <section
          aria-label="Medicine catalog"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredMedicines.map((medicine) => (
            <MedicineCard key={medicine.id} medicine={medicine} />
          ))}
        </section>
      ) : (
        <section className="rounded-3xl border border-dashed border-[#d8d1c5] bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-900/10 text-[#0f5c52]">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-serif text-xl font-bold text-[#142220]">
            {dict.catalog.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#52615e]">
            {dict.catalog.emptySubtitle}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={
                search.trim()
                  ? `/request-medicine?medicine=${encodeURIComponent(search.trim())}`
                  : "/request-medicine"
              }
              className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#0f5c52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a423b] transition-colors"
            >
              {dict.hero.ctaRequest}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleResetFilters}
              className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-4 py-2.5 text-sm font-semibold text-[#142220] hover:bg-stone-100 transition-colors"
            >
              {dict.catalog.clearFilters}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}