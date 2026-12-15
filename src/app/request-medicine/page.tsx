"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  MessageCircle,
  PhoneCall,
  Send,
  ShieldCheck,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { isValidIndianPhone, sanitizePlainText } from "@/lib/validation";
import { AvailabilityRequest } from "@/types/pharmacy";

const STORE_WHATSAPP_NUMBER = "919839042155";

function RequestMedicineForm() {
  const searchParams = useSearchParams();
  const { dict, createRequest } = usePharmacy();

  const [medicineName, setMedicineName] = useState("");
  const [saltOrStrength, setSaltOrStrength] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [visitorCity, setVisitorCity] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] =
    useState<AvailabilityRequest | null>(null);

  useEffect(() => {
    const prefill = searchParams.get("medicine");
    if (prefill) {
      setMedicineName(sanitizePlainText(prefill, 120));
    }
  }, [searchParams]);

  const buildWhatsAppUrl = (req?: AvailabilityRequest) => {
    const med = req?.medicineName || medicineName.trim() || "a medicine";
    const salt = req?.saltOrStrength || saltOrStrength.trim();
    const name = req?.customerName || customerName.trim();
    const lines = [
      `Namaste New Mishra Medical Store,`,
      `I want to check availability for: ${med}${salt ? ` (${salt})` : ""}.`,
      name ? `Name: ${name}` : "",
      req?.id ? `Request ID: ${req.id}` : "",
    ].filter(Boolean);

    return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (sanitizePlainText(medicineName, 120).length < 2) {
      setError("Please enter the medicine name you are looking for.");
      return;
    }

    if (sanitizePlainText(customerName, 80).length < 2) {
      setError("Please enter your name.");
      return;
    }

    if (!isValidIndianPhone(customerPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const created = createRequest({
      medicineName,
      saltOrStrength: saltOrStrength || undefined,
      customerName,
      customerPhone,
      visitorCity: visitorCity || undefined,
      notes: notes || undefined,
    });

    setSubmittedRequest(created);
  };

  if (submittedRequest) {
    return (
      <section className="mx-auto max-w-2xl animate-fade-rise rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-[#0f5c52]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f5c52]">
              {submittedRequest.id}
            </p>
            <h1 className="font-serif text-2xl font-bold text-[#142220]">
              {dict.request.successTitle}
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#52615e]">
          {dict.request.successText}
        </p>

        <div className="mt-5 grid gap-3 rounded-2xl border border-[#e6e1d8] bg-[#faf8f5] p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#52615e]">
              Medicine
            </p>
            <p className="mt-0.5 font-bold text-[#142220]">
              {submittedRequest.medicineName}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#52615e]">
              Callback Number
            </p>
            <p className="mt-0.5 font-mono font-semibold text-[#142220]">
              +91 {submittedRequest.customerPhone}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsAppUrl(submittedRequest)}
            target="_blank"
            rel="noopener noreferrer"
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#0f5c52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a423b] transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{dict.request.whatsappBtn}</span>
          </a>

          <Link
            href="/"
            className="touch-target inline-flex items-center gap-2 rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-5 py-2.5 text-sm font-semibold text-[#142220] hover:bg-stone-100 transition-colors"
          >
            <span>{dict.nav.medicines}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start animate-fade-rise">
      {/* Left Info Column */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-3xl border border-[#e6e1d8] bg-white p-6 shadow-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#0f5c52]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Direct Counter Sourcing
          </span>

          <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-[#142220]">
            {dict.request.title}
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-[#52615e]">
            {dict.request.subtitle}
          </p>

          <div className="mt-6 space-y-3 border-t border-[#e6e1d8]/80 pt-5 text-xs text-[#52615e]">
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5c52]" />
              <p>
                <strong className="text-[#142220]">Quick stock check:</strong>{" "}
                Most distributor confirmations happen within 30–60 minutes
                during store hours.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5c52]" />
              <p>
                <strong className="text-[#142220]">Need it urgently?</strong>{" "}
                Call the counter directly at{" "}
                <a
                  href="tel:+919839042155"
                  className="font-semibold text-[#0f5c52] hover:underline"
                >
                  +91 98390 42155
                </a>
                .
              </p>
            </div>
          </div>
        </div>

        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm font-semibold text-[#0f5c52] hover:bg-emerald-100/70 transition-colors"
        >
          <span className="inline-flex items-center gap-2.5">
            <MessageCircle className="h-5 w-5" />
            <span>{dict.request.whatsappBtn}</span>
          </span>
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>

      {/* Right Form Column */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-[#e6e1d8] bg-white p-6 shadow-xs lg:col-span-7"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#142220]">
              {dict.request.medicineLabel} *
            </label>
            <input
              type="text"
              required
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
              placeholder="e.g. Telma 40, Thyronorm 50mcg, Augmentin 625"
              className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#142220]">
              {dict.request.saltLabel}
            </label>
            <input
              type="text"
              value={saltOrStrength}
              onChange={(e) => setSaltOrStrength(e.target.value)}
              placeholder="e.g. Telmisartan 40mg"
              className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#142220]">
              {dict.request.nameLabel} *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Your full name"
              className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#142220]">
              {dict.request.phoneLabel} *
            </label>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#142220]">
              {dict.request.cityLabel}
            </label>
            <input
              type="text"
              value={visitorCity}
              onChange={(e) => setVisitorCity(e.target.value)}
              placeholder="e.g. Robertsganj, Churk, or visiting from Varanasi"
              className="touch-target mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#142220]">
              {dict.request.notesLabel}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Strips needed, preferred brand, or how soon you need it..."
              className="mt-1.5 w-full rounded-xl border border-[#e6e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-[#142220] focus:border-[#0f5c52] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5c52]/15"
            />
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
          className="touch-target flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0f5c52] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#0a423b] active:scale-[0.99]"
        >
          <Send className="h-4 w-4" />
          <span>{dict.request.submitBtn}</span>
        </button>
      </form>
    </div>
  );
}

export default function RequestMedicinePage() {
  return (
    <Suspense
      fallback={
        <div className="h-72 animate-pulse rounded-3xl border border-[#e6e1d8] bg-white p-6" />
      }
    >
      <RequestMedicineForm />
    </Suspense>
  );
}