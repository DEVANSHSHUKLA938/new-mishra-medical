import {
  Language,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  StockStatus,
} from "@/types/pharmacy";

export interface Dictionary {
  store: {
    name: string;
    tagline: string;
    openHours: string;
    pharmacistBadge: string;
    disclaimer: string;
  };
  nav: {
    medicines: string;
    requestMedicine: string;
    trackOrder: string;
    admin: string;
    cart: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaRequest: string;
    ctaTrack: string;
    visitorTitle: string;
    visitorText: string;
  };
  catalog: {
    searchPlaceholder: string;
    allCategories: string;
    allTypes: string;
    otcOnly: string;
    rxOnly: string;
    clearFilters: string;
    resultsCount: string;
    emptyTitle: string;
    emptySubtitle: string;
    addToCart: string;
    inCart: string;
    requestInstead: string;
    saltLabel: string;
    brandLabel: string;
    packLabel: string;
    otcBadge: string;
    rxBadge: string;
  };
  cart: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptySubtitle: string;
    browseBtn: string;
    rxNoticeTitle: string;
    rxNoticeText: string;
    customerSection: string;
    nameLabel: string;
    phoneLabel: string;
    fulfillmentSection: string;
    pickupOption: string;
    deliveryOption: string;
    pickupSlotLabel: string;
    addressLabel: string;
    landmarkLabel: string;
    pincodeLabel: string;
    paymentSection: string;
    subtotalLabel: string;
    deliveryFeeLabel: string;
    freeLabel: string;
    totalLabel: string;
    placeOrderBtn: string;
    payAndOrderBtn: string;
    processingBtn: string;
  };
  request: {
    title: string;
    subtitle: string;
    medicineLabel: string;
    saltLabel: string;
    nameLabel: string;
    phoneLabel: string;
    cityLabel: string;
    notesLabel: string;
    submitBtn: string;
    whatsappBtn: string;
    successTitle: string;
    successText: string;
  };
  track: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchBtn: string;
    noOrdersTitle: string;
    noOrdersText: string;
    pharmacistNoteLabel: string;
    reuploadTitle: string;
    reuploadBtn: string;
  };
  footer: {
    quickLinks: string;
    storeInfo: string;
    licenseNote: string;
    rights: string;
  };
}

