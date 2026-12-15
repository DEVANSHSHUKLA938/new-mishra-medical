"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { DICTIONARIES, Dictionary } from "@/lib/i18n";
import { pharmacyRepository } from "@/lib/repository";
import { safeReadJSON, safeWriteJSON } from "@/lib/storage";
import {
  AvailabilityRequest,
  CartItem,
  CreateRequestInput,
  Language,
  Medicine,
  NewMedicineInput,
  Order,
  OrderStatus,
  PlaceOrderInput,
  PrescriptionMeta,
  StockStatus,
} from "@/types/pharmacy";

const STORAGE_KEYS = {
  language: "nmm_lang_v2",
  cart: "nmm_cart_v2",
  pharmacistSession: "nmm_pharmacist_unlocked_v2",
} as const;

const DEFAULT_PHARMACIST_PIN =
  process.env.NEXT_PUBLIC_PHARMACIST_PIN || "2026";

interface PharmacyContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  dict: Dictionary;
  isHydrated: boolean;

  medicines: Medicine[];
  addMedicine: (input: NewMedicineInput) => Medicine;
  updateMedicineStock: (
    medicineId: string,
    stockQty: number,
    stockStatus: StockStatus
  ) => void;
  resetCatalog: () => void;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartHasRx: boolean;
  addToCart: (medicine: Medicine) => void;
  updateCartQty: (medicineId: string, quantity: number) => void;
  removeFromCart: (medicineId: string) => void;
  clearCart: () => void;

  orders: Order[];
  placeOrder: (input: PlaceOrderInput) => Promise<Order>;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    pharmacistNote?: string
  ) => void;
  reuploadPrescription: (
    orderId: string,
    file: File,
    meta: PrescriptionMeta
  ) => Promise<void>;
  fetchPrescriptionBlob: (prescriptionId: string) => Promise<Blob | null>;

  requests: AvailabilityRequest[];
  createRequest: (input: CreateRequestInput) => AvailabilityRequest;
  updateRequestStatus: (
    requestId: string,
    status: AvailabilityRequest["status"]
  ) => void;

  isPharmacistUnlocked: boolean;
  unlockPharmacist: (pin: string) => boolean;
  lockPharmacist: () => void;
}

const PharmacyContext = createContext<PharmacyContextValue | undefined>(
  undefined
);

