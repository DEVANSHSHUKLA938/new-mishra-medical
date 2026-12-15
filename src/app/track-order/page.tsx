"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  PackageSearch,
  Search,
  Store,
  Truck,
  Upload,
} from "lucide-react";
import { PrescriptionUploader } from "@/components/PrescriptionUploader";
import { usePharmacy } from "@/context/PharmacyContext";
import {
  getOrderStatusLabel,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
} from "@/lib/i18n";
import { normalizeIndianPhone } from "@/lib/validation";
import { Order, OrderStatus, PrescriptionMeta } from "@/types/pharmacy";

function getStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case "APPROVED":
    case "READY_FOR_PICKUP":
    case "DISPATCHED":
    case "COMPLETED":
      return "border-emerald-200 bg-emerald-50 text-emerald-900";
    case "CLARIFICATION_NEEDED":
      return "border-amber-300 bg-amber-50 text-amber-950";
    case "CANCELLED":
      return "border-red-200 bg-red-50 text-red-800";
    default:
      return "border-stone-200 bg-stone-100 text-stone-800";
  }
}

function OrderCard({ order }: { order: Order }) {
  const { language, dict, reuploadPrescription } = usePharmacy();
  const [replacementRx, setReplacementRx] = useState<{
    file: File;
    meta: PrescriptionMeta;
  } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  const handleReupload = async () => {
    if (!replacementRx) return;
    setIsUploading(true);
    setUploadMsg(null);
    try {
      await reuploadPrescription(
        order.id,
        replacementRx.file,
        replacementRx.meta
      );
      setReplacementRx(null);
      setUploadMsg("Updated prescription sent to our pharmacist.");
    } catch {
      setUploadMsg("Could not upload file. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <article className="rounded-3xl border border-[#e6e1d8] bg-white p-5 shadow-xs sm:p-6 space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e6e1d8]/80 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-base font-bold text-[#142220]">
              {order.id}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                order.status
              )}`}
            >
              {getOrderStatusLabel(order.status, language)}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#52615e]">
            <Clock className="h-3.5 w-3.5" />
            <span>
              {new Date(order.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#52615e]">
            Total Amount
          </p>
          <p className="text-lg font-bold text-[#142220]">
            ₹{order.totalAmount.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Fulfillment & Payment Grid */}
      <div className="grid gap-3 rounded-2xl border border-[#e6e1d8] bg-[#faf8f5] p-4 text-xs sm:grid-cols-2">
        <div className="flex items-start gap-2.5">
          {order.fulfillmentMode === "STORE_PICKUP" ? (
            <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5c52]" />
          ) : (
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5c52]" />
          )}
          <div>
            <p className="font-bold text-[#142220]">
              {order.fulfillmentMode === "STORE_PICKUP"
                ? "Store Counter Pickup"
                : "Local Home Delivery"}
            </p>
            <p className="mt-0.5 text-[#52615e]">
              {order.fulfillmentMode === "STORE_PICKUP"
                ? order.pickupWindow || "Ready at counter"
                : [order.addressLine, order.landmark, order.pincode]
                    .filter(Boolean)
                    .join(", ")}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5c52]" />
          <div>
            <p className="font-bold text-[#142220]">
              {getPaymentMethodLabel(order.paymentMethod, language)}
            </p>
            <p className="mt-0.5 font-semibold text-[#0f5c52]">
              {getPaymentStatusLabel(order.paymentStatus, language)}
            </p>
            {order.paymentReference && (
              <p className="mt-0.5 font-mono text-[11px] text-[#52615e]">
                Ref: {order.paymentReference}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Pharmacist Note */}
      {order.pharmacistNote && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs text-[#142220]">
          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5c52]" />
          <div>
            <p className="font-bold text-[#0f5c52]">
              {dict.track.pharmacistNoteLabel}
            </p>
            <p className="mt-0.5 leading-relaxed">{order.pharmacistNote}</p>
          </div>
        </div>
      )}

      {/* Re-upload Prescription Box when Clarification Needed */}
      {order.status === "CLARIFICATION_NEEDED" && (
        <div className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50/60 p-4">
          <div className="flex items-start gap-2 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p className="font-semibold">{dict.track.reuploadTitle}</p>
          </div>

          <PrescriptionUploader
            value={replacementRx}
            onChange={setReplacementRx}
          />

          <button
            type="button"
            disabled={!replacementRx || isUploading}
            onClick={handleReupload}
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#0f5c52] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0a423b] disabled:opacity-50 transition-colors"
          >
            <Upload className="h-4 w-4" />
            <span>
              {isUploading ? "Uploading..." : dict.track.reuploadBtn}
            </span>
          </button>
        </div>
      )}

      {uploadMsg && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0f5c52]">
          <CheckCircle2 className="h-4 w-4" />
          <span>{uploadMsg}</span>
        </p>
      )}

      {/* Items List */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#52615e]">
          Medicines ({order.items.length})
        </p>
        <ul className="mt-2 divide-y divide-[#e6e1d8]/70 text-sm">
          {order.items.map((item) => (
            <li
              key={item.medicineId}
              className="flex items-center justify-between py-2"
            >
              <span className="text-[#142220]">
                {item.name}{" "}
                <span className="text-xs text-[#52615e]">
                  × {item.quantity}
                </span>
              </span>
              <span className="font-semibold text-[#142220]">
                ₹{(item.mrp * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const { dict, orders, isHydrated } = usePharmacy();

  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setQuery(q);
      setSubmittedQuery(q);
    }
  }, [searchParams]);

  const matchingOrders = useMemo(() => {
    const trimmed = submittedQuery.trim();
    if (!trimmed) {
      return orders.slice(0, 5);
    }

    const upper = trimmed.toUpperCase();
    const normalizedPhone = normalizeIndianPhone(trimmed);

    return orders.filter(
      (order) =>
        order.id.toUpperCase().includes(upper) ||
        (normalizedPhone.length >= 6 &&
          order.customerPhone.includes(normalizedPhone))
    );
  }, [orders, submittedQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(query);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-rise">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#142220]">
          {dict.track.title}
        </h1>
        <p className="mt-1 text-sm text-[#52615e]">{dict.track.subtitle}</p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSearch}
        className="flex flex-col gap-2.5 rounded-2xl border border-[#e6e1d8] bg-white p-3.5 shadow-xs sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52615e]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.track.searchPlaceholder}
            className="touch-target w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] py-2.5 pl-10 pr-3.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15"
          />
        </div>
        <button
          type="submit"
          className="touch-target inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f5c52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a423b] transition-colors"
        >
          <PackageSearch className="h-4 w-4" />
          <span>{dict.track.searchBtn}</span>
        </button>
      </form>

      {/* Results */}
      {!isHydrated ? (
        <div className="h-56 animate-pulse rounded-3xl border border-[#e6e1d8] bg-white p-6" />
      ) : matchingOrders.length > 0 ? (
        <div className="space-y-4">
          {!submittedQuery.trim() && (
            <p className="text-xs font-semibold uppercase tracking-wider text-[#52615e]">
              Recent Orders on This Device
            </p>
          )}
          {matchingOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      ) : (
        <section className="rounded-3xl border border-dashed border-[#d8d1c5] bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-900/10 text-[#0f5c52]">
            <PackageSearch className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-serif text-xl font-bold text-[#142220]">
            {dict.track.noOrdersTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#52615e]">
            {dict.track.noOrdersText}
          </p>
          <Link
            href="/"
            className="touch-target mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0f5c52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a423b] transition-colors"
          >
            <span>{dict.nav.medicines}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="h-72 animate-pulse rounded-3xl border border-[#e6e1d8] bg-white p-6" />
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}