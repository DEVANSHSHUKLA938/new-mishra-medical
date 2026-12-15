import { Language, OrderStatus, StockStatus } from "@/types/pharmacy";

export interface Dictionary {
  nav: {
    medicines: string;
    requestMedicine: string;
    trackOrder: string;
    admin: string;
    cart: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    visitorNoteTitle: string;
    visitorNoteBody: string;
    requestCta: string;
    trackCta: string;
  };
  filters: {
    searchPlaceholder: string;
    allCategories: string;
    allTypes: string;
    rxOnly: string;
    otcOnly: string;
    clearFilters: string;
    showingCount: string;
  };
  card: {
    rxBadge: string;
    otcBadge: string;
    saltLabel: string;
    brandLabel: string;
    packLabel: string;
    addToCart: string;
    added: string;
    requestAvailability: string;
    outOfStockNote: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyBody: string;
    browseCatalog: string;
    rxRequiredBannerTitle: string;
    rxRequiredBannerBody: string;
    otcOnlyBannerTitle: string;
    otcOnlyBannerBody: string;
    fulfillmentTitle: string;
    storePickup: string;
    storePickupDesc: string;
    localDelivery: string;
    localDeliveryDesc: string;
    customerDetails: string;
    fullName: string;
    phone: string;
    pickupWindow: string;
    address: string;
    landmark: string;
    pincode: string;
    deliveryNotes: string;
    orderSummary: string;
    totalPayable: string;
    payAtStoreOrDelivery: string;
    placeOrder: string;
    placingOrder: string;
    orderSuccessTitle: string;
    orderSuccessBody: string;
    trackThisOrder: string;
  };
  prescription: {
    title: string;
    subtitle: string;
    chooseFile: string;
    replaceFile: string;
    removeFile: string;
    helper: string;
    pdfPreviewLabel: string;
    requiredWarning: string;
  };
  track: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchBtn: string;
    noOrdersFound: string;
    recentOrders: string;
    pharmacistNoteLabel: string;
    reuploadTitle: string;
    reuploadBtn: string;
    reuploadSuccess: string;
  };
  request: {
    title: string;
    subtitle: string;
    medicineName: string;
    saltOrStrength: string;
    yourName: string;
    yourPhone: string;
    visitorCity: string;
    notes: string;
    submitBtn: string;
    whatsappBtn: string;
    successTitle: string;
    successBody: string;
  };
  admin: {
    title: string;
    subtitle: string;
    tabOrders: string;
    tabInventory: string;
    tabRequests: string;
  };
  footer: {
    disclaimerTitle: string;
    licenseLabel: string;
    pharmacistLabel: string;
    quickLinks: string;
  };
}