export function PharmacyProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [language, setLanguageState] = useState<Language>("en");
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [requests, setRequests] = useState<AvailabilityRequest[]>([]);
  const [isPharmacistUnlocked, setIsPharmacistUnlocked] = useState(false);

  useEffect(() => {
    const savedLang = safeReadJSON<Language>(STORAGE_KEYS.language, "en");
    if (savedLang === "en" || savedLang === "hinglish" || savedLang === "hi") {
      setLanguageState(savedLang);
    }

    setMedicines(pharmacyRepository.getMedicines());
    setOrders(pharmacyRepository.getOrders());
    setRequests(pharmacyRepository.getRequests());

    const savedCart = safeReadJSON<CartItem[]>(STORAGE_KEYS.cart, []);
    setCart(Array.isArray(savedCart) ? savedCart : []);

    if (typeof window !== "undefined") {
      const unlocked =
        window.sessionStorage.getItem(STORAGE_KEYS.pharmacistSession) === "1";
      setIsPharmacistUnlocked(unlocked);
    }

    setIsHydrated(true);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    safeWriteJSON(STORAGE_KEYS.language, lang);
  }, []);

  const persistCart = useCallback((next: CartItem[]) => {
    setCart(next);
    safeWriteJSON(STORAGE_KEYS.cart, next);
  }, []);

  const addToCart = useCallback(
    (medicine: Medicine) => {
      setCart((prev) => {
        const existing = prev.find((item) => item.medicineId === medicine.id);
        let next: CartItem[];

        if (existing) {
          next = prev.map((item) =>
            item.medicineId === medicine.id
              ? { ...item, quantity: Math.min(99, item.quantity + 1) }
              : item
          );
        } else {
          next = [
            ...prev,
            {
              medicineId: medicine.id,
              name: medicine.name,
              salt: medicine.salt,
              mrp: medicine.mrp,
              packSize: medicine.packSize,
              prescriptionType: medicine.prescriptionType,
              quantity: 1,
            },
          ];
        }

        safeWriteJSON(STORAGE_KEYS.cart, next);
        return next;
      });
    },
    []
  );

  const updateCartQty = useCallback(
    (medicineId: string, quantity: number) => {
      setCart((prev) => {
        const next =
          quantity <= 0
            ? prev.filter((item) => item.medicineId !== medicineId)
            : prev.map((item) =>
                item.medicineId === medicineId
                  ? { ...item, quantity: Math.min(99, Math.floor(quantity)) }
                  : item
              );
        safeWriteJSON(STORAGE_KEYS.cart, next);
        return next;
      });
    },
    []
  );

  const removeFromCart = useCallback((medicineId: string) => {
    setCart((prev) => {
      const next = prev.filter((item) => item.medicineId !== medicineId);
      safeWriteJSON(STORAGE_KEYS.cart, next);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    persistCart([]);
  }, [persistCart]);

  const addMedicine = useCallback((input: NewMedicineInput): Medicine => {
    const created = pharmacyRepository.addMedicine(input);
    setMedicines(pharmacyRepository.getMedicines());
    return created;
  }, []);

  const updateMedicineStock = useCallback(
    (medicineId: string, stockQty: number, stockStatus: StockStatus) => {
      const updated = pharmacyRepository.updateMedicineStock(
        medicineId,
        stockQty,
        stockStatus
      );
      setMedicines(updated);
    },
    []
  );

  const resetCatalog = useCallback(() => {
    const fresh = pharmacyRepository.resetCatalog();
    setMedicines(fresh);
  }, []);

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<Order> => {
      const created = await pharmacyRepository.placeOrder(input);
      setOrders(pharmacyRepository.getOrders());
      persistCart([]);
      return created;
    },
    [persistCart]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, pharmacistNote?: string) => {
      const updated = pharmacyRepository.updateOrderStatus(
        orderId,
        status,
        pharmacistNote
      );
      setOrders(updated);
    },
    []
  );

  const reuploadPrescription = useCallback(
    async (orderId: string, file: File, meta: PrescriptionMeta) => {
      const updated = await pharmacyRepository.reuploadPrescription(
        orderId,
        file,
        meta
      );
      setOrders(updated);
    },
    []
  );

  const fetchPrescriptionBlob = useCallback(async (prescriptionId: string) => {
    return pharmacyRepository.fetchPrescriptionBlob(prescriptionId);
  }, []);

  const createRequest = useCallback(
    (input: CreateRequestInput): AvailabilityRequest => {
      const created = pharmacyRepository.createRequest(input);
      setRequests(pharmacyRepository.getRequests());
      return created;
    },
    []
  );

  const updateRequestStatus = useCallback(
    (requestId: string, status: AvailabilityRequest["status"]) => {
      const updated = pharmacyRepository.updateRequestStatus(requestId, status);
      setRequests(updated);
    },
    []
  );

  const unlockPharmacist = useCallback((pin: string): boolean => {
    if (pin.trim() === DEFAULT_PHARMACIST_PIN) {
      setIsPharmacistUnlocked(true);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(STORAGE_KEYS.pharmacistSession, "1");
      }
      return true;
    }
    return false;
  }, []);

  const lockPharmacist = useCallback(() => {
    setIsPharmacistUnlocked(false);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(STORAGE_KEYS.pharmacistSession);
    }
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      Number(
        cart.reduce((sum, item) => sum + item.mrp * item.quantity, 0).toFixed(2)
      ),
    [cart]
  );

  const cartHasRx = useMemo(
    () => cart.some((item) => item.prescriptionType === "RX"),
    [cart]
  );

  const dict = DICTIONARIES[language];

  const value = useMemo<PharmacyContextValue>(
    () => ({
      language,
      setLanguage,
      dict,
      isHydrated,
      medicines,
      addMedicine,
      updateMedicineStock,
      resetCatalog,
      cart,
      cartCount,
      cartSubtotal,
      cartHasRx,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      orders,
      placeOrder,
      updateOrderStatus,
      reuploadPrescription,
      fetchPrescriptionBlob,
      requests,
      createRequest,
      updateRequestStatus,
      isPharmacistUnlocked,
      unlockPharmacist,
      lockPharmacist,
    }),
    [
      language,
      setLanguage,
      dict,
      isHydrated,
      medicines,
      addMedicine,
      updateMedicineStock,
      resetCatalog,
      cart,
      cartCount,
      cartSubtotal,
      cartHasRx,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      orders,
      placeOrder,
      updateOrderStatus,
      reuploadPrescription,
      fetchPrescriptionBlob,
      requests,
      createRequest,
      updateRequestStatus,
      isPharmacistUnlocked,
      unlockPharmacist,
      lockPharmacist,
    ]
  );

  return (
    <PharmacyContext.Provider value={value}>
      {children}
    </PharmacyContext.Provider>
  );
}

export function usePharmacy(): PharmacyContextValue {
  const ctx = useContext(PharmacyContext);
  if (!ctx) {
    throw new Error("usePharmacy must be used within a PharmacyProvider");
  }
  return ctx;
}