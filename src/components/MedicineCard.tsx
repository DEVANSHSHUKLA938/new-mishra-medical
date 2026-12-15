"use client";

import React from "react";
import Link from "next/link";
import {
  FileCheck2,
  Minus,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { getStockLabel } from "@/lib/i18n";
import { Medicine } from "@/types/pharmacy";

interface MedicineCardProps {
  medicine: Medicine;
}

export function MedicineCard({ medicine }: MedicineCardProps) {
  const { language, dict, cart, addToCart, updateCartQty } = usePharmacy();

  const cartItem = cart.find((item) => item.medicineId === medicine.id);
  const isRx = medicine.prescriptionType === "RX";
  const isOnRequest =
    medicine.stockStatus === "ON_REQUEST" || medicine.stockQty <= 0;

  const stockBadgeStyle =
    medicine.stockStatus === "IN_STOCK"
      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
      : medicine.stockStatus === "LOW_STOCK"
        ? "bg-amber-50 text-amber-800 border-amber-200"
        : "bg-stone-100 text-stone-700 border-stone-200";

  return (
    <article className="apothecary-card flex flex-col justify-between rounded-2xl p-5">
      <div>
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              isRx
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {isRx ? (
              <FileCheck2 className="h-3 w-3" />
            ) : (
              <ShieldCheck className="h-3 w-3" />
            )}
            {isRx ? dict.catalog.rxBadge : dict.catalog.otcBadge}
          </span>

          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stockBadgeStyle}`}
          >
            {getStockLabel(medicine.stockStatus, language)}
          </span>
        </div>

        {/* Name & Category */}
        <div className="mt-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52615e]">
            {medicine.category}
          </p>
          <h3 className="mt-0.5 font-serif text-lg font-bold leading-snug text-[#142220]">
            {medicine.name}
          </h3>
        </div>

        {/* Metadata */}
        <dl className="mt-3 space-y-1.5 text-xs text-[#52615e]">
          <div className="flex gap-1.5">
            <dt className="shrink-0 font-semibold text-[#142220]">
              {dict.catalog.saltLabel}:
            </dt>
            <dd className="line-clamp-2">{medicine.salt}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="shrink-0 font-semibold text-[#142220]">
              {dict.catalog.brandLabel}:
            </dt>
            <dd className="truncate">{medicine.manufacturer}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="shrink-0 font-semibold text-[#142220]">
              {dict.catalog.packLabel}:
            </dt>
            <dd>{medicine.packSize}</dd>
          </div>
        </dl>

        {medicine.usageNote && (
          <p className="mt-3 rounded-xl bg-[#faf8f5] px-3 py-2 text-xs leading-relaxed text-[#52615e] border border-[#e6e1d8]/70">
            {medicine.usageNote}
          </p>
        )}
      </div>

      {/* Price & Action Footer */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#e6e1d8]/80 pt-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#52615e]">
            MRP
          </p>
          <p className="text-lg font-bold tracking-tight text-[#142220]">
            ₹{medicine.mrp.toFixed(2)}
          </p>
        </div>

        {isOnRequest ? (
          <Link
            href={`/request-medicine?medicine=${encodeURIComponent(medicine.name)}`}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-[#0f5c52] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f5c52] hover:bg-[#0f5c52] hover:text-white transition-colors"
          >
            <Send className="h-3.5 w-3.5" />
            {dict.catalog.requestInstead}
          </Link>
        ) : cartItem ? (
          <div className="inline-flex items-center gap-1 rounded-xl border border-[#0f5c52]/30 bg-emerald-50/70 p-1">
            <button
              type="button"
              onClick={() =>
                updateCartQty(medicine.id, cartItem.quantity - 1)
              }
              aria-label={`Decrease quantity of ${medicine.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0f5c52] shadow-2xs hover:bg-[#0f5c52] hover:text-white transition-colors"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-7 text-center text-sm font-bold text-[#142220]">
              {cartItem.quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                updateCartQty(medicine.id, cartItem.quantity + 1)
              }
              aria-label={`Increase quantity of ${medicine.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f5c52] text-white shadow-2xs hover:bg-[#0a423b] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => addToCart(medicine)}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-[#0f5c52] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#0a423b] active:scale-[0.98]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {dict.catalog.addToCart}
          </button>
        )}
      </div>
    </article>
  );
}