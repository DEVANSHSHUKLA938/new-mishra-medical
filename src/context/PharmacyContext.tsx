"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DICTIONARY, Dictionary } from "@/lib/i18n";
import {
  CreateAvailabilityRequestInput,
  CreateOrderInput,
  pharmacyRepository,
} from "@/lib/repository";
import { readStorageJson, writeStorageJson } from "@/lib/storage";
import {
  AvailabilityRequest,
  CartItem,
  Language,
  Medicine,
  Order,
  OrderStatus,
} from "@/types/pharmacy";

const CART_KEY = "nmm_cart_v1";
const LANG_KEY = "nmm_lang_v1";

export interface CartDetailedItem {
  medicine: Medicine;
  quantity: number;
  lineTotal: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: "success" | "error" | "info";
}

interface PharmacyContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: Dictionary;
  loading: boolean;
  medicines: Medicine[];
  orders: Order[];
  requests: AvailabilityRequest[];
  cart: CartItem[];
  cartDetailed: CartDetailedItem[];
  cartCount: number;
  cartTotal: number;
  cartRequiresRx: boolean;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage["tone"]) => void;
  clearToast: () => void;
  addToCart: (medicineId: string, qty?: number) => void;
  updateCartQty: (medicineId: string, qty: number) => void;
  removeFromCart: (medicineId: string) => void;
  clearCart: () => void;
  refreshAll: () => Promise<void>;
  placeOrder: (input: Omit<CreateOrderInput, "cartItems">) => Promise<Order>;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    pharmacistNote?: string
  ) => Promise<Order>;
  reuploadPrescription: (orderId: string, file: File) => Promise<Order>;
  addMedicine: (
    input: Omit<Medicine, "id" | "updatedAt">
  ) => Promise<Medicine>;
  updateMedicine: (
    id: string,
    updates: Partial<Omit<Medicine, "id" | "updatedAt">>
  ) => Promise<Medicine>;
  deleteMedicine: (id: string) => Promise<void>;
  bulkImportMedicines: (
    items: Omit<Medicine, "id" | "updatedAt">[]
  ) => Promise<number>;
  resetCatalog: () => Promise<void>;
  submitAvailabilityRequest: (
    input: CreateAvailabilityRequestInput
  ) => Promise<AvailabilityRequest>;
  updateRequestStatus: (
    id: string,
    status: AvailabilityRequest["status"]
  ) => Promise<void>;
}

const PharmacyContext = createContext<PharmacyContextValue | null>(null);

