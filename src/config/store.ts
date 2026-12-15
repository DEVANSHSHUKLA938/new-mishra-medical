export const STORE_CONFIG = {
  name: "New Mishra Medical Store",
  taglineEn: "Trusted Local Pharmacy • Genuine Medicines • Fast Store Pickup",
  taglineHinglish: "Bharosemand Medical Store • Asli Dawaiyan • Fast Store Pickup",
  taglineHi: "भरोसेमंद मेडिकल स्टोर • असली दवाइयां • तेज़ स्टोर पिकअप",
  addressEn: "Main Market Road, Near Bus Stand, Robertsganj, Sonbhadra, UP - 231216",
  addressHinglish: "Main Market Road, Bus Stand ke paas, Robertsganj, Sonbhadra, UP - 231216",
  addressHi: "मेन मार्केट रोड, बस स्टैंड के पास, रॉबर्ट्सगंज, सोनभद्र, उत्तर प्रदेश - 231216",
  phoneDisplay: "+91 98765 43210",
  whatsappNumber: "919876543210", // Country code + 10-digit number without '+'
  drugLicenseNo: "UP-SON-20B/21B-2024-0148",
  pharmacistName: "R. K. Mishra (Reg. Pharmacist)",
  timingsEn: "Open Daily: 8:00 AM – 10:00 PM",
  timingsHinglish: "Rozana Khula: Subah 8:00 – Raat 10:00",
  timingsHi: "रोज़ाना खुला: सुबह 8:00 – रात 10:00 बजे",
  serviceablePincodes: ["231216", "231206", "231207", "231215", "231220"],
  pickupWindows: [
    "Within 30 mins (Express Pickup)",
    "Today: 10:00 AM – 1:00 PM",
    "Today: 1:00 PM – 5:00 PM",
    "Today: 5:00 PM – 9:30 PM",
    "Tomorrow Morning: 8:30 AM – 11:30 AM",
  ],
  disclaimerEn:
    "OTC and general healthcare essentials can be ordered directly. However, all prescription (Rx) medicines are dispensed strictly against a valid doctor's prescription verified by our registered pharmacist. We do not provide self-medication or dosage advice.",
  disclaimerHinglish:
    "OTC aur general healthcare items bina parche ke order kiye ja sakte hain. Lekin sabhi prescription (Rx) dawaiyan sirf valid doctor ke parche aur registered pharmacist ki jaanch ke baad hi di jayengi. Hum bina doctor ki salah ke koi dawai ya dosage nahi batate.",
  disclaimerHi:
    "ओटीसी (OTC) और सामान्य हेल्थकेयर उत्पाद बिना पर्चे के ऑर्डर किए जा सकते हैं। हालांकि, सभी प्रिस्क्रिप्शन (Rx) दवाइयां केवल मान्य डॉक्टर के पर्चे और हमारे रजिस्टर्ड फार्मासिस्ट की जांच के बाद ही दी जाएंगी। हम बिना डॉक्टर की सलाह के कोई दवा या खुराक नहीं बताते।",
} as const;

export function buildWhatsAppInquiryUrl(params: {
  medicineName: string;
  saltOrStrength?: string;
  customerName?: string;
  visitorCity?: string;
  notes?: string;
}): string {
  const lines = [
    `Namaste ${STORE_CONFIG.name},`,
    `Mujhe is dawai ki availability check karni hai:`,
    `• Medicine: ${params.medicineName}`,
  ];

  if (params.saltOrStrength?.trim()) {
    lines.push(`• Salt / Strength: ${params.saltOrStrength.trim()}`);
  }
  if (params.customerName?.trim()) {
    lines.push(`• Name: ${params.customerName.trim()}`);
  }
  if (params.visitorCity?.trim()) {
    lines.push(`• Coming from / City: ${params.visitorCity.trim()}`);
  }
  if (params.notes?.trim()) {
    lines.push(`• Note: ${params.notes.trim()}`);
  }

  lines.push(`Kripya batayein ki yeh stock mein hai ya arrange ho sakti hai?`);

  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    lines.join("\n")
  )}`;
}