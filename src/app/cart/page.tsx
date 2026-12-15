"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Landmark,
  Minus,
  Plus,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Store,
  Trash2,
  Truck,
} from "lucide-react";
import { PrescriptionUploader } from "@/components/PrescriptionUploader";
import { usePharmacy } from "@/context/PharmacyContext";
import {
  getOrderStatusLabel,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
} from "@/lib/i18n";
import {
  calculateOrderTotals,
  FREE_DELIVERY_THRESHOLD,
  validateCheckoutInput,
} from "@/lib/validation";
import {
  FulfillmentMode,
  Order,
  PaymentMethod,
  PrescriptionMeta,
} from "@/types/pharmacy";

const PICKUP_WINDOWS = [
  "Within 30 mins (Ready at counter)",
  "Today, 11:00 AM – 2:00 PM",
  "Today, 5:00 PM – 9:00 PM",
  "Tomorrow Morning, 8:30 AM – 11:00 AM",
];

const POPULAR_BANKS = [
  "State Bank of India (SBI)",
  "HDFC Bank",
  "ICICI Bank",
  "Punjab National Bank (PNB)",
  "Axis Bank",
  "Bank of Baroda",
];

export default function CartPage() {
  const {
    language,
    dict,
    cart,
    cartHasRx,
    updateCartQty,
    removeFromCart,
    placeOrder,
    isHydrated,
  } = usePharmacy();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [fulfillmentMode, setFulfillmentMode] =
    useState<FulfillmentMode>("STORE_PICKUP");
  const [pickupWindow, setPickupWindow] = useState(PICKUP_WINDOWS[0]);
  const [addressLine, setAddressLine] = useState("");
  const [landmark, setLandmark] = useState("");
  const [pincode, setPincode] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [upiId, setUpiId] = useState("");
  const [cardLast4, setCardLast4] = useState("");
  const [bankName, setBankName] = useState(POPULAR_BANKS[0]);

  const [prescription, setPrescription] = useState<{
    file: File;
    meta: PrescriptionMeta;
  } | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const totals = useMemo(() => {
    if (cart.length === 0) {
      return { subtotalAmount: 0, deliveryFee: 0, totalAmount: 0 };
    }
    try {
      return calculateOrderTotals(cart, fulfillmentMode);
    } catch {
      return { subtotalAmount: 0, deliveryFee: 0, totalAmount: 0 };
    }
  }, [cart, fulfillmentMode]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validateCheckoutInput({
      customerName,
      customerPhone,
      fulfillmentMode,
      pickupWindow,
      addressLine,
      landmark,
      pincode,
      paymentMethod,
      upiId,
      cardLast4,
      bankName,
      hasRxItems: cartHasRx,
      hasPrescription: Boolean(prescription),
    });

    if (!validation.ok) {
      setError(validation.error);
      return;
    }

    setIsSubmitting(true);
    try {
      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          fulfillmentMode,
          paymentMethod,
          clientTotal: totals.totalAmount,
          upiId: paymentMethod === "UPI" ? upiId.trim() : undefined,
          cardLast4: paymentMethod === "CARD" ? cardLast4.trim() : undefined,
          bankName: paymentMethod === "NETBANKING" ? bankName : undefined,
        }),
      });

      const verifyData = (await verifyRes.json()) as {
        ok: boolean;
        paymentStatus?: string;
        paymentReference?: string;
        error?: string;
      };

      if (!verifyRes.ok || !verifyData.ok) {
        setError(
          verifyData.error || "Payment verification failed. Please try again."
        );
        setIsSubmitting(false);
        return;
      }

      const created = await placeOrder({
        customerName,
        customerPhone,
        fulfillmentMode,
        pickupWindow:
          fulfillmentMode === "STORE_PICKUP" ? pickupWindow : undefined,
        addressLine:
          fulfillmentMode === "LOCAL_DELIVERY" ? addressLine : undefined,
        landmark: fulfillmentMode === "LOCAL_DELIVERY" ? landmark : undefined,
        pincode: fulfillmentMode === "LOCAL_DELIVERY" ? pincode : undefined,
        paymentMethod,
        paymentReference: verifyData.paymentReference,
        paymentVerified: verifyData.paymentStatus === "PAID",
        items: cart,
        prescription: prescription ?? undefined,
      });

      setConfirmedOrder(created);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while placing your order."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isHydrated) {
    return (
      <div className="h-72 animate-pulse rounded-3xl border border-[#e6e1d8] bg-white p-6" />
    );
  }

  // Order Confirmation / Receipt View
  if (confirmedOrder) {
    return (
      <section className="mx-auto max-w-2xl animate-fade-rise rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-[#0f5c52]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f5c52]">
              Order Confirmed
            </p>
            <h1 className="font-serif text-2xl font-bold text-[#142220]">
              Thank you, {confirmedOrder.customerName}
            </h1>
          </div>
        </div>

        <div className="mt-6 grid gap-3 rounded-2xl border border-[#e6e1d8] bg-[#faf8f5] p-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#52615e]">
              Order ID
            </p>
            <p className="mt-0.5 font-mono text-base font-bold text-[#142220]">
              {confirmedOrder.id}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#52615e]">
              Order Status
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#0f5c52]">
              {getOrderStatusLabel(confirmedOrder.status, language)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#52615e]">
              Payment
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#142220]">
              {getPaymentMethodLabel(confirmedOrder.paymentMethod, language)} •{" "}
              <span className="text-[#0f5c52]">
                {getPaymentStatusLabel(confirmedOrder.paymentStatus, language)}
              </span>
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#52615e]">
              Total Amount
            </p>
            <p className="mt-0.5 text-base font-bold text-[#142220]">
              ₹{confirmedOrder.totalAmount.toFixed(2)}
            </p>
          </div>
          {confirmedOrder.paymentReference && (
            <div className="sm:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#52615e]">
                Payment Reference
              </p>
              <p className="mt-0.5 font-mono text-xs text-[#142220]">
                {confirmedOrder.paymentReference}
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 rounded-2xl border border-[#e6e1d8] p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#52615e]">
            <Receipt className="h-3.5 w-3.5 text-[#0f5c52]" />
            Items Ordered ({confirmedOrder.items.length})
          </p>
          <ul className="mt-3 divide-y divide-[#e6e1d8]/70 text-sm">
            {confirmedOrder.items.map((item) => (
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

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={`/track-order?q=${encodeURIComponent(confirmedOrder.id)}`}
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#0f5c52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a423b] transition-colors"
          >
            <span>{dict.nav.trackOrder}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="touch-target inline-flex items-center rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-5 py-2.5 text-sm font-semibold text-[#142220] hover:bg-stone-100 transition-colors"
          >
            {dict.cart.browseBtn}
          </Link>
        </div>
      </section>
    );
  }

  // Empty Bag View
  if (cart.length === 0) {
    return (
      <section className="mx-auto max-w-xl animate-fade-rise rounded-3xl border border-dashed border-[#d8d1c5] bg-white px-6 py-14 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-900/10 text-[#0f5c52]">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-bold text-[#142220]">
          {dict.cart.emptyTitle}
        </h1>
        <p className="mt-2 text-sm text-[#52615e]">
          {dict.cart.emptySubtitle}
        </p>
        <Link
          href="/"
          className="touch-target mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0f5c52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a423b] transition-colors"
        >
          <span>{dict.cart.browseBtn}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    );
  }

  const paymentOptions: {
    id: PaymentMethod;
    icon: React.ReactNode;
    label: string;
    hint: string;
  }[] = [
    {
      id: "UPI",
      icon: <Smartphone className="h-4 w-4" />,
      label: "UPI",
      hint: "GPay, PhonePe, Paytm",
    },
    {
      id: "CARD",
      icon: <CreditCard className="h-4 w-4" />,
      label: "Card",
      hint: "Debit / Credit Card",
    },
    {
      id: "NETBANKING",
      icon: <Landmark className="h-4 w-4" />,
      label: "Net Banking",
      hint: "All major Indian banks",
    },
    {
      id: "PAY_AT_COUNTER",
      icon: <Building2 className="h-4 w-4" />,
      label: "Pay at Counter",
      hint: "Cash / UPI on pickup",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-rise">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#142220]">
          {dict.cart.title}
        </h1>
        <p className="mt-1 text-sm text-[#52615e]">{dict.cart.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Bag Items + Prescription Upload */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-[#e6e1d8] bg-white p-5 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#52615e]">
              Selected Medicines ({cart.length})
            </h2>

            <ul className="mt-4 divide-y divide-[#e6e1d8]/80">
              {cart.map((item) => (
                <li key={item.medicineId} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-serif text-base font-bold text-[#142220] truncate">
                          {item.name}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            item.prescriptionType === "RX"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-emerald-100 text-emerald-900"
                          }`}
                        >
                          {item.prescriptionType}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#52615e] truncate">
                        {item.salt} • {item.packSize}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#142220]">
                        ₹{(item.mrp * item.quantity).toFixed(2)}{" "}
                        <span className="text-xs font-normal text-[#52615e]">
                          (₹{item.mrp.toFixed(2)} each)
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <div className="inline-flex items-center gap-1 rounded-xl border border-[#e6e1d8] bg-[#faf8f5] p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.medicineId, item.quantity - 1)
                          }
                          aria-label={`Decrease ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#142220] hover:bg-[#0f5c52] hover:text-white transition-colors"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-bold text-[#142220]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.medicineId, item.quantity + 1)
                          }
                          aria-label={`Increase ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0f5c52] text-white hover:bg-[#0a423b] transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.medicineId)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-red-700 hover:underline"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Rx Notice & Uploader */}
          {cartHasRx && (
            <div className="rounded-3xl border border-amber-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-3.5 text-amber-950">
                <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <p className="text-sm font-bold">{dict.cart.rxNoticeTitle}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-amber-900/90">
                    {dict.cart.rxNoticeText}
                  </p>
                </div>
              </div>

              <PrescriptionUploader
                value={prescription}
                onChange={setPrescription}
              />
            </div>
          )}
        </div>

        {/* Right: Checkout Form + Payment */}
        <form
          onSubmit={handleCheckout}
          className="space-y-6 rounded-3xl border border-[#e6e1d8] bg-white p-6 shadow-xs lg:col-span-7"
        >
          {/* Customer Details */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#52615e]">
              1. {dict.cart.customerSection}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#142220]">
                  {dict.cart.nameLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Rajesh Verma"
                  className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#142220]">
                  {dict.cart.phoneLabel} *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15"
                />
              </div>
            </div>
          </div>

          {/* Fulfillment */}
          <div className="space-y-4 border-t border-[#e6e1d8]/80 pt-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#52615e]">
              2. {dict.cart.fulfillmentSection}
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setFulfillmentMode("STORE_PICKUP")}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  fulfillmentMode === "STORE_PICKUP"
                    ? "border-[#0f5c52] bg-emerald-50/60 ring-1 ring-[#0f5c52]"
                    : "border-[#e6e1d8] bg-[#faf8f5] hover:bg-white"
                }`}
              >
                <Store className="h-5 w-5 text-[#0f5c52]" />
                <div>
                  <p className="text-sm font-bold text-[#142220]">
                    {dict.cart.pickupOption}
                  </p>
                  <p className="text-xs text-[#52615e]">No delivery fee</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFulfillmentMode("LOCAL_DELIVERY")}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  fulfillmentMode === "LOCAL_DELIVERY"
                    ? "border-[#0f5c52] bg-emerald-50/60 ring-1 ring-[#0f5c52]"
                    : "border-[#e6e1d8] bg-[#faf8f5] hover:bg-white"
                }`}
              >
                <Truck className="h-5 w-5 text-[#0f5c52]" />
                <div>
                  <p className="text-sm font-bold text-[#142220]">
                    {dict.cart.deliveryOption}
                  </p>
                  <p className="text-xs text-[#52615e]">
                    Free above ₹{FREE_DELIVERY_THRESHOLD}
                  </p>
                </div>
              </button>
            </div>

            {fulfillmentMode === "STORE_PICKUP" ? (
              <div>
                <label className="block text-xs font-semibold text-[#142220]">
                  {dict.cart.pickupSlotLabel}
                </label>
                <select
                  value={pickupWindow}
                  onChange={(e) => setPickupWindow(e.target.value)}
                  className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none"
                >
                  {PICKUP_WINDOWS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#142220]">
                    {dict.cart.addressLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="House no., Mohalla / Street name"
                    className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#142220]">
                    {dict.cart.landmarkLabel}
                  </label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near temple, school, etc."
                    className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#142220]">
                    {dict.cart.pincodeLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="e.g. 231216"
                    className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="space-y-4 border-t border-[#e6e1d8]/80 pt-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#52615e]">
                3. {dict.cart.paymentSection}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f5c52]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Server-Verified Total
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {paymentOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                    paymentMethod === opt.id
                      ? "border-[#0f5c52] bg-emerald-50/60 ring-1 ring-[#0f5c52]"
                      : "border-[#e6e1d8] bg-[#faf8f5] hover:bg-white"
                  }`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0f5c52] border border-[#e6e1d8]">
                    {opt.icon}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#142220]">
                      {opt.label}
                    </p>
                    <p className="text-[11px] text-[#52615e]">{opt.hint}</p>
                  </div>
                </button>
              ))}
            </div>

            {paymentMethod === "UPI" && (
              <div>
                <label className="block text-xs font-semibold text-[#142220]">
                  Enter UPI ID *
                </label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okicici or 9876543210@ybl"
                  className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {paymentMethod === "CARD" && (
              <div>
                <label className="block text-xs font-semibold text-[#142220]">
                  Last 4 Digits of Card (Reference) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  value={cardLast4}
                  onChange={(e) =>
                    setCardLast4(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  placeholder="e.g. 4242"
                  className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {paymentMethod === "NETBANKING" && (
              <div>
                <label className="block text-xs font-semibold text-[#142220]">
                  Select Your Bank *
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none"
                >
                  {POPULAR_BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Bill Summary */}
          <div className="space-y-2 rounded-2xl border border-[#e6e1d8] bg-[#faf8f5] p-4 text-sm">
            <div className="flex items-center justify-between text-[#52615e]">
              <span>{dict.cart.subtotalLabel}</span>
              <span className="font-semibold text-[#142220]">
                ₹{totals.subtotalAmount.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#52615e]">
              <span>{dict.cart.deliveryFeeLabel}</span>
              <span className="font-semibold text-[#0f5c52]">
                {totals.deliveryFee === 0
                  ? dict.cart.freeLabel
                  : `₹${totals.deliveryFee.toFixed(2)}`}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#e6e1d8] pt-2.5 text-base font-bold text-[#142220]">
              <span>{dict.cart.totalLabel}</span>
              <span>₹{totals.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-medium text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="touch-target flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0f5c52] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#0a423b] disabled:opacity-60 active:scale-[0.99]"
          >
            <span>
              {isSubmitting
                ? dict.cart.processingBtn
                : paymentMethod === "PAY_AT_COUNTER"
                  ? dict.cart.placeOrderBtn
                  : `${dict.cart.payAndOrderBtn} (₹${totals.totalAmount.toFixed(2)})`}
            </span>
            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}