export const DICTIONARIES: Record<Language, Dictionary> = {
  en: {
    store: {
      name: "New Mishra Medical Store",
      tagline: "Trusted Neighborhood Pharmacy",
      openHours: "Open Daily: 8:00 AM – 10:00 PM",
      pharmacistBadge: "Licensed Pharmacist On Duty",
      disclaimer:
        "Prescription (Rx) medicines are dispensed only after our registered pharmacist verifies a valid doctor's prescription. Self-medication can be harmful.",
    },
    nav: {
      medicines: "Medicines",
      requestMedicine: "Request Rare Salt",
      trackOrder: "Track Order",
      admin: "Pharmacist",
      cart: "Cart",
    },
    hero: {
      eyebrow: "Verified Local Pharmacy • OTC & Rx",
      title: "Genuine medicines, checked by a real pharmacist.",
      subtitle:
        "Search by medicine name or active salt. Pick up OTC essentials directly at the counter, or upload your doctor's prescription for verified dispensing.",
      ctaRequest: "Ask for a Rare Medicine",
      ctaTrack: "Track Your Order",
      visitorTitle: "Visiting from out of town?",
      visitorText:
        "Check availability before walking over—we keep common salts in stock and arrange special brands on request.",
    },
    catalog: {
      searchPlaceholder: "Search by medicine name, salt (e.g. Paracetamol), or brand...",
      allCategories: "All Categories",
      allTypes: "All (Rx & OTC)",
      otcOnly: "OTC Only (No Rx)",
      rxOnly: "Prescription (Rx)",
      clearFilters: "Reset",
      resultsCount: "medicines available",
      emptyTitle: "Didn't find that medicine?",
      emptySubtitle:
        "Send us the medicine name or salt and our pharmacist will check stock or arrange it for you.",
      addToCart: "Add to Cart",
      inCart: "In Cart",
      requestInstead: "Request Stock",
      saltLabel: "Salt",
      brandLabel: "Maker",
      packLabel: "Pack",
      otcBadge: "OTC • No Rx",
      rxBadge: "Rx Required",
    },
    cart: {
      title: "Your Medicine Bag",
      subtitle: "Review quantities, attach a prescription if needed, and choose pickup or local delivery.",
      emptyTitle: "Your bag is empty",
      emptySubtitle: "Add daily essentials or prescribed medicines from the catalog to get started.",
      browseBtn: "Browse Medicines",
      rxNoticeTitle: "Doctor's Prescription Required",
      rxNoticeText:
        "Your bag includes prescription (Rx) items. Please upload a clear photo or PDF of your prescription so our pharmacist can verify it.",
      customerSection: "Patient / Customer Details",
      nameLabel: "Full Name",
      phoneLabel: "10-Digit Mobile Number",
      fulfillmentSection: "Pickup or Local Delivery",
      pickupOption: "Store Counter Pickup",
      deliveryOption: "Local Home Delivery",
      pickupSlotLabel: "Preferred Pickup Window",
      addressLabel: "House / Street Address",
      landmarkLabel: "Nearby Landmark (Optional)",
      pincodeLabel: "6-Digit PIN Code",
      paymentSection: "Payment Method",
      subtotalLabel: "Medicines Total",
      deliveryFeeLabel: "Local Delivery",
      freeLabel: "Free",
      totalLabel: "Payable Amount",
      placeOrderBtn: "Confirm Order",
      payAndOrderBtn: "Verify Payment & Place Order",
      processingBtn: "Processing...",
    },
    request: {
      title: "Request a Medicine or Rare Salt",
      subtitle:
        "Can't see your prescribed brand in our list? Share the details below—our pharmacist will call you back with availability and price.",
      medicineLabel: "Medicine Name",
      saltLabel: "Salt / Strength (Optional)",
      nameLabel: "Your Name",
      phoneLabel: "10-Digit Mobile Number",
      cityLabel: "Locality / Visiting From (Optional)",
      notesLabel: "Extra Notes (Pack size, urgency, etc.)",
      submitBtn: "Send Request to Pharmacist",
      whatsappBtn: "Ask Directly on WhatsApp",
      successTitle: "Request received",
      successText: "Our counter pharmacist has logged your request and will call you shortly.",
    },
    track: {
      title: "Track Your Order",
      subtitle: "Enter your Order ID (e.g. NMM-...) or 10-digit mobile number to check live status.",
      searchPlaceholder: "Order ID or 10-digit mobile number",
      searchBtn: "Check Status",
      noOrdersTitle: "No matching orders found",
      noOrdersText: "Double-check your Order ID or mobile number, or place a new order from the store.",
      pharmacistNoteLabel: "Note from Pharmacist",
      reuploadTitle: "Pharmacist requested a clearer prescription",
      reuploadBtn: "Upload Clearer Prescription",
    },
    footer: {
      quickLinks: "Quick Links",
      storeInfo: "Store Counter",
      licenseNote: "All medicines are sourced from authorized distributors with proper batch & expiry checks.",
      rights: "New Mishra Medical Store. All rights reserved.",
    },
  },

  hinglish: {
    store: {
      name: "New Mishra Medical Store",
      tagline: "Bharosemand Local Medical Store",
      openHours: "Rozana Khula: Subah 8:00 – Raat 10:00",
      pharmacistBadge: "Registered Pharmacist Counter Par",
      disclaimer:
        "Prescription (Rx) dawaiyan sirf hamare registered pharmacist dwara doctor ka sahi parcha check karne ke baad hi di jati hain.",
    },
    nav: {
      medicines: "Dawaiyan",
      requestMedicine: "Dawai Mangwayein",
      trackOrder: "Order Track",
      admin: "Pharmacist",
      cart: "Cart",
    },
    hero: {
      eyebrow: "Asli Dawaiyan • OTC aur Rx Verification",
      title: "Asli dawaiyan, pharmacist ki dekh-rekh mein.",
      subtitle:
        "Dawai ke naam ya salt se search karein. Rozmarra ki OTC dawai seedha order karein, ya doctor ka parcha upload karke Rx dawai mangwayein.",
      ctaRequest: "Rare Dawai Puchhein",
      ctaTrack: "Order Status Dekhein",
      visitorTitle: "Bahar se aaye hain?",
      visitorText:
        "Aane se pehle stock confirm kar lein—common salts hamesha milte hain aur special brands hum arrange kara dete hain.",
    },
    catalog: {
      searchPlaceholder: "Dawai ka naam, salt (jaise Paracetamol) ya company likhein...",
      allCategories: "Sabhi Categories",
      allTypes: "Sabhi (Rx aur OTC)",
      otcOnly: "Sirf OTC (Bina Parcha)",
      rxOnly: "Sirf Rx (Parcha Zaroori)",
      clearFilters: "Reset",
      resultsCount: "dawaiyan uplabdh",
      emptyTitle: "Yeh dawai list mein nahi mili?",
      emptySubtitle:
        "Humein dawai ka naam ya salt bhej dein—pharmacist stock check karke aapko call kar lenge.",
      addToCart: "Cart Mein Dalein",
      inCart: "Cart Mein Hai",
      requestInstead: "Stock Puchhein",
      saltLabel: "Salt",
      brandLabel: "Company",
      packLabel: "Pack",
      otcBadge: "OTC • Bina Parcha",
      rxBadge: "Parcha Zaroori",
    },
    cart: {
      title: "Aapka Medicine Bag",
      subtitle: "Dawaiyan check karein, zaroorat ho to parcha upload karein, aur pickup ya delivery chunein.",
      emptyTitle: "Cart abhi khali hai",
      emptySubtitle: "Store se apni zaroorat ki dawaiyan select karein.",
      browseBtn: "Dawaiyan Dekhein",
      rxNoticeTitle: "Doctor Ka Parcha Zaroori Hai",
      rxNoticeText:
        "Aapke cart mein Rx dawaiyan hain. Kripya doctor ke parche ki saaf photo ya PDF upload karein.",
      customerSection: "Grahak Ki Jankari",
      nameLabel: "Poora Naam",
      phoneLabel: "10-Digit Mobile Number",
      fulfillmentSection: "Pickup ya Local Delivery",
      pickupOption: "Dukaan Se Pickup",
      deliveryOption: "Ghar Par Local Delivery",
      pickupSlotLabel: "Pickup Ka Samay",
      addressLabel: "Ghar / Mohalle Ka Pata",
      landmarkLabel: "Aas-paas Ki Pehchan (Optional)",
      pincodeLabel: "6-Digit PIN Code",
      paymentSection: "Payment Ka Tarika",
      subtotalLabel: "Dawaiyon Ka Total",
      deliveryFeeLabel: "Local Delivery Charge",
      freeLabel: "Free",
      totalLabel: "Kul Rashi",
      placeOrderBtn: "Order Confirm Karein",
      payAndOrderBtn: "Payment Verify Karke Order Karein",
      processingBtn: "Process Ho Raha Hai...",
    },
    request: {
      title: "Rare Dawai Ya Salt Mangwayein",
      subtitle:
        "Agar doctor ki likhi hui dawai list mein nahi dikh rahi, to neeche detail bhar dein—pharmacist jaldi call karenge.",
      medicineLabel: "Dawai Ka Naam",
      saltLabel: "Salt / Power (Optional)",
      nameLabel: "Aapka Naam",
      phoneLabel: "10-Digit Mobile Number",
      cityLabel: "Mohalla / Shehar (Optional)",
      notesLabel: "Koi Khaas Baat (Pack size, jaldi chahiye, etc.)",
      submitBtn: "Pharmacist Ko Request Bhejein",
      whatsappBtn: "Seedha WhatsApp Par Puchhein",
      successTitle: "Request mil gayi hai",
      successText: "Hamare pharmacist ne aapki request note kar li hai aur jaldi sampark karenge.",
    },
    track: {
      title: "Apna Order Track Karein",
      subtitle: "Order ID (jaise NMM-...) ya apna 10-digit mobile number daal kar status dekhein.",
      searchPlaceholder: "Order ID ya 10-digit mobile number",
      searchBtn: "Status Dekhein",
      noOrdersTitle: "Koi order nahi mila",
      noOrdersText: "Apna Order ID ya mobile number ek baar dobara check karein.",
      pharmacistNoteLabel: "Pharmacist Ka Sandesh",
      reuploadTitle: "Pharmacist ne saaf parcha dubara manga hai",
      reuploadBtn: "Naya Parcha Upload Karein",
    },
    footer: {
      quickLinks: "Zaroori Links",
      storeInfo: "Dukaan Ka Pata",
      licenseNote: "Sabhi dawaiyan authorized distributors se proper batch aur expiry check ke baad li jati hain.",
      rights: "New Mishra Medical Store. Sabhi adhikar surakshit.",
    },
  },

  hi: {
    store: {
      name: "न्यू मिश्रा मेडिकल स्टोर",
      tagline: "भरोसेमंद स्थानीय मेडिकल स्टोर",
      openHours: "प्रतिदिन खुला: सुबह 8:00 – रात 10:00",
      pharmacistBadge: "पंजीकृत फार्मासिस्ट उपलब्ध",
      disclaimer:
        "प्रिस्क्रिप्शन (Rx) दवाएं केवल हमारे पंजीकृत फार्मासिस्ट द्वारा डॉक्टर का वैध पर्चा जांचने के बाद ही दी जाती हैं।",
    },
    nav: {
      medicines: "दवाएं",
      requestMedicine: "दवा मंगवाएं",
      trackOrder: "ऑर्डर ट्रैक",
      admin: "फार्मासिस्ट",
      cart: "कार्ट",
    },
    hero: {
      eyebrow: "असली दवाएं • OTC एवं Rx सत्यापन",
      title: "असली दवाएं, अनुभवी फार्मासिस्ट की देखरेख में।",
      subtitle:
        "दवा के नाम या सॉल्ट से खोजें। सामान्य OTC दवाएं सीधे ऑर्डर करें या डॉक्टर का पर्चा अपलोड करके Rx दवाएं मंगवाएं।",
      ctaRequest: "दुर्लभ दवा पूछें",
      ctaTrack: "ऑर्डर की स्थिति देखें",
      visitorTitle: "बाहर से आए हैं?",
      visitorText:
        "आने से पहले दवा की उपलब्धता जांच लें—सामान्य सॉल्ट हमेशा उपलब्ध हैं और विशेष ब्रांड हम मंगवा देते हैं।",
    },
    catalog: {
      searchPlaceholder: "दवा का नाम, सॉल्ट (जैसे Paracetamol) या कंपनी खोजें...",
      allCategories: "सभी श्रेणियां",
      allTypes: "सभी (Rx और OTC)",
      otcOnly: "केवल OTC (बिना पर्चा)",
      rxOnly: "केवल Rx (पर्चा आवश्यक)",
      clearFilters: "रीसेट",
      resultsCount: "दवाएं उपलब्ध",
      emptyTitle: "यह दवा सूची में नहीं मिली?",
      emptySubtitle:
        "हमें दवा का नाम या सॉल्ट भेजें—हमारे फार्मासिस्ट स्टॉक जांचकर आपको कॉल करेंगे।",
      addToCart: "कार्ट में जोड़ें",
      inCart: "कार्ट में है",
      requestInstead: "स्टॉक पूछें",
      saltLabel: "सॉल्ट",
      brandLabel: "कंपनी",
      packLabel: "पैक",
      otcBadge: "OTC • बिना पर्चा",
      rxBadge: "पर्चा आवश्यक",
    },
    cart: {
      title: "आपका दवा बैग",
      subtitle: "मात्रा जांचें, आवश्यकता हो तो पर्चा अपलोड करें और पिकअप या डिलीवरी चुनें।",
      emptyTitle: "आपका कार्ट खाली है",
      emptySubtitle: "ऑर्डर शुरू करने के लिए सूची से अपनी आवश्यक दवाएं जोड़ें।",
      browseBtn: "दवाएं देखें",
      rxNoticeTitle: "डॉक्टर का पर्चा आवश्यक है",
      rxNoticeText:
        "आपके कार्ट में Rx दवाएं हैं। कृपया डॉक्टर के पर्चे की साफ फोटो या PDF अपलोड करें।",
      customerSection: "ग्राहक का विवरण",
      nameLabel: "पूरा नाम",
      phoneLabel: "10 अंकों का मोबाइल नंबर",
      fulfillmentSection: "पिकअप या स्थानीय डिलीवरी",
      pickupOption: "दुकान से पिकअप",
      deliveryOption: "स्थानीय होम डिलीवरी",
      pickupSlotLabel: "पिकअप का समय",
      addressLabel: "घर / मोहल्ले का पता",
      landmarkLabel: "आस-पास की पहचान (वैकल्पिक)",
      pincodeLabel: "6 अंकों का पिन कोड",
      paymentSection: "भुगतान का तरीका",
      subtotalLabel: "दवाओं का कुल मूल्य",
      deliveryFeeLabel: "डिलीवरी शुल्क",
      freeLabel: "निःशुल्क",
      totalLabel: "कुल देय राशि",
      placeOrderBtn: "ऑर्डर कन्फर्म करें",
      payAndOrderBtn: "भुगतान सत्यापित कर ऑर्डर करें",
      processingBtn: "प्रक्रिया जारी है...",
    },
    request: {
      title: "दुर्लभ दवा या सॉल्ट मंगवाएं",
      subtitle:
        "यदि डॉक्टर की लिखी दवा सूची में नहीं मिल रही है, तो नीचे विवरण भरें—फार्मासिस्ट शीघ्र ही कॉल करेंगे।",
      medicineLabel: "दवा का नाम",
      saltLabel: "सॉल्ट / पावर (वैकल्पिक)",
      nameLabel: "आपका नाम",
      phoneLabel: "10 अंकों का मोबाइल नंबर",
      cityLabel: "मोहल्ला / शहर (वैकल्पिक)",
      notesLabel: "अतिरिक्त जानकारी",
      submitBtn: "फार्मासिस्ट को अनुरोध भेजें",
      whatsappBtn: "सीधे WhatsApp पर पूछें",
      successTitle: "अनुरोध प्राप्त हुआ",
      successText: "हमारे फार्मासिस्ट ने आपका अनुरोध दर्ज कर लिया है और शीघ्र ही संपर्क करेंगे।",
    },
    track: {
      title: "अपना ऑर्डर ट्रैक करें",
      subtitle: "स्थिति देखने के लिए ऑर्डर आईडी या 10 अंकों का मोबाइल नंबर दर्ज करें।",
      searchPlaceholder: "ऑर्डर आईडी या 10 अंकों का मोबाइल नंबर",
      searchBtn: "स्थिति देखें",
      noOrdersTitle: "कोई ऑर्डर नहीं मिला",
      noOrdersText: "कृपया ऑर्डर आईडी या मोबाइल नंबर दोबारा जांचें।",
      pharmacistNoteLabel: "फार्मासिस्ट का संदेश",
      reuploadTitle: "फार्मासिस्ट ने साफ पर्चा दोबारा मांगा है",
      reuploadBtn: "नया पर्चा अपलोड करें",
    },
    footer: {
      quickLinks: "त्वरित लिंक",
      storeInfo: "दुकान का पता",
      licenseNote: "सभी दवाएं अधिकृत वितरकों से बैच और एक्सपायरी जांच के बाद ही ली जाती हैं।",
      rights: "न्यू मिश्रा मेडिकल स्टोर। सर्वाधिकार सुरक्षित।",
    },
  },
};

