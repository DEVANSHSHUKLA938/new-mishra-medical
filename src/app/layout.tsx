import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PharmacyProvider } from "@/context/PharmacyContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "New Mishra Medical Store — Genuine Medicines & Pharmacist Verification",
  description:
    "Neighborhood pharmacy for daily OTC essentials, doctor-prescribed medicines, rare salt requests, and transparent order tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${fraunces.variable}`}>
      <body className="min-h-screen flex flex-col font-sans selection:bg-emerald-900 selection:text-white">
        <PharmacyProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
            {children}
          </main>
          <Footer />
        </PharmacyProvider>
      </body>
    </html>
  );
}