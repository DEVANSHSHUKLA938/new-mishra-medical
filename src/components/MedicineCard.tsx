"use client";

import React from "react";
import {
  FileText,
  MessageSquarePlus,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { getStockLabel } from "@/lib/i18n";
import { Medicine } from "@/types/pharmacy";

interface MedicineCardProps {
  medicine: Medicine;
  onRequestAvailability: (medicine: Medicine) => void;
}

export function MedicineCard({
  medicine,
  onRequestAvailability,
}: MedicineCardProps) {
  const { lang, t, cart, addToCart, updateCartQty } = usePharmacy();

  const cartItem = cart.find((item) => item.medicineId === medicine.id);
  const qtyInCart = cartItem?.quantity ?? 0;

  const isRx = medicine.prescriptionType === "RX";
  const isOnRequest = medicine.stockStatus === "ON_REQUEST";

  const stockBadgeClass =
    medicine.stockStatus === "IN_STOCK"
      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
      : medicine.stockStatus === "LOW_STOCK"
      ? "bg-amber-50 text-amber-900 border-amber-200"
      : "bg-slate-100 text-slate-700 border-slate-300";

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300">
      <div>
        {/* Top Badges Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${
              isRx
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-teal-200 bg-teal-50 text-teal-800"
            }`}
          >
            {isRx ? (
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isRx ? t.card.rxBadge : t.card.otcBadge}
          </span>

          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${stockBadgeClass}`}
          >
            {getStockLabel(medicine.stockStatus, lang)}
          </span>
        </div>

        {/* Medicine Name & Category */}
        <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">
          {medicine.name}
        </h3>
        <p className="mt-0.5 text-xs font-medium text-teal-700">
          {medicine.category}
        </p>

        {/* Salt, Brand, Pack Details */}
        <dl className="mt-3 space-y-1.5 text-xs text-slate-600">
          <div>
            <dt className="inline font-semibold text-slate-800">
              {t.card.saltLabel}:{" "}
            </dt>
            <dd className="inline">{medicine.salt}</dd>
          </div>
          <div>
            <dt className="inline font-semibold text-slate-800">
              {t.card.brandLabel}:{" "}
            </dt>
            <dd className="inline">{medicine.manufacturer}</dd>
          </div>
          <div>
            <dt className="inline font-semibold text-slate-800">
              {t.card.packLabel}:{" "}
            </dt>
            <dd className="inline">{medicine.packSize}</dd>
          </div>
        </dl>

        {medicine.usageNote && (
          <p className="mt-2.5 border-t border-slate-100 pt-2 text-xs leading-relaxed text-slate-500">
            {medicine.usageNote}
          </p>
        )}
      </div>

      {/* Price & Action Row */}
      <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
        <div>
          <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-500">
            MRP
          </span>
          <span className="text-lg font-bold text-slate-900">
            ₹{medicine.mrp.toFixed(2)}
          </span>
        </div>

        {isOnRequest ? (
          <button
            type="button"
            onClick={() => onRequestAvailability(medicine)}
            className="touch-target inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <span>{t.card.requestAvailability}</span>
          </button>
        ) : qtyInCart > 0 ? (
          <div className="inline-flex items-center rounded-lg border border-teal-700 bg-teal-50">
            <button
              type="button"
              onClick={() => updateCartQty(medicine.id, qtyInCart - 1)}
              aria-label={`Decrease quantity of ${medicine.name}`}
              className="touch-target inline-flex items-center justify-center px-2.5 text-teal-900 hover:bg-teal-100"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-8 text-center text-sm font-bold text-teal-950">
              {qtyInCart}
            </span>
            <button
              type="button"
              onClick={() => updateCartQty(medicine.id, qtyInCart + 1)}
              aria-label={`Increase quantity of ${medicine.name}`}
              className="touch-target inline-flex items-center justify-center px-2.5 text-teal-900 hover:bg-teal-100"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => addToCart(medicine.id, 1)}
            className="touch-target inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span>{t.card.addToCart}</span>
          </button>
        )}
      </div>
    </article>
  );
}