"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ClipboardList,
  Eye,
  FileText,
  MessageSquare,
  Package,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { getOrderStatusLabel, getStockLabel } from "@/lib/i18n";
import { pharmacyRepository } from "@/lib/repository";
import { VALID_CATEGORIES } from "@/lib/validation";
import {
  MedicineCategory,
  Order,
  OrderStatus,
  PrescriptionType,
  StockStatus,
} from "@/types/pharmacy";

type AdminTab = "ORDERS" | "INVENTORY" | "REQUESTS";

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

export default function AdminPage() {
  const {
    lang,
    t,
    orders,
    medicines,
    requests,
    updateOrderStatus,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    resetCatalog,
    showToast,
  } = usePharmacy();

  const [activeTab, setActiveTab] = useState<AdminTab>("ORDERS");

  // Order note drafts per order ID
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Prescription preview modal state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMime, setPreviewMime] = useState<string>("");
  const [previewName, setPreviewName] = useState<string>("");

  // Add Medicine form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [medName, setMedName] = useState("");
  const [medSalt, setMedSalt] = useState("");
  const [medBrand, setMedBrand] = useState("");
  const [medCategory, setMedCategory] = useState<MedicineCategory>(
    VALID_CATEGORIES[0]
  );
  const [medPackSize, setMedPackSize] = useState("Strip of 10 tablets");
  const [medMrp, setMedMrp] = useState("");
  const [medStockStatus, setMedStockStatus] = useState<StockStatus>("IN_STOCK");
  const [medStockQty, setMedStockQty] = useState("20");
  const [medRxType, setMedRxType] = useState<PrescriptionType>("OTC");
  const [medNote, setMedNote] = useState("");
  const [addingMed, setAddingMed] = useState(false);

  const pendingRxCount = orders.filter(
    (o) => o.status === "PENDING_RX_VERIFICATION"
  ).length;

  const handleOpenPrescription = async (order: Order) => {
    if (!order.prescription) return;
    const blob = await pharmacyRepository.getPrescriptionFileBlob(
      order.prescription.id
    );
    if (!blob) {
      showToast("Prescription file not found in local storage.", "error");
      return;
    }
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    setPreviewMime(order.prescription.mimeType);
    setPreviewName(order.prescription.fileName);
  };

  const handleClosePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreviewMime("");
    setPreviewName("");
  };

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    const note = noteDrafts[order.id] ?? order.pharmacistNote ?? "";
    try {
      await updateOrderStatus(order.id, nextStatus, note);
      showToast(`Order ${order.id} updated`, "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update order",
        "error"
      );
    }
  };

  const handleAddMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingMed(true);
    try {
      await addMedicine({
        name: medName.trim(),
        salt: medSalt.trim(),
        manufacturer: medBrand.trim(),
        category: medCategory,
        packSize: medPackSize.trim(),
        mrp: Number(medMrp),
        stockStatus: medStockStatus,
        stockQty: Number(medStockQty) || 0,
        prescriptionType: medRxType,
        usageNote: medNote.trim() || undefined,
      });
      setMedName("");
      setMedSalt("");
      setMedBrand("");
      setMedMrp("");
      setMedNote("");
      setShowAddForm(false);
      showToast("Medicine added to catalog", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not add medicine",
        "error"
      );
    } finally {
      setAddingMed(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.nav.medicines}</span>
          </Link>
          <div className="mt-1 flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-teal-700" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-slate-900">
              Pharmacist Dashboard
            </h1>
          </div>
        </div>

        {/* Summary Pills */}
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-900">
            Pending Rx: {pendingRxCount}
          </span>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700">
            Total Orders: {orders.length}
          </span>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700">
            Catalog: {medicines.length}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("ORDERS")}
          className={`touch-target inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
            activeTab === "ORDERS"
              ? "bg-teal-700 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          <span>Orders ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("INVENTORY")}
          className={`touch-target inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
            activeTab === "INVENTORY"
              ? "bg-teal-700 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Package className="h-4 w-4" aria-hidden="true" />
          <span>Inventory ({medicines.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("REQUESTS")}
          className={`touch-target inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
            activeTab === "REQUESTS"
              ? "bg-teal-700 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>Requests ({requests.length})</span>
        </button>
      </div>

      {/* ---------------- TAB 1: ORDERS ---------------- */}
      {activeTab === "ORDERS" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
              No orders placed yet. Place an order from the storefront to verify
              it here.
            </div>
          ) : (
            orders.map((order) => (
              <article
                key={order.id}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-bold text-slate-900">
                        {order.id}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800">
                        {getOrderStatusLabel(order.status, lang)}
                      </span>
                      {order.requiresPrescription && (
                        <span className="rounded bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-800">
                          Rx Order
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">
                        {order.customerName}
                      </span>{" "}
                      •{" "}
                      <a
                        href={`tel:${order.customerPhone}`}
                        className="text-teal-800 hover:underline"
                      >
                        {order.customerPhone}
                      </a>{" "}
                      •{" "}
                      {order.fulfillmentMode === "STORE_PICKUP"
                        ? `Pickup (${order.pickupWindow})`
                        : `Delivery (${order.addressLine}, ${order.landmark}, ${order.pincode})`}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-lg font-bold text-teal-800">
                      ₹{order.totalAmount.toFixed(2)}
                    </span>
                    <p className="text-[11px] text-slate-500">
                      {new Date(order.createdAt).toLocaleString("en-IN", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <ul className="mt-3 space-y-1 text-xs text-slate-700">
                  {order.items.map((item) => (
                    <li
                      key={`${order.id}-${item.medicineId}`}
                      className="flex justify-between"
                    >
                      <span>
                        {item.name} × {item.quantity}{" "}
                        <span className="font-semibold text-slate-500">
                          ({item.prescriptionType})
                        </span>
                      </span>
                      <span className="font-semibold">
                        ₹{(item.mrp * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Prescription View + Status Controls */}
                <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-12 md:items-end">
                  <div className="md:col-span-5">
                    <label
                      htmlFor={`note-${order.id}`}
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Pharmacist Note (Visible to customer)
                    </label>
                    <input
                      id={`note-${order.id}`}
                      type="text"
                      value={noteDrafts[order.id] ?? order.pharmacistNote ?? ""}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                      placeholder="e.g. Please upload clearer photo of doctor's signature"
                      className="touch-target mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700"
                    />
                  </div>

                  <div className="md:col-span-4">
                    <label
                      htmlFor={`status-${order.id}`}
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Update Status
                    </label>
                    <select
                      id={`status-${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order, e.target.value as OrderStatus)
                      }
                      className="touch-target mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-teal-700"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {getOrderStatusLabel(st, lang)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-end md:col-span-3">
                    {order.prescription ? (
                      <button
                        type="button"
                        onClick={() => handleOpenPrescription(order)}
                        className="touch-target inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-teal-700 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        <span>View Rx</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        No Rx attached
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* ---------------- TAB 2: INVENTORY ---------------- */}
      {activeTab === "INVENTORY" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="touch-target inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{showAddForm ? "Close Form" : "Add New Medicine"}</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                await resetCatalog();
                showToast("Catalog reset to default 22 medicines", "info");
              }}
              className="touch-target inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Default Catalog</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddMedicine}
              className="grid gap-3 rounded-xl border border-teal-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              <input
                type="text"
                required
                placeholder="Medicine Name *"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Active Salt *"
                value={medSalt}
                onChange={(e) => setMedSalt(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Manufacturer / Brand *"
                value={medBrand}
                onChange={(e) => setMedBrand(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={medCategory}
                onChange={(e) =>
                  setMedCategory(e.target.value as MedicineCategory)
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
                placeholder="Pack Size (e.g. Strip of 10)"
                value={medPackSize}
                onChange={(e) => setMedPackSize(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.01"
                min="1"
                required
                placeholder="MRP (₹) *"
                value={medMrp}
                onChange={(e) => setMedMrp(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={medRxType}
                onChange={(e) =>
                  setMedRxType(e.target.value as PrescriptionType)
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="OTC">OTC (No Rx)</option>
                <option value="RX">Rx Required</option>
              </select>
              <select
                value={medStockStatus}
                onChange={(e) =>
                  setMedStockStatus(e.target.value as StockStatus)
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {STOCK_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {getStockLabel(st, lang)}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="0"
                placeholder="Stock Qty"
                value={medStockQty}
                onChange={(e) => setMedStockQty(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Short usage note (Optional)"
                value={medNote}
                onChange={(e) => setMedNote(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
              />
              <button
                type="submit"
                disabled={addingMed}
                className="touch-target rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {addingMed ? "Saving..." : "Save Medicine"}
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Medicine</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">MRP</th>
                  <th className="px-4 py-3 font-semibold">Stock Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {medicines.map((med) => (
                  <tr key={med.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{med.name}</p>
                      <p className="text-xs text-slate-500">{med.salt}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                          med.prescriptionType === "RX"
                            ? "bg-rose-50 text-rose-800"
                            : "bg-teal-50 text-teal-800"
                        }`}
                      >
                        {med.prescriptionType}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      ₹{med.mrp.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={med.stockStatus}
                        onChange={async (e) => {
                          await updateMedicine(med.id, {
                            stockStatus: e.target.value as StockStatus,
                          });
                          showToast(`Updated ${med.name}`, "success");
                        }}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                      >
                        {STOCK_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {getStockLabel(st, lang)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteMedicine(med.id);
                          showToast(`Deleted ${med.name}`, "info");
                        }}
                        aria-label={`Delete ${med.name}`}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------------- TAB 3: AVAILABILITY REQUESTS ---------------- */}
      {activeTab === "REQUESTS" && (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
              No medicine availability requests yet.
            </div>
          ) : (
            requests.map((req) => (
              <article
                key={req.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {req.medicineName}
                    </h2>
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">
                      {req.status}
                    </span>
                  </div>
                  {req.saltOrStrength && (
                    <p className="mt-0.5 text-xs text-slate-600">
                      Salt: {req.saltOrStrength}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-slate-600">
                    Customer:{" "}
                    <span className="font-semibold text-slate-800">
                      {req.customerName}
                    </span>{" "}
                    ({req.customerPhone})
                    {req.visitorCity ? ` • City: ${req.visitorCity}` : ""}
                  </p>
                  {req.notes && (
                    <p className="mt-1 text-xs text-slate-500">
                      Note: {req.notes}
                    </p>
                  )}
                </div>

                <a
                  href={`tel:${req.customerPhone}`}
                  className="touch-target inline-flex items-center gap-1.5 rounded-lg border border-teal-700 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Call Customer</span>
                </a>
              </article>
            ))
          )}
        </div>
      )}

      {/* Prescription Preview Modal */}
      {previewUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <p className="truncate text-sm font-bold text-slate-900">
                {previewName}
              </p>
              <button
                type="button"
                onClick={handleClosePreview}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4">
              {previewMime === "application/pdf" ? (
                <iframe
                  src={previewUrl}
                  title="Prescription PDF"
                  className="h-[70vh] w-full rounded border border-slate-200 bg-white"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="Uploaded prescription"
                  className="mx-auto max-h-[70vh] rounded border border-slate-200 bg-white object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}