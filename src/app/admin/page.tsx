"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Eye,
  FileText,
  IndianRupee,
  KeyRound,
  Lock,
  Package,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import {
  getOrderStatusLabel,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  getStockLabel,
} from "@/lib/i18n";
import { VALID_CATEGORIES } from "@/lib/validation";
import {
  AvailabilityRequest,
  MedicineCategory,
  Order,
  OrderStatus,
  PrescriptionType,
  StockStatus,
} from "@/types/pharmacy";

type AdminTab = "orders" | "inventory" | "requests";

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING_RX_VERIFICATION",
  "CLARIFICATION_NEEDED",
  "APPROVED",
  "READY_FOR_PICKUP",
  "DISPATCHED",
  "COMPLETED",
  "CANCELLED",
];

const STOCK_STATUSES: StockStatus[] = ["IN_STOCK", "LOW_STOCK", "ON_REQUEST"];

function PharmacistLockScreen({
  onUnlock,
}: {
  onUnlock: (pin: string) => boolean;
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!onUnlock(pin)) {
      setError("Incorrect pharmacist PIN. Please try again.");
      return;
    }
    setPin("");
  };

  return (
    <section className="mx-auto max-w-md animate-fade-rise rounded-3xl border border-[#e6e1d8] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-900/10 text-[#0f5c52]">
        <KeyRound className="h-6 w-6" />
      </div>

      <h1 className="mt-4 font-serif text-2xl font-bold text-[#142220]">
        Pharmacist Counter Access
      </h1>
      <p className="mt-1.5 text-sm text-[#52615e]">
        Enter your counter PIN to verify prescriptions, update order statuses,
        and manage store inventory.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#142220]">
            Counter PIN
          </label>
          <input
            type="password"
            inputMode="numeric"
            required
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter 4-digit PIN"
            className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-4 py-2.5 text-center font-mono text-lg tracking-[0.3em] text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15"
          />
          <p className="mt-1.5 text-[11px] text-[#52615e]">
            Default demo PIN: <span className="font-mono font-bold">2026</span>
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="touch-target flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f5c52] px-5 py-3 text-sm font-bold text-white hover:bg-[#0a423b] transition-colors"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Unlock Pharmacist Desk</span>
        </button>
      </form>
    </section>
  );
}

