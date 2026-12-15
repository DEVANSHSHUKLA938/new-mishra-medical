import { STORE_CONFIG } from "@/config/store";
import { SEED_MEDICINES } from "@/data/seedMedicines";
import {
  getPrescriptionBlob,
  readStorageJson,
  savePrescriptionBlob,
  writeStorageJson,
} from "@/lib/storage";
import {
  normalizeIndianPhone,
  validateIndianPhone,
  validateMedicineInput,
  validatePincode,
  validatePrescriptionFile,
} from "@/lib/validation";
import {
  AvailabilityRequest,
  CartItem,
  FulfillmentMode,
  Medicine,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PrescriptionAttachment,
} from "@/types/pharmacy";

const KEYS = {
  MEDICINES: "nmm_medicines_v1",
  ORDERS: "nmm_orders_v1",
  REQUESTS: "nmm_availability_requests_v1",
} as const;

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${stamp}${rand}`;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  fulfillmentMode: FulfillmentMode;
  pickupWindow?: string;
  addressLine?: string;
  landmark?: string;
  pincode?: string;
  deliveryNotes?: string;
  cartItems: CartItem[];
  prescriptionFile?: File | null;
}

export interface CreateAvailabilityRequestInput {
  customerName: string;
  customerPhone: string;
  medicineName: string;
  saltOrStrength?: string;
  visitorCity?: string;
  notes?: string;
}

export const pharmacyRepository = {
  // ---------------- MEDICINES ----------------
  async getMedicines(): Promise<Medicine[]> {
    const stored = readStorageJson<Medicine[] | null>(KEYS.MEDICINES, null);
    if (!stored || stored.length === 0) {
      writeStorageJson(KEYS.MEDICINES, SEED_MEDICINES);
      return SEED_MEDICINES;
    }
    return stored;
  },

  async addMedicine(
    input: Omit<Medicine, "id" | "updatedAt">
  ): Promise<Medicine> {
    const check = validateMedicineInput(input);
    if (!check.valid) {
      throw new Error(check.errorEn ?? "Invalid medicine data.");
    }

    const current = await this.getMedicines();
    const newMed: Medicine = {
      ...input,
      id: generateId("MED"),
      updatedAt: new Date().toISOString(),
    };
    writeStorageJson(KEYS.MEDICINES, [newMed, ...current]);
    return newMed;
  },

  async updateMedicine(
    id: string,
    updates: Partial<Omit<Medicine, "id" | "updatedAt">>
  ): Promise<Medicine> {
    const current = await this.getMedicines();
    const idx = current.findIndex((m) => m.id === id);
    if (idx === -1) {
      throw new Error("Medicine not found.");
    }

    const merged: Medicine = {
      ...current[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    const check = validateMedicineInput(merged);
    if (!check.valid) {
      throw new Error(check.errorEn ?? "Invalid medicine update.");
    }

    const next = [...current];
    next[idx] = merged;
    writeStorageJson(KEYS.MEDICINES, next);
    return merged;
  },

  async deleteMedicine(id: string): Promise<void> {
    const current = await this.getMedicines();
    const filtered = current.filter((m) => m.id !== id);
    writeStorageJson(KEYS.MEDICINES, filtered);
  },

  async bulkImportMedicines(
    items: Omit<Medicine, "id" | "updatedAt">[]
  ): Promise<number> {
    const current = await this.getMedicines();
    const now = new Date().toISOString();
    const created: Medicine[] = items.map((item) => ({
      ...item,
      id: generateId("MED"),
      updatedAt: now,
    }));
    writeStorageJson(KEYS.MEDICINES, [...created, ...current]);
    return created.length;
  },

  async resetCatalogToSeed(): Promise<Medicine[]> {
    writeStorageJson(KEYS.MEDICINES, SEED_MEDICINES);
    return SEED_MEDICINES;
  },

  // ---------------- ORDERS ----------------
  async getOrders(): Promise<Order[]> {
    return readStorageJson<Order[]>(KEYS.ORDERS, []);
  },

  async getOrderById(orderId: string): Promise<Order | null> {
    const orders = await this.getOrders();
    return (
      orders.find((o) => o.id.toLowerCase() === orderId.trim().toLowerCase()) ??
      null
    );
  },

  async findOrdersByQuery(query: string): Promise<Order[]> {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const normalizedPhone = normalizeIndianPhone(q);
    const orders = await this.getOrders();

    return orders.filter(
      (o) =>
        o.id.toLowerCase() === q ||
        o.customerPhone === normalizedPhone ||
        o.customerPhone.includes(q)
    );
  },

  async createOrder(input: CreateOrderInput): Promise<Order> {
    if (!input.customerName || input.customerName.trim().length < 2) {
      throw new Error("Please enter a valid customer name.");
    }

    const phoneCheck = validateIndianPhone(input.customerPhone);
    if (!phoneCheck.valid) {
      throw new Error(phoneCheck.errorEn ?? "Invalid mobile number.");
    }

    if (!input.cartItems || input.cartItems.length === 0) {
      throw new Error("Your cart is empty.");
    }

    if (input.fulfillmentMode === "LOCAL_DELIVERY") {
      if (!input.addressLine || input.addressLine.trim().length < 5) {
        throw new Error("Please enter a complete delivery address.");
      }
      if (!input.landmark || input.landmark.trim().length < 2) {
        throw new Error("Please enter a nearby landmark for local delivery.");
      }
      const pinCheck = validatePincode(
        input.pincode ?? "",
        [...STORE_CONFIG.serviceablePincodes]
      );
      if (!pinCheck.valid) {
        throw new Error(pinCheck.errorEn ?? "Pincode is not serviceable.");
      }
    }

    const catalog = await this.getMedicines();
    const snapshots: OrderItemSnapshot[] = [];

    for (const item of input.cartItems) {
      if (item.quantity <= 0) continue;
      const med = catalog.find((m) => m.id === item.medicineId);
      if (!med) {
        throw new Error("One or more medicines in your cart are no longer available.");
      }
      if (med.stockStatus === "ON_REQUEST") {
        throw new Error(
          `${med.name} is available on prior request only. Please use Check Availability.`
        );
      }
      snapshots.push({
        medicineId: med.id,
        name: med.name,
        salt: med.salt,
        packSize: med.packSize,
        mrp: med.mrp,
        quantity: item.quantity,
        prescriptionType: med.prescriptionType,
      });
    }

    if (snapshots.length === 0) {
      throw new Error("No valid items in cart.");
    }

    // STRICT HYBRID RX ENFORCEMENT (Cannot be bypassed from UI)
    const requiresPrescription = snapshots.some(
      (i) => i.prescriptionType === "RX"
    );

    let prescriptionAttachment: PrescriptionAttachment | undefined;

    if (requiresPrescription) {
      if (!input.prescriptionFile) {
        throw new Error(
          "A valid doctor's prescription (image or PDF) is strictly required for Rx medicines."
        );
      }
      const fileCheck = validatePrescriptionFile(input.prescriptionFile);
      if (!fileCheck.valid) {
        throw new Error(fileCheck.errorEn ?? "Invalid prescription file.");
      }

      const rxId = generateId("RX");
      await savePrescriptionBlob(rxId, input.prescriptionFile);
      prescriptionAttachment = {
        id: rxId,
        fileName: input.prescriptionFile.name,
        mimeType: input.prescriptionFile.type,
        sizeBytes: input.prescriptionFile.size,
        uploadedAt: new Date().toISOString(),
      };
    } else if (input.prescriptionFile) {
      // Optional prescription attached even for OTC-only order
      const fileCheck = validatePrescriptionFile(input.prescriptionFile);
      if (fileCheck.valid) {
        const rxId = generateId("RX");
        await savePrescriptionBlob(rxId, input.prescriptionFile);
        prescriptionAttachment = {
          id: rxId,
          fileName: input.prescriptionFile.name,
          mimeType: input.prescriptionFile.type,
          sizeBytes: input.prescriptionFile.size,
          uploadedAt: new Date().toISOString(),
        };
      }
    }

    const totalAmount = Number(
      snapshots
        .reduce((sum, item) => sum + item.mrp * item.quantity, 0)
        .toFixed(2)
    );

    const now = new Date().toISOString();
    const initialStatus: OrderStatus = requiresPrescription
      ? "PENDING_RX_VERIFICATION"
      : "APPROVED";

    const newOrder: Order = {
      id: generateId("NMM"),
      customerName: input.customerName.trim(),
      customerPhone: normalizeIndianPhone(input.customerPhone),
      fulfillmentMode: input.fulfillmentMode,
      pickupWindow:
        input.fulfillmentMode === "STORE_PICKUP"
          ? input.pickupWindow || STORE_CONFIG.pickupWindows[0]
          : undefined,
      addressLine:
        input.fulfillmentMode === "LOCAL_DELIVERY"
          ? input.addressLine?.trim()
          : undefined,
      landmark:
        input.fulfillmentMode === "LOCAL_DELIVERY"
          ? input.landmark?.trim()
          : undefined,
      pincode:
        input.fulfillmentMode === "LOCAL_DELIVERY"
          ? input.pincode?.trim()
          : undefined,
      deliveryNotes: input.deliveryNotes?.trim() || undefined,
      items: snapshots,
      totalAmount,
      requiresPrescription,
      prescription: prescriptionAttachment,
      status: initialStatus,
      createdAt: now,
      updatedAt: now,
    };

    const existing = await this.getOrders();
    writeStorageJson(KEYS.ORDERS, [newOrder, ...existing]);
    return newOrder;
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    pharmacistNote?: string
  ): Promise<Order> {
    const orders = await this.getOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) {
      throw new Error("Order not found.");
    }

    const updated: Order = {
      ...orders[idx],
      status,
      pharmacistNote:
        pharmacistNote !== undefined
          ? pharmacistNote.trim() || undefined
          : orders[idx].pharmacistNote,
      updatedAt: new Date().toISOString(),
    };

    const next = [...orders];
    next[idx] = updated;
    writeStorageJson(KEYS.ORDERS, next);
    return updated;
  },

  async attachUpdatedPrescription(
    orderId: string,
    file: File
  ): Promise<Order> {
    const fileCheck = validatePrescriptionFile(file);
    if (!fileCheck.valid) {
      throw new Error(fileCheck.errorEn ?? "Invalid prescription file.");
    }

    const orders = await this.getOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) {
      throw new Error("Order not found.");
    }

    const rxId = generateId("RX");
    await savePrescriptionBlob(rxId, file);

    const updated: Order = {
      ...orders[idx],
      prescription: {
        id: rxId,
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        uploadedAt: new Date().toISOString(),
      },
      status: "PENDING_RX_VERIFICATION",
      updatedAt: new Date().toISOString(),
    };

    const next = [...orders];
    next[idx] = updated;
    writeStorageJson(KEYS.ORDERS, next);
    return updated;
  },

  async getPrescriptionFileBlob(attachmentId: string): Promise<Blob | null> {
    return getPrescriptionBlob(attachmentId);
  },

  // ---------------- AVAILABILITY REQUESTS ----------------
  async getAvailabilityRequests(): Promise<AvailabilityRequest[]> {
    return readStorageJson<AvailabilityRequest[]>(KEYS.REQUESTS, []);
  },

  async createAvailabilityRequest(
    input: CreateAvailabilityRequestInput
  ): Promise<AvailabilityRequest> {
    if (!input.customerName || input.customerName.trim().length < 2) {
      throw new Error("Please enter your name.");
    }
    const phoneCheck = validateIndianPhone(input.customerPhone);
    if (!phoneCheck.valid) {
      throw new Error(phoneCheck.errorEn ?? "Invalid mobile number.");
    }
    if (!input.medicineName || input.medicineName.trim().length < 2) {
      throw new Error("Please enter the medicine name.");
    }

    const req: AvailabilityRequest = {
      id: generateId("REQ"),
      customerName: input.customerName.trim(),
      customerPhone: normalizeIndianPhone(input.customerPhone),
      medicineName: input.medicineName.trim(),
      saltOrStrength: input.saltOrStrength?.trim() || undefined,
      visitorCity: input.visitorCity?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
      status: "OPEN",
    };

    const existing = await this.getAvailabilityRequests();
    writeStorageJson(KEYS.REQUESTS, [req, ...existing]);
    return req;
  },

  async updateAvailabilityRequestStatus(
    id: string,
    status: AvailabilityRequest["status"]
  ): Promise<void> {
    const existing = await this.getAvailabilityRequests();
    const updated = existing.map((r) => (r.id === id ? { ...r, status } : r));
    writeStorageJson(KEYS.REQUESTS, updated);
  },
};