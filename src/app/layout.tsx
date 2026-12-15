import type { Metadata } from "next";
import "./globals.css";
import { PharmacyProvider } from "@/context/PharmacyContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { STORE_CONFIG } from "@/config/store";

export const metadata: Metadata = {
  title: `${STORE_CONFIG.name} — Trusted Local Pharmacy`,
  description:
    "Order genuine OTC healthcare essentials or upload your doctor's prescription for verified dispensing, fast store pickup, and local delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        <PharmacyProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
            {children}
          </main>
          <Footer />
        </PharmacyProvider>
      </body>
    </html>
  );
}