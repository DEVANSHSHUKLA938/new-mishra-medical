"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { usePharmacy } from "@/context/PharmacyContext";

export function Footer() {
  const { lang, t } = usePharmacy();

  const address =
    lang === "hi"
      ? STORE_CONFIG.addressHi
      : lang === "hinglish"
      ? STORE_CONFIG.addressHinglish
      : STORE_CONFIG.addressEn;

  const timings =
    lang === "hi"
      ? STORE_CONFIG.timingsHi
      : lang === "hinglish"
      ? STORE_CONFIG.timingsHinglish
      : STORE_CONFIG.timingsEn;

  const disclaimer =
    lang === "hi"
      ? STORE_CONFIG.disclaimerHi
      : lang === "hinglish"
      ? STORE_CONFIG.disclaimerHinglish
      : STORE_CONFIG.disclaimerEn;

  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      {/* Medical & Regulatory Disclaimer Banner */}
      <div className="border-b border-amber-200 bg-amber-50">
        <div className="mx-auto flex max-w-6xl items-start gap-3 px-4 py-4">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-800"
            aria-hidden="true"
          />
          <div className="text-xs leading-relaxed text-amber-950 sm:text-sm">
            <p className="font-semibold">{t.footer.disclaimerTitle}</p>
            <p className="mt-1">{disclaimer}</p>
          </div>
        </div>
      </div>

      {/* Store Details & Links */}
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {STORE_CONFIG.name}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                aria-hidden="true"
              />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock
                className="h-4 w-4 shrink-0 text-teal-700"
                aria-hidden="true"
              />
              <span>{timings}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone
                className="h-4 w-4 shrink-0 text-teal-700"
                aria-hidden="true"
              />
              <a
                href={`tel:${STORE_CONFIG.phoneDisplay.replace(/\s+/g, "")}`}
                className="font-medium text-slate-800 hover:underline"
              >
                {STORE_CONFIG.phoneDisplay}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
            {t.footer.quickLinks}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <Link href="/" className="hover:text-teal-700 hover:underline">
                {t.nav.medicines}
              </Link>
            </li>
            <li>
              <Link
                href="/request-medicine"
                className="hover:text-teal-700 hover:underline"
              >
                {t.nav.requestMedicine}
              </Link>
            </li>
            <li>
              <Link
                href="/track-order"
                className="hover:text-teal-700 hover:underline"
              >
                {t.nav.trackOrder}
              </Link>
            </li>
            <li>
              <Link
                href="/cart"
                className="hover:text-teal-700 hover:underline"
              >
                {t.nav.cart}
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="hover:text-teal-700 hover:underline"
              >
                {t.nav.admin}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
            Compliance
          </h2>
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
            <div className="flex items-center gap-1.5 font-semibold text-teal-800">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Licensed Retail Pharmacy</span>
            </div>
            <p className="mt-2">
              <span className="font-medium text-slate-900">
                {t.footer.licenseLabel}:
              </span>{" "}
              {STORE_CONFIG.drugLicenseNo}
            </p>
            <p className="mt-1">
              <span className="font-medium text-slate-900">
                {t.footer.pharmacistLabel}:
              </span>{" "}
              {STORE_CONFIG.pharmacistName}
            </p>
            <p className="mt-2 text-slate-500">
              Serviceable Local Pincodes:{" "}
              {STORE_CONFIG.serviceablePincodes.join(", ")}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {STORE_CONFIG.name}. All rights reserved.
      </div>
    </footer>
  );
}