function OrderAdminRow({
  order,
  onViewRx,
}: {
  order: Order;
  onViewRx: (order: Order) => void;
}) {
  const { language, updateOrderStatus } = usePharmacy();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [note, setNote] = useState(order.pharmacistNote ?? "");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setStatus(order.status);
    setNote(order.pharmacistNote ?? "");
  }, [order.status, order.pharmacistNote]);

  const handleSave = () => {
    updateOrderStatus(order.id, status, note);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <article className="rounded-2xl border border-[#e6e1d8] bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e6e1d8]/80 pb-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-[#142220]">
              {order.id}
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#0f5c52]">
              {getOrderStatusLabel(order.status, language)}
            </span>
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#142220]">
              {getPaymentMethodLabel(order.paymentMethod, language)} •{" "}
              {getPaymentStatusLabel(order.paymentStatus, language)}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#52615e]">
            <strong className="text-[#142220]">{order.customerName}</strong> •{" "}
            <a
              href={`tel:+91${order.customerPhone}`}
              className="font-mono hover:text-[#0f5c52] hover:underline"
            >
              +91 {order.customerPhone}
            </a>{" "}
            •{" "}
            {new Date(order.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {order.prescription && (
            <button
              type="button"
              onClick={() => onViewRx(order)}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950 hover:bg-amber-100 transition-colors"
            >
              <Eye className="h-4 w-4" />
              <span>View Rx</span>
            </button>
          )}
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase text-[#52615e]">
              Total
            </p>
            <p className="text-base font-bold text-[#142220]">
              ₹{order.totalAmount.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Items & Fulfillment */}
      <div className="grid gap-3 text-xs sm:grid-cols-2">
        <div className="rounded-xl bg-[#faf8f5] p-3 border border-[#e6e1d8]/70">
          <p className="font-bold text-[#142220]">Medicines</p>
          <ul className="mt-1.5 space-y-1 text-[#52615e]">
            {order.items.map((item) => (
              <li key={item.medicineId} className="flex justify-between gap-2">
                <span>
                  {item.name} × {item.quantity}{" "}
                  {item.prescriptionType === "RX" && (
                    <strong className="text-amber-800">(Rx)</strong>
                  )}
                </span>
                <span className="font-semibold text-[#142220]">
                  ₹{(item.mrp * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-[#faf8f5] p-3 border border-[#e6e1d8]/70 space-y-1 text-[#52615e]">
          <p className="font-bold text-[#142220]">
            {order.fulfillmentMode === "STORE_PICKUP"
              ? "Store Counter Pickup"
              : "Local Home Delivery"}
          </p>
          <p>
            {order.fulfillmentMode === "STORE_PICKUP"
              ? order.pickupWindow || "Counter pickup"
              : [order.addressLine, order.landmark, order.pincode]
                  .filter(Boolean)
                  .join(", ")}
          </p>
          {order.paymentReference && (
            <p className="font-mono text-[11px] text-[#0f5c52]">
              Pay Ref: {order.paymentReference}
            </p>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="grid gap-3 pt-1 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-4">
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#52615e]">
            Order Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="touch-target mt-1 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3 py-2 text-xs font-semibold text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none"
          >
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {getOrderStatusLabel(st, language)}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-6">
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#52615e]">
            Note for Customer
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Ready at counter, or please upload a clearer Rx photo"
            className="touch-target mt-1 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3 py-2 text-xs text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={handleSave}
            className="touch-target flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0f5c52] px-4 py-2 text-xs font-bold text-white hover:bg-[#0a423b] transition-colors"
          >
            {saved ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Saved</span>
              </>
            ) : (
              <span>Update</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function AdminDashboardPage() {
  const {
    language,
    isHydrated,
    isPharmacistUnlocked,
    unlockPharmacist,
    lockPharmacist,
    orders,
    medicines,
    addMedicine,
    updateMedicineStock,
    resetCatalog,
    requests,
    updateRequestStatus,
    fetchPrescriptionBlob,
  } = usePharmacy();

  const [activeTab, setActiveTab] = useState<AdminTab>("orders");

  // Rx Preview Modal State
  const [rxModal, setRxModal] = useState<{
    orderId: string;
    fileName: string;
    mimeType: string;
    objectUrl: string;
  } | null>(null);
  const [rxError, setRxError] = useState<string | null>(null);

  // Add Medicine Form State
  const [medName, setMedName] = useState("");
  const [medSalt, setMedSalt] = useState("");
  const [medMaker, setMedMaker] = useState("");
  const [medCategory, setMedCategory] =
    useState<MedicineCategory>("Fever & Pain");
  const [medPack, setMedPack] = useState("");
  const [medMrp, setMedMrp] = useState("");
  const [medQty, setMedQty] = useState("20");
  const [medType, setMedType] = useState<PrescriptionType>("OTC");
  const [medNote, setMedNote] = useState("");
  const [medFeedback, setMedFeedback] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (rxModal?.objectUrl) {
        URL.revokeObjectURL(rxModal.objectUrl);
      }
    };
  }, [rxModal]);

  const handleOpenRx = async (order: Order) => {
    if (!order.prescription) return;
    setRxError(null);

    try {
      const blob = await fetchPrescriptionBlob(order.prescription.id);
      if (!blob) {
        setRxError(
          "Prescription file was not found in this browser's local storage."
        );
        return;
      }
      if (rxModal?.objectUrl) {
        URL.revokeObjectURL(rxModal.objectUrl);
      }
      const objectUrl = URL.createObjectURL(blob);
      setRxModal({
        orderId: order.id,
        fileName: order.prescription.fileName,
        mimeType: order.prescription.mimeType,
        objectUrl,
      });
    } catch {
      setRxError("Could not open prescription file.");
    }
  };

  const handleCloseRx = () => {
    if (rxModal?.objectUrl) {
      URL.revokeObjectURL(rxModal.objectUrl);
    }
    setRxModal(null);
  };

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    setMedFeedback(null);
    try {
      const qty = parseInt(medQty, 10) || 0;
      const stockStatus: StockStatus =
        qty === 0 ? "ON_REQUEST" : qty <= 5 ? "LOW_STOCK" : "IN_STOCK";

      addMedicine({
        name: medName,
        salt: medSalt,
        manufacturer: medMaker,
        category: medCategory,
        packSize: medPack,
        mrp: parseFloat(medMrp),
        stockQty: qty,
        stockStatus,
        prescriptionType: medType,
        usageNote: medNote || undefined,
      });

      setMedName("");
      setMedSalt("");
      setMedMaker("");
      setMedPack("");
      setMedMrp("");
      setMedQty("20");
      setMedNote("");
      setMedFeedback("Medicine added to store catalog.");
    } catch (err) {
      setMedFeedback(
        err instanceof Error ? err.message : "Could not add medicine."
      );
    }
  };

  const stats = useMemo(() => {
    const pendingRx = orders.filter(
      (o) =>
        o.status === "PENDING_RX_VERIFICATION" ||
        o.status === "CLARIFICATION_NEEDED"
    ).length;
    const paidRevenue = orders
      .filter((o) => o.paymentStatus === "PAID")
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const openRequests = requests.filter((r) => r.status === "OPEN").length;

    return {
      totalOrders: orders.length,
      pendingRx,
      paidRevenue,
      openRequests,
    };
  }, [orders, requests]);

  if (!isHydrated) {
    return (
      <div className="h-72 animate-pulse rounded-3xl border border-[#e6e1d8] bg-white p-6" />
    );
  }

  if (!isPharmacistUnlocked) {
    return <PharmacistLockScreen onUnlock={unlockPharmacist} />;
  }

  return (
    <div className="space-y-6 animate-fade-rise">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f5c52]">
            New Mishra Medical Store
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#142220]">
            Pharmacist Counter Desk
          </h1>
        </div>

        <button
          type="button"
          onClick={lockPharmacist}
          className="touch-target inline-flex items-center gap-2 rounded-xl border border-[#e6e1d8] bg-white px-4 py-2 text-xs font-bold text-[#142220] hover:bg-stone-100 transition-colors"
        >
          <Lock className="h-4 w-4 text-[#0f5c52]" />
          <span>Lock Counter</span>
        </button>
      </div>

      {/* KPI Cards */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e6e1d8] bg-white p-4">
          <p className="text-xs font-semibold text-[#52615e]">Total Orders</p>
          <p className="mt-1 font-serif text-2xl font-bold text-[#142220]">
            {stats.totalOrders}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
          <p className="text-xs font-semibold text-amber-900">
            Pending Rx Checks
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-amber-950">
            {stats.pendingRx}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <p className="flex items-center gap-1 text-xs font-semibold text-[#0f5c52]">
            <IndianRupee className="h-3.5 w-3.5" />
            Verified Paid Total
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-[#142220]">
            ₹{stats.paidRevenue.toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e6e1d8] bg-white p-4">
          <p className="text-xs font-semibold text-[#52615e]">
            Open Rare Requests
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-[#142220]">
            {stats.openRequests}
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e6e1d8] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`touch-target inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
            activeTab === "orders"
              ? "bg-[#0f5c52] text-white shadow-xs"
              : "bg-white text-[#52615e] border border-[#e6e1d8] hover:text-[#142220]"
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Orders &amp; Rx ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("inventory")}
          className={`touch-target inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
            activeTab === "inventory"
              ? "bg-[#0f5c52] text-white shadow-xs"
              : "bg-white text-[#52615e] border border-[#e6e1d8] hover:text-[#142220]"
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Inventory ({medicines.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("requests")}
          className={`touch-target inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
            activeTab === "requests"
              ? "bg-[#0f5c52] text-white shadow-xs"
              : "bg-white text-[#52615e] border border-[#e6e1d8] hover:text-[#142220]"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          <span>Rare Requests ({requests.length})</span>
        </button>
      </div>

      {rxError && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
        >
          <span>{rxError}</span>
          <button type="button" onClick={() => setRxError(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TAB 1: ORDERS */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#d8d1c5] bg-white p-10 text-center text-sm text-[#52615e]">
              No customer orders placed yet.
            </div>
          ) : (
            orders.map((order) => (
              <OrderAdminRow
                key={order.id}
                order={order}
                onViewRx={handleOpenRx}
              />
            ))
          )}
        </div>
      )}

      {/* TAB 2: INVENTORY */}
      {activeTab === "inventory" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddMedicine}
            className="rounded-3xl border border-[#e6e1d8] bg-white p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-bold text-[#142220]">
                Add New Medicine to Shelf
              </h2>
              <button
                type="button"
                onClick={resetCatalog}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6e1d8] px-3 py-1.5 text-xs font-semibold text-[#52615e] hover:bg-stone-100 hover:text-[#142220]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Default Catalog</span>
              </button>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              <input
                type="text"
                required
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="Medicine Name *"
                className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2 text-sm text-[#142220]"
              />
              <input
                type="text"
                required
                value={medSalt}
                onChange={(e) => setMedSalt(e.target.value)}
                placeholder="Active Salt / Composition *"
                className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2 text-sm text-[#142220]"
              />
              <input
                type="text"
                required
                value={medMaker}
                onChange={(e) => setMedMaker(e.target.value)}
                placeholder="Manufacturer *"
                className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2 text-sm text-[#142220]"
              />
              <select
                value={medCategory}
                onChange={(e) =>
                  setMedCategory(e.target.value as MedicineCategory)
                }
                className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2 text-sm text-[#142220]"
              >
                {VALID_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={medPack}
                onChange={(e) => setMedPack(e.target.value)}
                placeholder="Pack Size (e.g. Strip of 10) *"
                className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2 text-sm text-[#142220]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.01"
                  required
                  value={medMrp}
                  onChange={(e) => setMedMrp(e.target.value)}
                  placeholder="MRP (₹) *"
                  className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3 py-2 text-sm text-[#142220]"
                />
                <input
                  type="number"
                  required
                  value={medQty}
                  onChange={(e) => setMedQty(e.target.value)}
                  placeholder="Qty *"
                  className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3 py-2 text-sm text-[#142220]"
                />
              </div>
              <select
                value={medType}
                onChange={(e) => setMedType(e.target.value as PrescriptionType)}
                className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2 text-sm text-[#142220]"
              >
                <option value="OTC">OTC (No Prescription)</option>
                <option value="RX">Rx (Prescription Required)</option>
              </select>
              <input
                type="text"
                value={medNote}
                onChange={(e) => setMedNote(e.target.value)}
                placeholder="Short usage note (optional)"
                className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2 text-sm text-[#142220] sm:col-span-2"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {medFeedback ? (
                <p className="text-xs font-semibold text-[#0f5c52]">
                  {medFeedback}
                </p>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-[#0f5c52] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0a423b] transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Add Medicine</span>
              </button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-3xl border border-[#e6e1d8] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e6e1d8] bg-[#faf8f5] text-[11px] uppercase tracking-wider text-[#52615e]">
                <tr>
                  <th className="px-4 py-3">Medicine</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">MRP</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Stock Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6e1d8]/70">
                {medicines.map((med) => (
                  <tr key={med.id} className="hover:bg-[#faf8f5]/60">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#142220]">{med.name}</p>
                      <p className="text-[11px] text-[#52615e]">{med.salt}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {med.prescriptionType}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#142220]">
                      ₹{med.mrp.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        value={med.stockQty}
                        onChange={(e) =>
                          updateMedicineStock(
                            med.id,
                            parseInt(e.target.value, 10) || 0,
                            med.stockStatus
                          )
                        }
                        className="w-20 rounded-lg border border-[#e6e1d8] bg-[#faf8f5] px-2 py-1 text-xs font-semibold text-[#142220]"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={med.stockStatus}
                        onChange={(e) =>
                          updateMedicineStock(
                            med.id,
                            med.stockQty,
                            e.target.value as StockStatus
                          )
                        }
                        className="rounded-lg border border-[#e6e1d8] bg-[#faf8f5] px-2.5 py-1 text-xs font-semibold text-[#142220]"
                      >
                        {STOCK_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {getStockLabel(st, language)}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: RARE REQUESTS */}
      {activeTab === "requests" && (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#d8d1c5] bg-white p-10 text-center text-sm text-[#52615e]">
              No rare medicine requests yet.
            </div>
          ) : (
            requests.map((req: AvailabilityRequest) => (
              <article
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e6e1d8] bg-white p-5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0f5c52]">
                      {req.id}
                    </span>
                    <span className="text-sm font-bold text-[#142220]">
                      {req.medicineName}
                    </span>
                    {req.saltOrStrength && (
                      <span className="text-xs text-[#52615e]">
                        ({req.saltOrStrength})
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#52615e]">
                    {req.customerName} •{" "}
                    <a
                      href={`tel:+91${req.customerPhone}`}
                      className="inline-flex items-center gap-1 font-mono font-semibold text-[#0f5c52] hover:underline"
                    >
                      <Phone className="h-3 w-3" />
                      +91 {req.customerPhone}
                    </a>
                    {req.visitorCity ? ` • ${req.visitorCity}` : ""}
                  </p>
                  {req.notes && (
                    <p className="text-xs text-[#52615e]">Note: {req.notes}</p>
                  )}
                </div>

                <select
                  value={req.status}
                  onChange={(e) =>
                    updateRequestStatus(
                      req.id,
                      e.target.value as AvailabilityRequest["status"]
                    )
                  }
                  className="touch-target rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3 py-2 text-xs font-bold text-[#142220]"
                >
                  <option value="OPEN">Open</option>
                  <option value="CONTACTED">Contacted Customer</option>
                  <option value="FULFILLED">Fulfilled</option>
                </select>
              </article>
            ))
          )}
        </div>
      )}

      {/* Rx Preview Modal */}
      {rxModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Prescription Viewer"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e6e1d8] px-5 py-3.5">
              <div>
                <p className="font-mono text-xs font-bold text-[#0f5c52]">
                  {rxModal.orderId}
                </p>
                <p className="text-sm font-bold text-[#142220] truncate">
                  {rxModal.fileName}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseRx}
                aria-label="Close modal"
                className="rounded-xl border border-[#e6e1d8] p-2 text-[#142220] hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[75vh] overflow-auto bg-[#faf8f5] p-4 flex items-center justify-center">
              {rxModal.mimeType === "application/pdf" ? (
                <iframe
                  src={rxModal.objectUrl}
                  title="Prescription PDF"
                  className="h-[65vh] w-full rounded-xl border border-[#e6e1d8] bg-white"
                />
              ) : (
                <img
                  src={rxModal.objectUrl}
                  alt="Uploaded prescription"
                  className="max-h-[68vh] rounded-xl border border-[#e6e1d8] object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}