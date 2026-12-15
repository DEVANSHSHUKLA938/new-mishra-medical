"use client";

import React from "react";
import { RotateCcw, Search } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { VALID_CATEGORIES } from "@/lib/validation";
import { MedicineCategory, PrescriptionType } from "@/types/pharmacy";

export type RxFilterValue = "ALL" | PrescriptionType;

interface CatalogFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: "ALL" | MedicineCategory;
  onCategoryChange: (value: "ALL" | MedicineCategory) => void;
  rxFilter: RxFilterValue;
  onRxFilterChange: (value: RxFilterValue) => void;
  totalResults: number;
  onClear: () => void;
}

export function CatalogFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  rxFilter,
  onRxFilterChange,
  totalResults,
  onClear,
}: CatalogFiltersProps) {
  const { t } = usePharmacy();

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "ALL" ||
    rxFilter !== "ALL";

  return (
    <section
      aria-label="Medicine catalog search and filters"
      className="rounded-xl border border-slate-200 bg-white p-4"
    >
      <div className="grid gap-3 md:grid-cols-12">
        {/* Search Input */}
        <div className="relative md:col-span-6">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.filters.searchPlaceholder}
            aria-label={t.filters.searchPlaceholder}
            className="touch-target w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700"
          />
        </div>

        {/* Category Select */}
        <div className="md:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) =>
              onCategoryChange(e.target.value as "ALL" | MedicineCategory)
            }
            aria-label={t.filters.allCategories}
            className="touch-target w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700"
          >
            <option value="ALL">{t.filters.allCategories}</option>
            {VALID_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Rx / OTC Filter */}
        <div className="md:col-span-3">
          <select
            value={rxFilter}
            onChange={(e) => onRxFilterChange(e.target.value as RxFilterValue)}
            aria-label={t.filters.allTypes}
            className="touch-target w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700"
          >
            <option value="ALL">{t.filters.allTypes}</option>
            <option value="OTC">{t.filters.otcOnly}</option>
            <option value="RX">{t.filters.rxOnly}</option>
          </select>
        </div>
      </div>

      {/* Results Count & Clear Button */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <p className="font-medium">
          <span className="font-bold text-slate-900">{totalResults}</span>{" "}
          {t.filters.showingCount}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-semibold text-teal-800 hover:bg-teal-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.filters.clearFilters}</span>
          </button>
        )}
      </div>
    </section>
  );
}