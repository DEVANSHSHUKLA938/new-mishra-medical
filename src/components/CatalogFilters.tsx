"use client";

import React from "react";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { VALID_CATEGORIES } from "@/lib/validation";
import { MedicineCategory, PrescriptionType } from "@/types/pharmacy";

interface CatalogFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  category: MedicineCategory | "ALL";
  onCategoryChange: (value: MedicineCategory | "ALL") => void;
  rxFilter: PrescriptionType | "ALL";
  onRxFilterChange: (value: PrescriptionType | "ALL") => void;
  resultCount: number;
  onReset: () => void;
}

export function CatalogFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  rxFilter,
  onRxFilterChange,
  resultCount,
  onReset,
}: CatalogFiltersProps) {
  const { dict } = usePharmacy();
  const hasActiveFilters =
    search.trim().length > 0 || category !== "ALL" || rxFilter !== "ALL";

  const rxOptions: { value: PrescriptionType | "ALL"; label: string }[] = [
    { value: "ALL", label: dict.catalog.allTypes },
    { value: "OTC", label: dict.catalog.otcOnly },
    { value: "RX", label: dict.catalog.rxOnly },
  ];

  return (
    <section
      aria-label="Filter medicines"
      className="rounded-2xl border border-[#e6e1d8] bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="grid gap-3.5 lg:grid-cols-12 lg:items-center">
        {/* Search Input */}
        <div className="relative lg:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52615e]" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={dict.catalog.searchPlaceholder}
            className="touch-target w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] py-2.5 pl-10 pr-9 text-sm text-[#142220] placeholder:text-[#52615e]/75 focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15 transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#52615e] hover:bg-stone-200/70 hover:text-[#142220]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Select */}
        <div className="relative lg:col-span-3">
          <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52615e]" />
          <select
            value={category}
            onChange={(e) =>
              onCategoryChange(e.target.value as MedicineCategory | "ALL")
            }
            aria-label={dict.catalog.allCategories}
            className="touch-target w-full appearance-none rounded-xl border border-[#e6e1d8] bg-[#faf8f5] py-2.5 pl-10 pr-8 text-sm font-medium text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15 transition-all"
          >
            <option value="ALL">{dict.catalog.allCategories}</option>
            {VALID_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* OTC / Rx Segmented Pills */}
        <div
          className="flex items-center gap-1 rounded-xl border border-[#e6e1d8] bg-[#faf8f5] p-1 lg:col-span-4"
          role="group"
          aria-label="Prescription type filter"
        >
          {rxOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onRxFilterChange(opt.value)}
              className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all ${
                rxFilter === opt.value
                  ? "bg-[#0f5c52] text-white shadow-xs"
                  : "text-[#52615e] hover:text-[#142220]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results count & Reset */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#e6e1d8]/70 pt-3 text-xs text-[#52615e]">
        <p className="font-medium">
          <span className="font-bold text-[#142220]">{resultCount}</span>{" "}
          {dict.catalog.resultsCount}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold text-[#0f5c52] hover:bg-emerald-900/10 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {dict.catalog.clearFilters}
          </button>
        )}
      </div>
    </section>
  );
}