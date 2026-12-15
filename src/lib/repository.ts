import { SEED_MEDICINES } from "@/data/seedMedicines";
import {
  getPrescriptionBlob,
  safeReadJSON,
  safeWriteJSON,
  savePrescriptionBlob,
} from "@/lib/storage";
import {
  calculateOrderTotals,
  normalizeIndianPhone,
  sanitizePlainText,
  validateNewMedicine,
} from "@/lib/validation";
import {
  AvailabilityRequest,
  CreateRequestInput,
  Medicine,
  NewMedicineInput,
  Order,
  OrderStatus,
  PaymentStatus,
  PlaceOrderInput,
  PrescriptionMeta,
  StockStatus,
} from "@/types/pharmacy";

const KEYS = {
  medicines: "nmm_medicines_v2",
  orders: "nmm_orders_v2",
  requests: "nmm_requests_v2",
} as const;

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${timePart}${rand}`;
}

export const pharmacyRepository = {
  getMedicines(): Medicine[] {
    const stored = safeReadJSON<Medicine[] | null>(KEYS.medicines, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      safeWriteJSON(KEYS.medicines, SEED_MEDICINES);
      return SEED_MEDICINES;
    }
    return stored;
  },

  resetCatalog(): Medicine[] {
    safeWriteJSON(KEYS.medicines, SEED_MEDICINES);
    return SEED_MEDICINES;
  },

  addMedicine(input: NewMedicineInput): Medicine {
    const check = validateNewMedicine(input);
    if (!check.ok) {
      throw new Error(check.error);
    }

    const current = this.getMedicines();
    const newMedicine: Medicine = {
      id: generateId("MED"),
      name: sanitizePlainText(input.name, 100),
      salt: sanitizePlainText(input.salt, 120),
      manufacturer: sanitizePlainText(input.manufacturer, 100),
      category: input.category,
      packSize: sanitizePlainText(input.packSize, 80),
      mrp: Number(input.mrp.toFixed(2)),
      stockQty: input.stockQty,
      stockStatus: input.stockStatus,
      prescriptionType: input.prescriptionType,
      usageNote: input.usageNote
        ? sanitizePlainText(input.usageNote, 180)
        : undefined,
    };

    const updated = [newMedicine, ...current];
    safeWriteJSON(KEYS.medicines, updated);
    return newMedicine;
  },

  updateMedicineStock(
    medicineId: string,
    stockQty: number,
    stockStatus: StockStatus
  ): Medicine[] {
    const safeQty = Math.max(0, Math.floor(stockQty));
    const current = this.getMedicines();
    const updated = current.map((med) =>
      med.id === medicineId
        ? { ...med, stockQty: safeQty, stockStatus }
        : med
    );
    safeWriteJSON(KEYS.medicines, updated);
    return updated;
  },

  getOrders(): Order[] {
    const stored = safeReadJSON<Order[]>(KEYS.orders, []);
    return Array.isArray(stored) ? stored : [];
  },

  async placeOrder(input: PlaceOrderInput): Promise<Order> {
    if (!input.items.length) {
      throw new Error("Your bag is empty.");
    }

    const requiresPrescription = input.items.some(
      (item) => item.prescriptionType === "RX"
    );

    if (requiresPrescription && !input.prescription) {
      throw new Error("Prescription upload is required for Rx medicines.");
    }

    let savedMeta: PrescriptionMeta | undefined;
    if (input.prescription) {
      await savePrescriptionBlob(
        input.prescription.meta.id,
        input.prescription.file
      );
      savedMeta = input.prescription.meta;
    }

    const totals = calculateOrderTotals(input.items, input.fulfillmentMode);
    const paymentStatus: PaymentStatus =
      input.paymentMethod === "PAY_AT_COUNTER"
        ? "PAY_AT_COUNTER"
        : input.paymentVerified
          ? "PAID"
          : "PENDING";

    const newOrder: Order = {
      id: generateId("NMM"),
      createdAt: new Date().toISOString(),
      customerName: sanitizePlainText(input.customerName, 80),
      customerPhone: normalizeIndianPhone(input.customerPhone),
      fulfillmentMode: input.fulfillmentMode,
      pickupWindow: input.pickupWindow
        ? sanitizePlainText(input.pickupWindow, 60)
        : undefined,
      addressLine: input.addressLine
        ? sanitizePlainText(input.addressLine, 180)
        : undefined,
      landmark: input.landmark
        ? sanitizePlainText(input.landmark, 100)
        : undefined,
      pincode: input.pincode ? sanitizePlainText(input.pincode, 10) : undefined,
      items: input.items,
      subtotalAmount: totals.subtotalAmount,
      deliveryFee: totals.deliveryFee,
      totalAmount: totals.totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus,
      paymentReference: input.paymentReference
        ? sanitizePlainText(input.paymentReference, 60)
        : undefined,
      requiresPrescription,
      prescription: savedMeta,
      status: requiresPrescription ? "PENDING_RX_VERIFICATION" : "APPROVED",
    };

    const current = this.getOrders();
    const updated = [newOrder, ...current];
    safeWriteJSON(KEYS.orders, updated);
    return newOrder;
  },

  updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    pharmacistNote?: string
  ): Order[] {
    const current = this.getOrders();
    const cleanNote = pharmacistNote
      ? sanitizePlainText(pharmacistNote, 240)
      : undefined;

    const updated = current.map((order) =>
      order.id === orderId
        ? {
            ...order,
            status,
            pharmacistNote:
              cleanNote !== undefined ? cleanNote : order.pharmacistNote,
          }
        : order
    );
    safeWriteJSON(KEYS.orders, updated);
    return updated;
  },

  async reuploadPrescription(
    orderId: string,
    file: File,
    meta: PrescriptionMeta
  ): Promise<Order[]> {
    await savePrescriptionBlob(meta.id, file);
    const current = this.getOrders();
    const updated = current.map((order) =>
      order.id === orderId
        ? {
            ...order,
            prescription: meta,
            status: "PENDING_RX_VERIFICATION" as OrderStatus,
            pharmacistNote: "Updated prescription uploaded by customer.",
          }
        : order
    );
    safeWriteJSON(KEYS.orders, updated);
    return updated;
  },

  async fetchPrescriptionBlob(prescriptionId: string): Promise<Blob | null> {
    return getPrescriptionBlob(prescriptionId);
  },

  getRequests(): AvailabilityRequest[] {
    const stored = safeReadJSON<AvailabilityRequest[]>(KEYS.requests, []);
    return Array.isArray(stored) ? stored : [];
  },

  createRequest(input: CreateRequestInput): AvailabilityRequest {
    const newRequest: AvailabilityRequest = {
      id: generateId("REQ"),
      createdAt: new Date().toISOString(),
      medicineName: sanitizePlainText(input.medicineName, 120),
      saltOrStrength: input.saltOrStrength
        ? sanitizePlainText(input.saltOrStrength, 120)
        : undefined,
      customerName: sanitizePlainText(input.customerName, 80),
      customerPhone: normalizeIndianPhone(input.customerPhone),
      visitorCity: input.visitorCity
        ? sanitizePlainText(input.visitorCity, 80)
        : undefined,
      notes: input.notes ? sanitizePlainText(input.notes, 240) : undefined,
      status: "OPEN",
    };

    const current = this.getRequests();
    const updated = [newRequest, ...current];
    safeWriteJSON(KEYS.requests, updated);
    return newRequest;
  },

  updateRequestStatus(
    requestId: string,
    status: AvailabilityRequest["status"]
  ): AvailabilityRequest[] {
    const current = this.getRequests();
    const updated = current.map((req) =>
      req.id === requestId ? { ...req, status } : req
    );
    safeWriteJSON(KEYS.requests, updated);
    return updated;
  },
};