export const DICTIONARY: Record<Language, Dictionary> = {
  en: {
    nav: {
      medicines: "Medicines",
      requestMedicine: "Request Medicine",
      trackOrder: "Track Order",
      admin: "Pharmacist",
      cart: "Cart",
    },
    hero: {
      badge: "Hybrid Pharmacy • Rx Verified & OTC Ready",
      title: "Genuine Medicines for Local Families & City Visitors",
      subtitle:
        "Search by medicine name or active salt. Order OTC essentials directly, or upload your doctor's prescription for verified dispensing.",
      visitorNoteTitle: "Visiting from a Tier-1 or Tier-2 city?",
      visitorNoteBody:
        "Check availability before you visit or reserve for fast Store Pickup at Main Market Road.",
      requestCta: "Check Rare Medicine",
      trackCta: "Track Existing Order",
    },
    filters: {
      searchPlaceholder: "Search by medicine name, salt (e.g. Paracetamol, Telmisartan)...",
      allCategories: "All Categories",
      allTypes: "All (Rx & OTC)",
      rxOnly: "Rx Required Only",
      otcOnly: "OTC / No Rx Only",
      clearFilters: "Clear Filters",
      showingCount: "medicines found",
    },
    card: {
      rxBadge: "Rx Required",
      otcBadge: "OTC • No Rx",
      saltLabel: "Salt",
      brandLabel: "Brand",
      packLabel: "Pack",
      addToCart: "Add to Cart",
      added: "In Cart",
      requestAvailability: "Check Availability",
      outOfStockNote: "Available on prior request",
    },
    cart: {
      title: "Your Medicine Order",
      emptyTitle: "Your cart is empty",
      emptyBody: "Add medicines or healthcare essentials from the catalog to start an order.",
      browseCatalog: "Browse Medicines",
      rxRequiredBannerTitle: "Doctor's Prescription (Parcha) Required",
      rxRequiredBannerBody:
        "Your cart contains prescription (Rx) medicine(s). Please upload a clear photo or PDF of a valid doctor's prescription to place this order.",
      otcOnlyBannerTitle: "No Prescription Required",
      otcOnlyBannerBody:
        "Your cart contains only OTC / general healthcare items. You can place this order directly.",
      fulfillmentTitle: "How would you like to receive your order?",
      storePickup: "Store Pickup",
      storePickupDesc: "Best for city visitors & quick counter collection. Zero delivery fee.",
      localDelivery: "Local Delivery",
      localDeliveryDesc: "Home delivery in serviceable local pincodes.",
      customerDetails: "Patient / Customer Details",
      fullName: "Full Name",
      phone: "10-Digit Mobile Number",
      pickupWindow: "Preferred Pickup Time",
      address: "House / Mohalla / Street Address",
      landmark: "Nearby Landmark (Required for easy location)",
      pincode: "6-Digit Pincode",
      deliveryNotes: "Delivery Notes (Optional)",
      orderSummary: "Order Summary",
      totalPayable: "Estimated Total (MRP)",
      payAtStoreOrDelivery: "Pay via Cash / UPI at store pickup or on delivery after pharmacist verification.",
      placeOrder: "Place Order",
      placingOrder: "Placing Order...",
      orderSuccessTitle: "Order Placed Successfully",
      orderSuccessBody: "Save your Order ID below to track prescription verification and pickup/delivery status.",
      trackThisOrder: "Track This Order",
    },
    prescription: {
      title: "Upload Doctor's Prescription (Parcha)",
      subtitle: "Accepted formats: JPG, PNG, WEBP, or PDF (Max 5 MB)",
      chooseFile: "Select Prescription Photo / PDF",
      replaceFile: "Change File",
      removeFile: "Remove",
      helper: "Ensure doctor's name, date, and medicine names are clearly readable.",
      pdfPreviewLabel: "PDF Document Attached",
      requiredWarning: "Prescription upload is mandatory before placing this order.",
    },
    track: {
      title: "Track Your Order & Rx Status",
      subtitle: "Enter your Order ID (e.g. NMM-...) or 10-digit mobile number.",
      searchPlaceholder: "Enter Order ID or 10-digit Mobile Number",
      searchBtn: "Check Status",
      noOrdersFound: "No matching orders found. Please check your Order ID or phone number.",
      recentOrders: "Your Recent Orders on This Device",
      pharmacistNoteLabel: "Pharmacist Note",
      reuploadTitle: "Pharmacist requested a clearer prescription",
      reuploadBtn: "Submit Updated Prescription",
      reuploadSuccess: "Updated prescription submitted for re-verification.",
    },
    request: {
      title: "Request Medicine / Check Availability",
      subtitle:
        "Looking for a specific brand, chronic refill, or rare medicine? Submit a quick request or message us directly on WhatsApp.",
      medicineName: "Medicine Name",
      saltOrStrength: "Salt / Strength (Optional, e.g. 500mg)",
      yourName: "Your Name",
      yourPhone: "10-Digit Mobile Number",
      visitorCity: "Your City / Area (Optional, e.g. Lucknow, Varanasi, Local)",
      notes: "Quantity or Additional Notes (Optional)",
      submitBtn: "Save Availability Request",
      whatsappBtn: "Check Fast on WhatsApp",
      successTitle: "Request Saved",
      successBody: "Our pharmacist will check stock and contact you shortly. You can also send this directly on WhatsApp for a faster reply.",
    },
    admin: {
      title: "Pharmacist & Inventory Console",
      subtitle: "Review prescriptions, update order statuses, manage stock, and bulk import medicines.",
      tabOrders: "Orders & Rx Queue",
      tabInventory: "Medicine Inventory",
      tabRequests: "Availability Requests",
    },
    footer: {
      disclaimerTitle: "Medical & Regulatory Disclaimer",
      licenseLabel: "Drug License",
      pharmacistLabel: "Supervising Pharmacist",
      quickLinks: "Quick Links",
    },
  },
  hinglish: {
    nav: {
      medicines: "Dawaiyan",
      requestMedicine: "Dawai Mangwayein",
      trackOrder: "Order Track",
      admin: "Pharmacist",
      cart: "Cart",
    },
    hero: {
      badge: "Hybrid Pharmacy • Rx Verified & OTC Uplabdh",
      title: "Sthaniya Parivaron aur Bahar se Aaye Logon ke liye Asli Dawaiyan",
      subtitle:
        "Dawai ke naam ya salt se khojein. OTC items seedha order karein, aur prescription (Rx) dawaiyon ke liye doctor ka parcha upload karein.",
      visitorNoteTitle: "Kya aap kisi bade shehar (Tier-1/2) se aaye hain?",
      visitorNoteBody:
        "Dukaan par aane se pehle availability check karein ya Main Market Road se fast Store Pickup reserve karein.",
      requestCta: "Rare Dawai Poochhein",
      trackCta: "Purana Order Track Karein",
    },
    filters: {
      searchPlaceholder: "Dawai ka naam ya salt likhein (jaise Paracetamol, Telmisartan)...",
      allCategories: "Sabhi Categories",
      allTypes: "Sabhi (Rx aur OTC)",
      rxOnly: "Sirf Parche Wali (Rx)",
      otcOnly: "Bina Parche Wali (OTC)",
      clearFilters: "Filter Hatayein",
      showingCount: "dawaiyan mili",
    },
    card: {
      rxBadge: "Parcha Zaroori (Rx)",
      otcBadge: "OTC • Bina Parche",
      saltLabel: "Salt",
      brandLabel: "Company",
      packLabel: "Pack",
      addToCart: "Cart mein Jodein",
      added: "Cart mein Hai",
      requestAvailability: "Availability Poochhein",
      outOfStockNote: "Order par mangwayi ja sakti hai",
    },
    cart: {
      title: "Aapka Dawai Order",
      emptyTitle: "Aapka cart khali hai",
      emptyBody: "Order shuru karne ke liye catalog se dawaiyan ya healthcare items jodein.",
      browseCatalog: "Dawaiyan Dekhein",
      rxRequiredBannerTitle: "Doctor ka Parcha (Prescription) Zaroori Hai",
      rxRequiredBannerBody:
        "Aapke cart mein Rx (parche wali) dawai shamil hai. Order place karne ke liye kripya doctor ke parche ki saaf photo ya PDF upload karein.",
      otcOnlyBannerTitle: "Parche ki Zaroorat Nahi Hai",
      otcOnlyBannerBody:
        "Aapke cart mein sirf OTC / general items hain. Aap seedha order place kar sakte hain.",
      fulfillmentTitle: "Aap dawai kaise lena chahenge?",
      storePickup: "Store Pickup (Dukaan se Lein)",
      storePickupDesc: "Bahar se aaye logon aur jaldi lene ke liye best. Koi delivery charge nahi.",
      localDelivery: "Local Delivery (Ghar par)",
      localDeliveryDesc: "Sthaniya serviceable pincodes mein ghar tak delivery.",
      customerDetails: "Mareez / Grahak ki Jaankari",
      fullName: "Poora Naam",
      phone: "10-Ankon ka Mobile Number",
      pickupWindow: "Dukaan se Lene ka Samay",
      address: "Makan / Mohalla / Gali ka Pata",
      landmark: "Paas ki Pehchan / Landmark (Zaroori)",
      pincode: "6-Ankon ka Pincode",
      deliveryNotes: "Delivery ke liye koi khaas baat (Optional)",
      orderSummary: "Order ka Hisaab",
      totalPayable: "Anumanit Kul Rashi (MRP)",
      payAtStoreOrDelivery: "Pharmacist verification ke baad dukaan par ya delivery ke samay Cash / UPI se payment karein.",
      placeOrder: "Order Confirm Karein",
      placingOrder: "Order ho raha hai...",
      orderSuccessTitle: "Order Safaltapoorvak Darj Ho Gaya",
      orderSuccessBody: "Apna Order ID note kar lein taaki aap parcha verification aur delivery status check kar sakein.",
      trackThisOrder: "Is Order ko Track Karein",
    },
    prescription: {
      title: "Doctor ka Parcha (Prescription) Upload Karein",
      subtitle: "Sirf JPG, PNG, WEBP, ya PDF (Adhiktham 5 MB)",
      chooseFile: "Parche ki Photo / PDF Chunein",
      replaceFile: "File Badlein",
      removeFile: "Hatayein",
      helper: "Dhyan rakhein ki doctor ka naam, tareekh aur dawai ka naam saaf dikhai de.",
      pdfPreviewLabel: "PDF File Judi Hui Hai",
      requiredWarning: "Is order ko place karne ke liye parcha upload karna anivarya hai.",
    },
    track: {
      title: "Apna Order aur Parcha Status Dekhein",
      subtitle: "Apna Order ID (jaise NMM-...) ya 10-ankon ka mobile number daalein.",
      searchPlaceholder: "Order ID ya Mobile Number likhein",
      searchBtn: "Status Dekhein",
      noOrdersFound: "Koi order nahi mila. Kripya apna Order ID ya mobile number dobara check karein.",
      recentOrders: "Is Device par Aapke Haal ke Orders",
      pharmacistNoteLabel: "Pharmacist ka Sandesh",
      reuploadTitle: "Pharmacist ne saaf parcha dobara maanga hai",
      reuploadBtn: "Naya Parcha Bhejein",
      reuploadSuccess: "Naya parcha jaanch ke liye bhej diya gaya hai.",
    },
    request: {
      title: "Dawai Mangwayein / Availability Poochhein",
      subtitle:
        "Koi khaas brand, chronic refill ya rare dawai chahiye? Chhota form bharein ya seedha WhatsApp par poochhein.",
      medicineName: "Dawai ka Naam",
      saltOrStrength: "Salt / Power (Optional, jaise 500mg)",
      yourName: "Aapka Naam",
      yourPhone: "10-Ankon ka Mobile Number",
      visitorCity: "Aapka Shehar / Ilaka (Optional, jaise Lucknow, Local)",
      notes: "Kitne patte chahiye ya koi khaas baat (Optional)",
      submitBtn: "Request Save Karein",
      whatsappBtn: "WhatsApp par Turant Poochhein",
      successTitle: "Request Save Ho Gayi",
      successBody: "Hamare pharmacist stock check karke aapko jald sampark karenge. Turant jawab ke liye WhatsApp button bhi daba sakte hain.",
    },
    admin: {
      title: "Pharmacist & Inventory Dashboard",
      subtitle: "Parche check karein, order status badlein, stock update karein aur bulk import karein.",
      tabOrders: "Orders & Rx Queue",
      tabInventory: "Dawai Stock",
      tabRequests: "Availability Requests",
    },
    footer: {
      disclaimerTitle: "Chikitsa evam Kanooni Soochna",
      licenseLabel: "Drug License",
      pharmacistLabel: "Registered Pharmacist",
      quickLinks: "Zaroori Links",
    },
  },
  hi: {
    nav: {
      medicines: "दवाइयां",
      requestMedicine: "दवा मंगवाएं",
      trackOrder: "ऑर्डर ट्रैक",
      admin: "फार्मासिस्ट",
      cart: "कार्ट",
    },
    hero: {
      badge: "हाइब्रिड फार्मेसी • Rx सत्यापित एवं OTC उपलब्ध",
      title: "स्थानीय परिवारों और बाहर से आए लोगों के लिए असली दवाइयां",
      subtitle:
        "दवा के नाम या सॉल्ट से खोजें। सामान्य (OTC) दवाइयां सीधे ऑर्डर करें, और प्रिस्क्रिप्शन (Rx) दवाइयों के लिए डॉक्टर का पर्चा अपलोड करें।",
      visitorNoteTitle: "क्या आप किसी बड़े शहर (Tier-1/2) से आए हैं?",
      visitorNoteBody:
        "दुकान पर आने से पहले स्टॉक की जांच करें या मेन मार्केट रोड से तेज़ स्टोर पिकअप बुक करें।",
      requestCta: "अन्य दवा पूछें",
      trackCta: "पुराना ऑर्डर ट्रैक करें",
    },
    filters: {
      searchPlaceholder: "दवा का नाम या सॉल्ट लिखें (जैसे Paracetamol, Telmisartan)...",
      allCategories: "सभी श्रेणियां",
      allTypes: "सभी (Rx और OTC)",
      rxOnly: "केवल पर्चे वाली (Rx)",
      otcOnly: "बिना पर्चे वाली (OTC)",
      clearFilters: "फ़िल्टर हटाएं",
      showingCount: "दवाइयां मिलीं",
    },
    card: {
      rxBadge: "पर्चा ज़रूरी (Rx)",
      otcBadge: "OTC • बिना पर्चे",
      saltLabel: "सॉल्ट",
      brandLabel: "कंपनी",
      packLabel: "पैक",
      addToCart: "कार्ट में जोड़ें",
      added: "कार्ट में है",
      requestAvailability: "उपलब्धता पूछें",
      outOfStockNote: "ऑर्डर पर मंगवाई जा सकती है",
    },
    cart: {
      title: "आपका दवा ऑर्डर",
      emptyTitle: "आपका कार्ट खाली है",
      emptyBody: "ऑर्डर शुरू करने के लिए सूची से दवाइयां या हेल्थकेयर उत्पाद जोड़ें।",
      browseCatalog: "दवाइयां देखें",
      rxRequiredBannerTitle: "डॉक्टर का पर्चा (Prescription) ज़रूरी है",
      rxRequiredBannerBody:
        "आपके कार्ट में Rx (पर्चे वाली) दवा शामिल है। ऑर्डर करने के लिए कृपया डॉक्टर के पर्चे की साफ फोटो या PDF अपलोड करें।",
      otcOnlyBannerTitle: "पर्चे की आवश्यकता नहीं है",
      otcOnlyBannerBody:
        "आपके कार्ट में केवल सामान्य (OTC) उत्पाद हैं। आप सीधे ऑर्डर कर सकते हैं।",
      fulfillmentTitle: "आप दवा कैसे लेना चाहेंगे?",
      storePickup: "स्टोर पिकअप (दुकान से लें)",
      storePickupDesc: "बाहर से आए लोगों और तुरंत लेने के लिए उत्तम। कोई डिलीवरी शुल्क नहीं।",
      localDelivery: "लोकल डिलीवरी (घर पर)",
      localDeliveryDesc: "स्थानीय निर्धारित पिनकोड में घर तक डिलीवरी।",
      customerDetails: "मरीज़ / ग्राहक की जानकारी",
      fullName: "पूरा नाम",
      phone: "10 अंकों का मोबाइल नंबर",
      pickupWindow: "दुकान से लेने का समय",
      address: "मकान / मोहल्ला / गली का पता",
      landmark: "पास की पहचान / लैंडमार्क (ज़रूरी)",
      pincode: "6 अंकों का पिनकोड",
      deliveryNotes: "डिलीवरी के लिए कोई विशेष निर्देश (वैकल्पिक)",
      orderSummary: "ऑर्डर का विवरण",
      totalPayable: "अनुमानित कुल राशि (MRP)",
      payAtStoreOrDelivery: "फार्मासिस्ट जांच के बाद दुकान पर या डिलीवरी के समय नकद / UPI से भुगतान करें।",
      placeOrder: "ऑर्डर पक्का करें",
      placingOrder: "ऑर्डर दर्ज हो रहा है...",
      orderSuccessTitle: "ऑर्डर सफलतापूर्वक दर्ज हो गया",
      orderSuccessBody: "अपना ऑर्डर आईडी संभाल कर रखें ताकि आप पर्चे की जांच और डिलीवरी की स्थिति देख सकें।",
      trackThisOrder: "इस ऑर्डर को ट्रैक करें",
    },
    prescription: {
      title: "डॉक्टर का पर्चा (Prescription) अपलोड करें",
      subtitle: "मान्य फ़ॉर्मेट: JPG, PNG, WEBP, या PDF (अधिकतम 5 MB)",
      chooseFile: "पर्चे की फोटो / PDF चुनें",
      replaceFile: "फ़ाइल बदलें",
      removeFile: "हटाएं",
      helper: "सुनिश्चित करें कि डॉक्टर का नाम, तारीख और दवा का नाम साफ दिखाई दे।",
      pdfPreviewLabel: "PDF फ़ाइल संलग्न है",
      requiredWarning: "इस ऑर्डर को करने के लिए पर्चा अपलोड करना अनिवार्य है।",
    },
    track: {
      title: "अपना ऑर्डर और पर्चे की स्थिति देखें",
      subtitle: "अपना ऑर्डर आईडी (जैसे NMM-...) या 10 अंकों का मोबाइल नंबर दर्ज करें।",
      searchPlaceholder: "ऑर्डर आईडी या मोबाइल नंबर लिखें",
      searchBtn: "स्थिति देखें",
      noOrdersFound: "कोई ऑर्डर नहीं मिला। कृपया अपना ऑर्डर आईडी या मोबाइल नंबर दोबारा जांचें।",
      recentOrders: "इस डिवाइस पर आपके हाल के ऑर्डर",
      pharmacistNoteLabel: "फार्मासिस्ट का संदेश",
      reuploadTitle: "फार्मासिस्ट ने साफ पर्चा दोबारा मांगा है",
      reuploadBtn: "नया पर्चा भेजें",
      reuploadSuccess: "नया पर्चा दोबारा जांच के लिए भेज दिया गया है।",
    },
    request: {
      title: "दवा मंगवाएं / उपलब्धता पूछें",
      subtitle:
        "कोई खास ब्रांड, नियमित दवा या दुर्लभ दवा चाहिए? छोटा फॉर्म भरें या सीधे व्हाट्सऐप पर पूछें।",
      medicineName: "दवा का नाम",
      saltOrStrength: "सॉल्ट / पावर (वैकल्पिक, जैसे 500mg)",
      yourName: "आपका नाम",
      yourPhone: "10 अंकों का मोबाइल नंबर",
      visitorCity: "आपका शहर / इलाका (वैकल्पिक, जैसे लखनऊ, लोकल)",
      notes: "मात्रा या कोई अन्य जानकारी (वैकल्पिक)",
      submitBtn: "अनुरोध सहेजें",
      whatsappBtn: "व्हाट्सऐप पर तुरंत पूछें",
      successTitle: "अनुरोध सहेज लिया गया",
      successBody: "हमारे फार्मासिस्ट स्टॉक की जांच करके आपसे जल्द संपर्क करेंगे। तुरंत उत्तर के लिए व्हाट्सऐप बटन भी दबा सकते हैं।",
    },
    admin: {
      title: "फार्मासिस्ट एवं स्टॉक डैशबोर्ड",
      subtitle: "पर्चे जांचें, ऑर्डर स्थिति बदलें, स्टॉक अपडेट करें और एक साथ दवाइयां जोड़ें।",
      tabOrders: "ऑर्डर और Rx कतार",
      tabInventory: "दवा स्टॉक",
      tabRequests: "उपलब्धता अनुरोध",
    },
    footer: {
      disclaimerTitle: "चिकित्सा एवं कानूनी सूचना",
      licenseLabel: "ड्रग लाइसेंस",
      pharmacistLabel: "रजिस्टर्ड फार्मासिस्ट",
      quickLinks: "ज़रूरी लिंक",
    },
  },
};

