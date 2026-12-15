"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Package,
  Search,
  Store,
  Truck,
  Upload,
} from "lucide-react";
import { PrescriptionUploader } from "@/components/PrescriptionUploader";
import { usePharmacy } from "@/context/PharmacyContext";
import { getOrderStatusLabel } from "@/lib/i18n";
import { normalizeIndianPhone } from "@/lib/validation";
import { Order, OrderStatus } from "@/types/pharmacy";

function getStatusBadgeStyle(status: OrderStatus): string {
  switch (status) {
    case "PENDING_RX_VERIFICATION":
      return "border-amber-200 bg-amber-50 text-amber-900";
    case "CLARIFICATION_NEEDED":
      return "border-rose-200 bg-rose-50 text-rose-800";
    case "APPROVED":
      return "border-teal-200 bg-teal-50 text-teal-800";
    case "READY_FOR_PICKUP":
    case "DISPATCHED":
      return "border-sky-200 bg-sky-50 text-sky-900";
    case "COMPLETED":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "CANCELLED":
      return "border-slate-300 bg-slate-100 text-slate-700";
    default:
      return "border-slate-200 bg-slate-50 text-slate-800";
  }
}

function OrderCard({ order }: { order: Order }) {
  const { lang, reuploadPrescription, showToast } = usePharmacy();
  const [newRxFile, setNewRxFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const needsReupload = "CLARIFICATION_NEEDED";

  const handleReupload = async () => {
    if (!newRxFile) {
      setUploadError(
        lang === "hi"
          ? "कृपया पहले नया पर्चा चुनें।"
          : lang === "hinglish"
          ? "Kripya pehle naya parcha chunein."
          : "Please select a prescription file first."
      );
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      await reuploadPrescription(order.id, newRxFile);
      setNewRxFile(null);
      showToast(
        lang === "hi"
          ? "नया पर्चा अपलोड हो गया! फार्मासिस्ट जल्द जांच करेंगे।"
          : lang === "hinglish"
          ? "Naya parcha upload ho gaya! Pharmacist jaldi verify karenge."
          : "Updated prescription uploaded! Sent back for pharmacist verification.",
        "success"
      );
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not upload prescription."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-base font-bold text-slate-900">
              {order.id}
            </span>
            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeStyle(
                order.status
              )}`}
            >
              {getOrderStatusLabel(order.status, lang)}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {new Date(order.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
            <span>•</span>
            <span>{order.customerName}</span>
            <span>({order.customerPhone})</span>
          </p>
        </div>

        <div className="text-right">
          <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Total
          </span>
          <span className="text-lg font-bold text-teal-800">
            ₹{order.totalAmount.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Fulfillment Info */}
      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-700">
        <div className="inline-flex items-center gap-1.5 font-medium">
          {order.fulfillmentMode === "STORE_PICKUP" ? (
            <>
              <Store className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>Store Pickup: {order.pickupWindow}</span>
            </>
          ) : (
            <>
              <Truck className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>
                Local Delivery: {order.addressLine}, {order.landmark} (
                {order.pincode})
              </span>
            </>
          )}
        </div>

        {order.prescription && (
          <div className="inline-flex items-center gap-1.5 text-slate-600">
            <FileText className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Rx: {order.prescription.fileName}</span>
          </div>
        )}
      </div>

      {/* Pharmacist Note */}
      {order.pharmacistNote && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-800"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold">Pharmacist Note:</p>
            <p className="mt-0.5">{order.pharmacistNote}</p>
          </div>
        </div>
      )}

      {/* Re-upload Prescription Box (only when NEEDS_CLEARER_RX) */}
      {needsReupload && (
        <div className="mt-4 space-y-3 rounded-lg border border-rose-200 bg-rose-50/50 p-4">
          <p className="text-xs font-semibold text-rose-900">
            {lang === "hi"
              ? "कृपया डॉक्टर के पर्चे की साफ़ फोटो या PDF दोबारा अपलोड करें:"
              : lang === "hinglish"
              ? "Kripya doctor ke parche ki saaf photo ya PDF dobara upload karein:"
              : "Please upload a clearer photo or PDF of your doctor's prescription:"}
          </p>
          <PrescriptionUploader
            file={newRxFile}
            onFileChange={(f) => {
              setNewRxFile(f);
              if (f) setUploadError(null);
            }}
            required
            externalError={uploadError}
          />
          <button
            type="button"
            disabled={uploading || !newRxFile}
            onClick={handleReupload}
            className="touch-target inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>
              {uploading
                ? "Uploading..."
                : lang === "hi"
                ? "नया पर्चा सबमिट करें"
                : lang === "hinglish"
                ? "Naya Parcha Submit Karein"
                : "Submit Updated Prescription"}
            </span>
          </button>
        </div>
      )}

      {/* Ordered Items List */}
      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Items ({order.items.length})
        </p>
        <ul className="mt-2 space-y-1.5 text-sm">
          {order.items.map((item) => (
            <li
              key={`${order.id}-${item.medicineId}`}
              className="flex items-center justify-between gap-2 text-xs sm:text-sm"
            >
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-900">
                  {item.name} × {item.quantity}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    item.prescriptionType === "RX"
                      ? "bg-rose-50 text-rose-800"
                      : "bg-teal-50 text-teal-800"
                  }`}
                >
                  {item.prescriptionType}
                </span>
              </div>
              <span className="font-semibold text-slate-700">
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
  const { lang, t, orders } = usePharmacy();

  const initialQuery = searchParams.get("orderId") ?? "";
  const [query, setQuery] = useState(initialQuery);

  const matchingOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    const normalizedPhone = normalizeIndianPhone(q);

    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        (normalizedPhone.length >= 4 &&
          o.customerPhone.includes(normalizedPhone)) ||
        o.customerPhone.includes(q)
    );
  }, [orders, query]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.nav.medicines}</span>
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          {t.nav.trackOrder}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {lang === "hi"
            ? "अपने ऑर्डर की स्थिति देखने के लिए ऑर्डर आईडी (जैसे NMM-...) या 10 अंकों का मोबाइल नंबर दर्ज करें।"
            : lang === "hinglish"
            ? "Apne order ka status dekhne ke liye Order ID (jaise NMM-...) ya 10-digit mobile number daalein."
            : "Enter your Order ID (e.g. NMM-...) or 10-digit mobile number to check live order status."}
        </p>
      </div>

      {/* Search Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === "hi"
                ? "ऑर्डर आईडी या मोबाइल नंबर खोजें..."
                : lang === "hinglish"
                ? "Order ID ya Mobile Number likhein..."
                : "Search by Order ID or Mobile Number..."
            }
            className="touch-target w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700"
          />
        </div>
      </div>

      {/* Results */}
      {matchingOrders.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <Package
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            {lang === "hi"
              ? "कोई ऑर्डर नहीं मिला"
              : lang === "hinglish"
              ? "Koi order nahi mila"
              : "No orders found"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {query.trim()
              ? lang === "hi"
                ? "कृपया ऑर्डर आईडी या मोबाइल नंबर दोबारा जांचें।"
                : lang === "hinglish"
                ? "Kripya Order ID ya mobile number dobara check karein."
                : "Please double-check your Order ID or mobile number."
              : lang === "hi"
              ? "आपने अभी तक कोई ऑर्डर नहीं किया है।"
              : lang === "hinglish"
              ? "Aapne abhi tak koi order place nahi kiya hai."
              : "You haven't placed any orders yet."}
          </p>
          <Link
            href="/"
            className="touch-target mt-5 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{t.nav.medicines}</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {matchingOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Loading orders...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}