export function PharmacyProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");
  const [loading, setLoading] = useState<boolean>(true);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [requests, setRequests] = useState<AvailabilityRequest[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (text: string, tone: ToastMessage["tone"] = "info") => {
      const id = String(Date.now());
      setToast({ id, text, tone });
    },
    []
  );

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    writeStorageJson(LANG_KEY, nextLang);
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [meds, ords, reqs] = await Promise.all([
        pharmacyRepository.getMedicines(),
        pharmacyRepository.getOrders(),
        pharmacyRepository.getAvailabilityRequests(),
      ]);
      setMedicines(meds);
      setOrders(ords);
      setRequests(reqs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedLang = readStorageJson<Language>(LANG_KEY, "en");
    if (savedLang === "en" || savedLang === "hinglish" || savedLang === "hi") {
      setLangState(savedLang);
    }
    const savedCart = readStorageJson<CartItem[]>(CART_KEY, []);
    setCart(Array.isArray(savedCart) ? savedCart : []);
    void refreshAll();
  }, [refreshAll]);

  const persistCart = useCallback((nextCart: CartItem[]) => {
    setCart(nextCart);
    writeStorageJson(CART_KEY, nextCart);
  }, []);

  const addToCart = useCallback(
    (medicineId: string, qty = 1) => {
      const med = medicines.find((m) => m.id === medicineId);
      if (!med) return;
      if (med.stockStatus === "ON_REQUEST") {
        showToast(
          lang === "hi"
            ? "यह दवा केवल ऑर्डर पर उपलब्ध है। कृपया उपलब्धता पूछें।"
            : lang === "hinglish"
            ? "Yeh dawai sirf request par uplabdh hai. Kripya Availability poochhein."
            : "This medicine is available on request only. Please check availability.",
          "info"
        );
        return;
      }

      const existing = cart.find((c) => c.medicineId === medicineId);
      const nextCart = existing
        ? cart.map((c) =>
            c.medicineId === medicineId
              ? { ...c, quantity: Math.min(20, c.quantity + qty) }
              : c
          )
        : [...cart, { medicineId, quantity: Math.max(1, Math.min(20, qty)) }];

      persistCart(nextCart);
      showToast(
        lang === "hi"
          ? `${med.name} कार्ट में जोड़ा गया`
          : lang === "hinglish"
          ? `${med.name} cart mein jod diya gaya`
          : `Added ${med.name} to cart`,
        "success"
      );
    },
    [cart, lang, medicines, persistCart, showToast]
  );

  const updateCartQty = useCallback(
    (medicineId: string, qty: number) => {
      if (qty <= 0) {
        persistCart(cart.filter((c) => c.medicineId !== medicineId));
        return;
      }
      const clamped = Math.min(20, qty);
      persistCart(
        cart.map((c) =>
          c.medicineId === medicineId ? { ...c, quantity: clamped } : c
        )
      );
    },
    [cart, persistCart]
  );

  const removeFromCart = useCallback(
    (medicineId: string) => {
      persistCart(cart.filter((c) => c.medicineId !== medicineId));
    },
    [cart, persistCart]
  );

  const clearCart = useCallback(() => {
    persistCart([]);
  }, [persistCart]);

  const cartDetailed = useMemo<CartDetailedItem[]>(() => {
    const detailed: CartDetailedItem[] = [];
    for (const item of cart) {
      const med = medicines.find((m) => m.id === item.medicineId);
      if (!med) continue;
      detailed.push({
        medicine: med,
        quantity: item.quantity,
        lineTotal: Number((med.mrp * item.quantity).toFixed(2)),
      });
    }
    return detailed;
  }, [cart, medicines]);

  const cartCount = useMemo(
    () => cartDetailed.reduce((sum, item) => sum + item.quantity, 0),
    [cartDetailed]
  );

  const cartTotal = useMemo(
    () =>
      Number(
        cartDetailed.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
      ),
    [cartDetailed]
  );

  const cartRequiresRx = useMemo(
    () => cartDetailed.some((item) => item.medicine.prescriptionType === "RX"),
    [cartDetailed]
  );

  const placeOrder = useCallback(
    async (input: Omit<CreateOrderInput, "cartItems">): Promise<Order> => {
      const created = await pharmacyRepository.createOrder({
        ...input,
        cartItems: cart,
      });
      setOrders((prev) => [created, ...prev]);
      clearCart();
      return created;
    },
    [cart, clearCart]
  );

  const updateOrderStatus = useCallback(
    async (
      orderId: string,
      status: OrderStatus,
      pharmacistNote?: string
    ): Promise<Order> => {
      const updated = await pharmacyRepository.updateOrderStatus(
        orderId,
        status,
        pharmacistNote
      );
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      return updated;
    },
    []
  );

  const reuploadPrescription = useCallback(
    async (orderId: string, file: File): Promise<Order> => {
      const updated = await pharmacyRepository.attachUpdatedPrescription(
        orderId,
        file
      );
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      return updated;
    },
    []
  );

  const addMedicine = useCallback(
    async (input: Omit<Medicine, "id" | "updatedAt">): Promise<Medicine> => {
      const created = await pharmacyRepository.addMedicine(input);
      setMedicines((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateMedicine = useCallback(
    async (
      id: string,
      updates: Partial<Omit<Medicine, "id" | "updatedAt">>
    ): Promise<Medicine> => {
      const updated = await pharmacyRepository.updateMedicine(id, updates);
      setMedicines((prev) => prev.map((m) => (m.id === id ? updated : m)));
      return updated;
    },
    []
  );

  const deleteMedicine = useCallback(async (id: string): Promise<void> => {
    await pharmacyRepository.deleteMedicine(id);
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const bulkImportMedicines = useCallback(
    async (items: Omit<Medicine, "id" | "updatedAt">[]): Promise<number> => {
      const count = await pharmacyRepository.bulkImportMedicines(items);
      const updated = await pharmacyRepository.getMedicines();
      setMedicines(updated);
      return count;
    },
    []
  );

  const resetCatalog = useCallback(async (): Promise<void> => {
    const seeded = await pharmacyRepository.resetCatalogToSeed();
    setMedicines(seeded);
  }, []);

  const submitAvailabilityRequest = useCallback(
    async (
      input: CreateAvailabilityRequestInput
    ): Promise<AvailabilityRequest> => {
      const created = await pharmacyRepository.createAvailabilityRequest(input);
      setRequests((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateRequestStatus = useCallback(
    async (id: string, status: AvailabilityRequest["status"]): Promise<void> => {
      await pharmacyRepository.updateAvailabilityRequestStatus(id, status);
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
    },
    []
  );

  const value = useMemo<PharmacyContextValue>(
    () => ({
      lang,
      setLang,
      t: DICTIONARY[lang],
      loading,
      medicines,
      orders,
      requests,
      cart,
      cartDetailed,
      cartCount,
      cartTotal,
      cartRequiresRx,
      toast,
      showToast,
      clearToast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      refreshAll,
      placeOrder,
      updateOrderStatus,
      reuploadPrescription,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      bulkImportMedicines,
      resetCatalog,
      submitAvailabilityRequest,
      updateRequestStatus,
    }),
    [
      lang,
      setLang,
      loading,
      medicines,
      orders,
      requests,
      cart,
      cartDetailed,
      cartCount,
      cartTotal,
      cartRequiresRx,
      toast,
      showToast,
      clearToast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      refreshAll,
      placeOrder,
      updateOrderStatus,
      reuploadPrescription,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      bulkImportMedicines,
      resetCatalog,
      submitAvailabilityRequest,
      updateRequestStatus,
    ]
  );

  return (
    <PharmacyContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg"
          style={{
            backgroundColor:
              toast.tone === "error"
                ? "#FEF2F2"
                : toast.tone === "success"
                ? "#F0FDF4"
                : "#F8FAFC",
            borderColor:
              toast.tone === "error"
                ? "#FECACA"
                : toast.tone === "success"
                ? "#BBF7D0"
                : "#CBD5E1",
            color:
              toast.tone === "error"
                ? "#991B1B"
                : toast.tone === "success"
                ? "#166534"
                : "#0F172A",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={clearToast}
              className="text-xs font-semibold underline opacity-80 hover:opacity-100"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </PharmacyContext.Provider>
  );
}

export function usePharmacy(): PharmacyContextValue {
  const ctx = useContext(PharmacyContext);
  if (!ctx) {
    throw new Error("usePharmacy must be used inside PharmacyProvider");
  }
  return ctx;
}