export function getStockLabel(status: StockStatus, lang: Language): string {
  const labels: Record<StockStatus, Record<Language, string>> = {
    IN_STOCK: { en: "In Stock", hinglish: "Stock Mein Hai", hi: "स्टॉक में है" },
    LOW_STOCK: { en: "Low Stock", hinglish: "Kam Stock", hi: "कम स्टॉक" },
    ON_REQUEST: { en: "On Request", hinglish: "Order Par Uplabdh", hi: "ऑर्डर पर उपलब्ध" },
  };
  return labels[status][lang];
}

export function getOrderStatusLabel(status: OrderStatus, lang: Language): string {
  const labels: Record<OrderStatus, Record<Language, string>> = {
    PENDING_RX_VERIFICATION: {
      en: "Pending Prescription Verification",
      hinglish: "Parcha Jaanch Baaki Hai",
      hi: "पर्चा जांच बाकी है",
    },
    CLARIFICATION_NEEDED: {
      en: "Clarification Needed (Check Note)",
      hinglish: "Spashtikaran Zaroori (Note Dekhein)",
      hi: "स्पष्टीकरण ज़रूरी (नोट देखें)",
    },
    APPROVED: {
      en: "Approved by Pharmacist",
      hinglish: "Pharmacist dwara Manzoor",
      hi: "फार्मासिस्ट द्वारा मंजूर",
    },
    READY_FOR_PICKUP: {
      en: "Ready for Store Pickup",
      hinglish: "Dukaan se Lene ke liye Taiyar",
      hi: "दुकान से लेने के लिए तैयार",
    },
    DISPATCHED: {
      en: "Out for Local Delivery",
      hinglish: "Local Delivery ke liye Nikal Chuka",
      hi: "लोकल डिलीवरी के लिए निकल चुका",
    },
    COMPLETED: {
      en: "Completed",
      hinglish: "Poora Ho Gaya",
      hi: "पूरा हो गया",
    },
    CANCELLED: {
      en: "Cancelled",
      hinglish: "Radd (Cancelled)",
      hi: "रद्द (Cancelled)",
    },
  };
  return labels[status][lang];
}