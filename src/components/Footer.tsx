"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Phone, ShieldAlert } from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";

export function Footer() {
  const { dict } = usePharmacy();

  return (
    <footer className="mt-14 border-t border-[#e6e1d8] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand & Disclaimer */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f5c52] text-white">
                <span className="font-serif text-base font-bold">NM</span>
              </div>
              <div>
                <p className="font-serif text-base font-bold text-[#142220]">
                  {dict.store.name}
                </p>
                <p className="text-xs text-[#52615e]">{dict.store.tagline}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#52615e]">
              {dict.footer.licenseNote}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#142220]">
              {dict.footer.quickLinks}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#52615e]">
              <li>
                <Link href="/" className="hover:text-[#0f5c52] transition-colors">
                  {dict.nav.medicines}
                </Link>
              </li>
              <li>
                <Link
                  href="/request-medicine"
                  className="hover:text-[#0f5c52] transition-colors"
                >
                  {dict.nav.requestMedicine}
                </Link>
              </li>
              <li>
                <Link
                  href="/track-order"
                  className="hover:text-[#0f5c52] transition-colors"
                >
                  {dict.nav.trackOrder}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="hover:text-[#0f5c52] transition-colors"
                >
                  {dict.nav.admin}
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Counter Info */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#142220]">
              {dict.footer.storeInfo}
            </h3>
            <p className="flex items-start gap-2 text-sm text-[#52615e]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0f5c52]" />
              <span>Main Market Road, Near Hospital Chowk, Uttar Pradesh</span>
            </p>
            <p className="flex items-center gap-2 text-sm text-[#52615e]">
              <Phone className="h-4 w-4 shrink-0 text-[#0f5c52]" />
              <a
                href="tel:+919839042155"
                className="font-medium text-[#142220] hover:text-[#0f5c52]"
              >
                +91 98390 42155
              </a>
            </p>
            <p className="text-xs text-[#52615e]">{dict.store.openHours}</p>
          </div>
        </div>

        {/* Clinical safety banner */}
        <div className="mt-8 flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p className="leading-relaxed">{dict.store.disclaimer}</p>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-[#e6e1d8] pt-5 text-xs text-[#52615e] sm:flex-row">
          <p>© {new Date().getFullYear()} {dict.footer.rights}</p>
          <p>Batch-verified dispensing • Local Counter & Delivery</p>
        </div>
      </div>
    </footer>
  );
}