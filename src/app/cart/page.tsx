"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from "lucide-react";
import { PrescriptionUploader } from "@/components/PrescriptionUploader";
import { STORE_CONFIG } from "@/config/store";
import { usePharmacy } from "@/context/PharmacyContext";
import { validateIndianPhone, validatePincode } from "@/lib/validation";
import { FulfillmentMode, Order } from "@/types/pharmacy";

export default function CartPage() {
  const {
    lang,
    t,
    cartDetailed,
    cartCount,
    cartTotal,
    cartRequiresRx,
    updateCartQty,
    removeFromCart,
    placeOrder,
    showToast,
  } = usePharmacy();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [fulfillmentMode, setFulfillmentMode] =
    useState<FulfillmentMode>("STORE_PICKUP");
  const [pickupWindow, setPickupWindow] = useState<string>(
    STORE_CONFIG.pickupWindows[0]
  );
  const [addressLine, setAddressLine] = useState("");
  const [landmark, setLandmark] = useState("");
  const [pincode, setPincode] = useState<string>(
    STORE_CONFIG.serviceablePincodes[0]
  );
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [rxError, setRxError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const storeAddress =
    lang === "hi"
      ? STORE_CONFIG.addressHi
      : lang === "hinglish"
      ? STORE_CONFIG.addressHinglish
      : STORE_CONFIG.addressEn;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setRxError(null);

    if (customerName.trim().length < 2) {
      setFormError(
        lang === "hi"
          ? "कृपया अपना पूरा नाम दर्ज करें।"
          : lang === "hinglish"
          ? "Kripya apna poora naam likhein."
          : "Please enter your full name."
      );
      return;
    }

    const phoneCheck = validateIndianPhone(customerPhone);
    if (!phoneCheck.valid) {
      setFormError(
        lang === "hi"
          ? phoneCheck.errorHi ?? phoneCheck.errorEn ?? "Invalid mobile number."
          : lang === "hinglish"
          ? phoneCheck.errorHinglish ??
            phoneCheck.errorEn ??
            "Invalid mobile number."
          : phoneCheck.errorEn ?? "Invalid mobile number."
      );
      return;
    }

    if (fulfillmentMode === "LOCAL_DELIVERY") {
      if (addressLine.trim().length < 5) {
        setFormError(
          lang === "hi"
            ? "कृपया पूरा डिलीवरी पता दर्ज करें।"
            : lang === "hinglish"
            ? "Kripya poora delivery address likhein."
            : "Please enter a complete delivery address."
        );
        return;
      }
      if (landmark.trim().length < 2) {
        setFormError(
          lang === "hi"
            ? "कृपया नज़दीकी लैंडमार्क दर्ज करें।"
            : lang === "hinglish"
            ? "Kripya paas ka landmark likhein."
            : "Please enter a nearby landmark."
        );
        return;
      }
      const pinCheck = validatePincode(pincode, [
        ...STORE_CONFIG.serviceablePincodes,
      ]);
      if (!pinCheck.valid) {
        setFormError(
          lang === "hi"
            ? pinCheck.errorHi ?? pinCheck.errorEn ?? "Invalid pincode."
            : lang === "hinglish"
            ? pinCheck.errorHinglish ?? pinCheck.errorEn ?? "Invalid pincode."
            : pinCheck.errorEn ?? "Invalid pincode."
        );
        return;
      }
    }

    if (cartRequiresRx && !prescriptionFile) {
      const msg =
        lang === "hi"
          ? "इस ऑर्डर में Rx दवाइयाँ हैं। कृपया डॉक्टर का वैध पर्चा अपलोड करें।"
          : lang === "hinglish"
          ? "Is order mein Rx dawaiyan hain. Kripya doctor ka valid parcha upload karein."
          : "Your cart contains Rx medicines. Please upload a valid doctor's prescription.";
      setRxError(msg);
      setFormError(msg);
      return;
    }

    setSubmitting(true);
    try {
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
        deliveryNotes,
        prescriptionFile,
      });

      setPlacedOrder(created);
      showToast(
        lang === "hi"
          ? `ऑर्डर ${created.id} सफलतापूर्वक दर्ज हो गया`
          : lang === "hinglish"
          ? `Order ${created.id} safaltapoorvak place ho gaya`
          : `Order ${created.id} placed successfully`,
        "success"
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not place order."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------- ORDER CONFIRMATION STATE ----------------
  if (placedOrder) {
    const isPendingRx = placedOrder.status === "PENDING_RX_VERIFICATION";

    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-emerald-200 bg-white p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-7 w-7 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              {lang === "hi"
                ? "ऑर्डर सफलतापूर्वक दर्ज हो गया!"
                : lang === "hinglish"
                ? "Order Place Ho Gaya!"
                : "Order Placed Successfully!"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {isPendingRx
                ? lang === "hi"
                  ? "आपका पर्चा फार्मासिस्ट जांच के लिए भेज दिया गया है। सत्यापन के बाद ऑर्डर तैयार किया जाएगा।"
                  : lang === "hinglish"
                  ? "Aapka parcha pharmacist verification ke liye bhej diya gaya hai. Check hone ke baad order pack hoga."
                  : "Your prescription has been sent for pharmacist verification. We will pack your order once approved."
                : lang === "hi"
                ? "आपका OTC ऑर्डर स्वीकृत हो गया है और पैकिंग के लिए तैयार है।"
                : lang === "hinglish"
                ? "Aapka OTC order approve ho gaya hai aur jaldi hi ready ho jayega."
                : "Your OTC order is approved and being prepared."}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <div>
            <span className="block text-xs font-medium text-slate-500">
              Order ID
            </span>
            <span className="font-mono text-base font-bold text-slate-900">
              {placedOrder.id}
            </span>
          </div>
          <div>
            <span className="block text-xs font-medium text-slate-500">
              Total Amount (Pay on Pickup / Delivery)
            </span>
            <span className="text-base font-bold text-teal-800">
              ₹{placedOrder.totalAmount.toFixed(2)}
            </span>
          </div>
          <div>
            <span className="block text-xs font-medium text-slate-500">
              Fulfillment
            </span>
            <span className="font-semibold text-slate-800">
              {placedOrder.fulfillmentMode === "STORE_PICKUP"
                ? `Store Pickup (${placedOrder.pickupWindow})`
                : `Local Delivery (${placedOrder.pincode})`}
            </span>
          </div>
          <div>
            <span className="block text-xs font-medium text-slate-500">
              Status
            </span>
            <span
              className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                isPendingRx
                  ? "bg-amber-100 text-amber-900"
                  : "bg-emerald-100 text-emerald-900"
              }`}
            >
              {isPendingRx ? "Pending Rx Verification" : "Approved"}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/track-order?orderId=${encodeURIComponent(placedOrder.id)}`}
            className="touch-target inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            <span>{t.nav.trackOrder}</span>
          </Link>
          <Link
            href="/"
            className="touch-target inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.nav.medicines}</span>
          </Link>
        </div>
      </div>
    );
  }

  // ---------------- EMPTY CART STATE ----------------
  if (cartDetailed.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
        <ShoppingBag
          className="mx-auto h-10 w-10 text-slate-400"
          aria-hidden="true"
        />
        <h1 className="mt-3 text-lg font-bold text-slate-900">
          {lang === "hi"
            ? "आपका कार्ट खाली है"
            : lang === "hinglish"
            ? "Aapka cart khali hai"
            : "Your cart is empty"}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {lang === "hi"
            ? "दवाइयाँ खोजें और ऑर्डर करने के लिए कार्ट में जोड़ें।"
            : lang === "hinglish"
            ? "Dawaiyan search karein aur order karne ke liye cart mein add karein."
            : "Browse our catalog to add OTC essentials or prescription medicines."}
        </p>
        <Link
          href="/"
          className="touch-target mt-5 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.nav.medicines}</span>
        </Link>
      </div>
    );
  }

  // ---------------- MAIN CART & CHECKOUT ----------------
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.nav.medicines}</span>
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {t.nav.cart} ({cartCount})
          </h1>
        </div>
      </div>

      {/* Hybrid Rx / OTC Notice Banner */}
      <div
        className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
          cartRequiresRx
            ? "border-rose-200 bg-rose-50 text-rose-950"
            : "border-teal-200 bg-teal-50 text-teal-950"
        }`}
      >
        {cartRequiresRx ? (
          <FileText
            className="mt-0.5 h-5 w-5 shrink-0 text-rose-700"
            aria-hidden="true"
          />
        ) : (
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
            aria-hidden="true"
          />
        )}
        <div>
          <p className="font-bold">
            {cartRequiresRx
              ? lang === "hi"
                ? "डॉक्टर का पर्चा अनिवार्य है (Rx ऑर्डर)"
                : lang === "hinglish"
                ? "Doctor ka Parcha Zaroori Hai (Rx Order)"
                : "Doctor's Prescription Required (Rx Order)"
              : lang === "hi"
              ? "बिना पर्चे का OTC ऑर्डर — तुरंत प्रोसेस होगा"
              : lang === "hinglish"
              ? "Bina Parche ka OTC Order — Seedha Process Hoga"
              : "OTC-Only Order — No Prescription Required"}
          </p>
          <p className="mt-0.5 text-xs opacity-90">
            {cartRequiresRx
              ? lang === "hi"
                ? "आपके कार्ट में Rx दवाइयाँ हैं। नीचे वैध पर्चा अपलोड करें—हमारे फार्मासिस्ट जांच के बाद ऑर्डर स्वीकृत करेंगे।"
                : lang === "hinglish"
                ? "Aapke cart mein Rx dawaiyan hain. Neeche valid parcha upload karein—pharmacist verify karne ke baad order approve karenge."
                : "One or more items require a valid prescription. Upload a clear photo or PDF below for pharmacist verification."
              : lang === "hi"
              ? "इस ऑर्डर में केवल सामान्य OTC आइटम हैं। आप सीधे ऑर्डर कर सकते हैं।"
              : lang === "hinglish"
              ? "Is order mein sirf OTC items hain. Aap bina parche ke seedha order place kar sakte hain."
              : "All items in your cart are Over-The-Counter essentials. You can place this order directly."}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Cart Items + Prescription Upload */}
        <div className="space-y-5 lg:col-span-7">
          <section className="rounded-xl border border-slate-200 bg-white">
            <ul className="divide-y divide-slate-100">
              {cartDetailed.map(({ medicine, quantity, lineTotal }) => {
                const isRx = medicine.prescriptionType === "RX";
                return (
                  <li
                    key={medicine.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                          {medicine.name}
                        </h2>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                            isRx
                              ? "bg-rose-50 text-rose-800"
                              : "bg-teal-50 text-teal-800"
                          }`}
                        >
                          {isRx ? "Rx" : "OTC"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {medicine.salt} • {medicine.packSize}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        ₹{medicine.mrp.toFixed(2)} each
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="inline-flex items-center rounded-lg border border-slate-300 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => updateCartQty(medicine.id, quantity - 1)}
                          aria-label={`Decrease ${medicine.name}`}
                          className="touch-target px-2.5 text-slate-800 hover:bg-slate-200"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-7 text-center text-sm font-bold text-slate-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(medicine.id, quantity + 1)}
                          aria-label={`Increase ${medicine.name}`}
                          className="touch-target px-2.5 text-slate-800 hover:bg-slate-200"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="min-w-20 text-right">
                        <p className="text-sm font-bold text-slate-900">
                          ₹{lineTotal.toFixed(2)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(medicine.id)}
                        aria-label={`Remove ${medicine.name}`}
                        className="touch-target rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-sm font-semibold text-slate-700">
                Estimated Total (MRP)
              </span>
              <span className="text-lg font-bold text-slate-900">
                ₹{cartTotal.toFixed(2)}
              </span>
            </div>
          </section>

          {/* Prescription Uploader (Required for Rx, Optional for OTC) */}
          <PrescriptionUploader
            file={prescriptionFile}
            onFileChange={(f) => {
              setPrescriptionFile(f);
              if (f) setRxError(null);
            }}
            required={cartRequiresRx}
            externalError={rxError}
          />
        </div>

        {/* Right Column: Checkout Form */}
        <form
          onSubmit={handleCheckout}
          className="h-fit space-y-5 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5"
        >
          <h2 className="text-lg font-bold text-slate-900">
            {lang === "hi"
              ? "ग्राहक एवं डिलीवरी विवरण"
              : lang === "hinglish"
              ? "Customer & Delivery Details"
              : "Customer & Fulfillment Details"}
          </h2>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{formError}</span>
            </div>
          )}

          {/* Customer Info */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="checkout-name"
                className="block text-xs font-semibold text-slate-800"
              >
                {lang === "hi"
                  ? "पूरा नाम *"
                  : lang === "hinglish"
                  ? "Poora Naam *"
                  : "Full Name *"}
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Rajesh Verma"
                className="touch-target mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-semibold text-slate-800"
              >
                {lang === "hi"
                  ? "मोबाइल नंबर (10 अंक) *"
                  : lang === "hinglish"
                  ? "Mobile Number (10 digits) *"
                  : "Mobile Number (10 digits) *"}
              </label>
              <input
                id="checkout-phone"
                type="tel"
                inputMode="numeric"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                className="touch-target mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700"
              />
            </div>
          </div>

          {/* Fulfillment Mode Toggle */}
          <div>
            <span className="block text-xs font-semibold text-slate-800">
              {lang === "hi"
                ? "ऑर्डर प्राप्त करने का तरीका"
                : lang === "hinglish"
                ? "Order Kaise Lena Chahenge?"
                : "Fulfillment Mode"}
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setFulfillmentMode("STORE_PICKUP")}
                className={`touch-target flex flex-col items-center justify-center gap-1 rounded-lg border p-3 text-xs font-semibold transition-colors ${
                  fulfillmentMode === "STORE_PICKUP"
                    ? "border-teal-700 bg-teal-50 text-teal-900"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Store className="h-4 w-4" aria-hidden="true" />
                <span>Store Pickup</span>
              </button>

              <button
                type="button"
                onClick={() => setFulfillmentMode("LOCAL_DELIVERY")}
                className={`touch-target flex flex-col items-center justify-center gap-1 rounded-lg border p-3 text-xs font-semibold transition-colors ${
                  fulfillmentMode === "LOCAL_DELIVERY"
                    ? "border-teal-700 bg-teal-50 text-teal-900"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Truck className="h-4 w-4" aria-hidden="true" />
                <span>Local Delivery</span>
              </button>
            </div>
          </div>

          {/* Conditional Fields */}
          {fulfillmentMode === "STORE_PICKUP" ? (
            <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <label
                  htmlFor="pickup-window"
                  className="block text-xs font-semibold text-slate-800"
                >
                  {lang === "hi"
                    ? "पिकअप समय चुनें"
                    : lang === "hinglish"
                    ? "Pickup Time Slot Chunein"
                    : "Preferred Pickup Window"}
                </label>
                <select
                  id="pickup-window"
                  value={pickupWindow}
                  onChange={(e) => setPickupWindow(e.target.value)}
                  className="touch-target mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700"
                >
                  {STORE_CONFIG.pickupWindows.map((win) => (
                    <option key={win} value={win}>
                      {win}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Store:</span>{" "}
                {storeAddress}
              </p>
            </div>
          ) : (
            <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <label
                  htmlFor="addr-line"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Address *
                </label>
                <input
                  id="addr-line"
                  type="text"
                  required
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="House No., Mohalla / Street"
                  className="touch-target mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="addr-landmark"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Landmark *
                  </label>
                  <input
                    id="addr-landmark"
                    type="text"
                    required
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near Bus Stand / Temple"
                    className="touch-target mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="addr-pincode"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Pincode *
                  </label>
                  <input
                    id="addr-pincode"
                    type="text"
                    inputMode="numeric"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder={STORE_CONFIG.serviceablePincodes[0]}
                    className="touch-target mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700"
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                Serviceable pincodes:{" "}
                {STORE_CONFIG.serviceablePincodes.join(", ")}
              </p>

              <div>
                <label
                  htmlFor="delivery-notes"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Notes (Optional)
                </label>
                <input
                  id="delivery-notes"
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="Call before arriving"
                  className="touch-target mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="border-t border-slate-100 pt-3">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">
                Payable on Pickup / Delivery
              </span>
              <span className="text-base font-bold text-slate-900">
                ₹{cartTotal.toFixed(2)}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="touch-target w-full rounded-lg bg-teal-700 px-5 py-3 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {submitting
                ? "Placing Order..."
                : cartRequiresRx
                ? lang === "hi"
                  ? "पर्चे के साथ ऑर्डर सबमिट करें"
                  : lang === "hinglish"
                  ? "Parche ke Saath Order Submit Karein"
                  : "Submit Order for Rx Verification"
                : lang === "hi"
                ? "ऑर्डर कन्फर्म करें"
                : lang === "hinglish"
                ? "Order Confirm Karein"
                : "Confirm OTC Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}