export function getStockLabel(status: StockStatus, lang: Language): string {
  const labels: Record<StockStatus, Record<Language, string>> = {
    IN_STOCK: {
      en: "In Stock",
      hinglish: "Stock Mein Hai",
      hi: "उपलब्ध है",
    },
    LOW_STOCK: {
      en: "Few Strips Left",
      hinglish: "Kam Stock Bacha Hai",
      hi: "कम स्टॉक बचा है",
    },
    ON_REQUEST: {
      en: "On Request",
      hinglish: "Order Par Mangwayenge",
      hi: "अनुरोध पर उपलब्ध",
    },
  };
  return labels[status][lang];
}

export function getOrderStatusLabel(
  status: OrderStatus,
  lang: Language
): string {
  const labels: Record<OrderStatus, Record<Language, string>> = {
    PENDING_RX_VERIFICATION: {
      en: "Pending Rx Verification",
      hinglish: "Parcha Check Ho Raha Hai",
      hi: "पर्चा जांच के लिए लंबित",
    },
    CLARIFICATION_NEEDED: {
      en: "Clearer Rx Needed",
      hinglish: "Saaf Parcha Chahiye",
      hi: "साफ पर्चा आवश्यक है",
    },
    APPROVED: {
      en: "Approved by Pharmacist",
      hinglish: "Pharmacist Dwara Approved",
      hi: "फार्मासिस्ट द्वारा स्वीकृत",
    },
    READY_FOR_PICKUP: {
      en: "Ready at Counter",
      hinglish: "Counter Par Tayyar Hai",
      hi: "काउंटर पर तैयार है",
    },
    DISPATCHED: {
      en: "Out for Local Delivery",
      hinglish: "Delivery Ke Liye Nikla",
      hi: "डिलीवरी के लिए निकला",
    },
    COMPLETED: {
      en: "Completed",
      hinglish: "Poora Ho Gaya",
      hi: "पूर्ण हो गया",
    },
    CANCELLED: {
      en: "Cancelled",
      hinglish: "Cancel Ho Gaya",
      hi: "रद्द कर दिया गया",
    },
  };
  return labels[status][lang];
}

