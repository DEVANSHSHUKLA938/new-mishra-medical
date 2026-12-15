"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Send,
} from "lucide-react";
import { buildWhatsAppInquiryUrl } from "@/config/store";
import { usePharmacy } from "@/context/PharmacyContext";
import { validateIndianPhone } from "@/lib/validation";

function RequestMedicineForm() {
  const searchParams = useSearchParams();
  const { lang, t, submitAvailabilityRequest, showToast } = usePharmacy();

  const [medicineName, setMedicineName] = useState(
    searchParams.get("medicine") ?? ""
  );
  const [saltOrStrength, setSaltOrStrength] = useState(
    searchParams.get("salt") ?? ""
  );
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [visitorCity, setVisitorCity] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(
    null
  );

  const whatsappUrl = buildWhatsAppInquiryUrl({
    medicineName: medicineName.trim() || "Medicine Inquiry",
    saltOrStrength,
    customerName,
    visitorCity,
    notes,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (medicineName.trim().length < 2) {
      setError(
        lang === "hi"
          ? "कृपया दवा का नाम दर्ज करें।"
          : lang === "hinglish"
          ? "Kripya dawai ka naam likhein."
          : "Please enter the medicine name."
      );
      return;
    }

    if (customerName.trim().length < 2) {
      setError(
        lang === "hi"
          ? "कृपया अपना नाम दर्ज करें।"
          : lang === "hinglish"
          ? "Kripya apna naam likhein."
          : "Please enter your name."
      );
      return;
    }

    const phoneCheck = validateIndianPhone(customerPhone);
    if (!phoneCheck.valid) {
      setError(
        lang === "hi"
          ? phoneCheck.errorHi ?? phoneCheck.errorEn ?? "Invalid phone"
          : lang === "hinglish"
          ? phoneCheck.errorHinglish ?? phoneCheck.errorEn ?? "Invalid phone"
          : phoneCheck.errorEn ?? "Invalid phone"
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitAvailabilityRequest({
        medicineName,
        saltOrStrength,
        customerName,
        customerPhone,
        visitorCity,
        notes,
      });
      setSubmittedRequestId(created.id);
      showToast(t.request.successTitle, "success");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save your request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRequestId) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-emerald-200 bg-white p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {t.request.successTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t.request.successBody}
            </p>
            <p className="mt-3 inline-block rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800">
              Request ID: {submittedRequestId}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="touch-target inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{t.request.whatsappBtn}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => {
              setSubmittedRequestId(null);
              setMedicineName("");
              setSaltOrStrength("");
              setNotes("");
            }}
            className="touch-target rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {lang === "hi"
              ? "एक और दवा पूछें"
              : lang === "hinglish"
              ? "Ek aur dawai poochhein"
              : "Request Another Medicine"}
          </button>

          <Link
            href="/"
            className="touch-target inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.nav.medicines}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.nav.medicines}</span>
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          {t.request.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t.request.subtitle}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="med-name"
              className="block text-sm font-semibold text-slate-800"
            >
              {t.request.medicineName} *
            </label>
            <input
              id="med-name"
              type="text"
              required
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
              placeholder="e.g. Jardiance 10mg, Insulin Glargine..."
              className="touch-target mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="med-salt"
              className="block text-sm font-semibold text-slate-800"
            >
              {t.request.saltOrStrength}
            </label>
            <input
              id="med-salt"
              type="text"
              value={saltOrStrength}
              onChange={(e) => setSaltOrStrength(e.target.value)}
              placeholder="e.g. Empagliflozin 10mg"
              className="touch-target mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700"
            />
          </div>

          <div>
            <label
              htmlFor="req-name"
              className="block text-sm font-semibold text-slate-800"
            >
              {t.request.yourName} *
            </label>
            <input
              id="req-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="touch-target mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700"
            />
          </div>

          <div>
            <label
              htmlFor="req-phone"
              className="block text-sm font-semibold text-slate-800"
            >
              {t.request.yourPhone} *
            </label>
            <input
              id="req-phone"
              type="tel"
              inputMode="numeric"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="touch-target mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="req-city"
              className="block text-sm font-semibold text-slate-800"
            >
              {t.request.visitorCity}
            </label>
            <input
              id="req-city"
              type="text"
              value={visitorCity}
              onChange={(e) => setVisitorCity(e.target.value)}
              placeholder="e.g. Varanasi, Lucknow, Robertsganj Local"
              className="touch-target mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="req-notes"
              className="block text-sm font-semibold text-slate-800"
            >
              {t.request.notes}
            </label>
            <textarea
              id="req-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Need 2 strips by evening pickup"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-700"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="touch-target inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{t.request.submitBtn}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="touch-target inline-flex items-center gap-2 rounded-lg border border-emerald-700 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{t.request.whatsappBtn}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </form>
    </div>
  );
}

export default function RequestMedicinePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Loading...
        </div>
      }
    >
      <RequestMedicineForm />
    </Suspense>
  );
}