export function getPaymentMethodLabel(
  method: PaymentMethod,
  lang: Language
): string {
  const labels: Record<PaymentMethod, Record<Language, string>> = {
    UPI: {
      en: "UPI (GPay / PhonePe / Paytm)",
      hinglish: "UPI (GPay / PhonePe / Paytm)",
      hi: "UPI (GPay / PhonePe / Paytm)",
    },
    CARD: {
      en: "Debit / Credit Card",
      hinglish: "Debit / Credit Card",
      hi: "डेबिट / क्रेडिट कार्ड",
    },
    NETBANKING: {
      en: "Net Banking",
      hinglish: "Net Banking",
      hi: "नेट बैंकिंग",
    },
    PAY_AT_COUNTER: {
      en: "Pay at Counter / Cash on Delivery",
      hinglish: "Counter Par / Cash on Delivery",
      hi: "काउंटर पर / कैश ऑन डिलीवरी",
    },
  };
  return labels[method][lang];
}

export function getPaymentStatusLabel(
  status: PaymentStatus,
  lang: Language
): string {
  const labels: Record<PaymentStatus, Record<Language, string>> = {
    PAID: {
      en: "Paid (Verified)",
      hinglish: "Paid (Verified)",
      hi: "भुगतान सफल",
    },
    PENDING: {
      en: "Payment Pending",
      hinglish: "Payment Baki Hai",
      hi: "भुगतान लंबित",
    },
    FAILED: {
      en: "Payment Failed",
      hinglish: "Payment Fail Hua",
      hi: "भुगतान विफल",
    },
    PAY_AT_COUNTER: {
      en: "Pay on Pickup / Delivery",
      hinglish: "Pickup / Delivery Par Dein",
      hi: "पिकअप / डिलीवरी पर भुगतान",
    },
  };
  return labels[status][lang];
}