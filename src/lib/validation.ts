import {
  CartItem,
  FulfillmentMode,
  MedicineCategory,
  NewMedicineInput,
  PaymentMethod,
} from "@/types/pharmacy";

export const VALID_CATEGORIES: MedicineCategory[] = [
  "Fever & Pain",
  "Cold, Cough & Allergy",
  "Stomach & Digestion",
  "Diabetes & Heart Care",
  "First Aid & Skin",
  "Vitamins & Daily Wellness",
];

export const ALLOWED_PRESCRIPTION_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

export const MAX_PRESCRIPTION_BYTES = 5 * 1024 * 1024; // 5 MB
export const FREE_DELIVERY_THRESHOLD = 499;
export const LOCAL_DELIVERY_FEE = 30;

export function sanitizePlainText(input: string, maxLength = 200): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianPhone(raw: string): boolean {
  const normalized = normalizeIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(normalized);
}

export function isValidPincode(raw: string): boolean {
  return /^[1-9]\d{5}$/.test(raw.trim());
}

export function isValidUpiId(upiId: string): boolean {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(upiId.trim());
}

export function calculateOrderTotals(
  items: CartItem[],
  fulfillmentMode: FulfillmentMode
): {
  subtotalAmount: number;
  deliveryFee: number;
  totalAmount: number;
} {
  let subtotalAmount = 0;

  for (const item of items) {
    const safePrice = Number(item.mrp);
    const safeQty = Number(item.quantity);
    if (
      !Number.isFinite(safePrice) ||
      safePrice <= 0 ||
      !Number.isInteger(safeQty) ||
      safeQty <= 0 ||
      safeQty > 99
    ) {
      throw new Error(`Invalid item price or quantity for ${item.name}`);
    }
    subtotalAmount += safePrice * safeQty;
  }

  subtotalAmount = Number(subtotalAmount.toFixed(2));
  const deliveryFee =
    fulfillmentMode === "LOCAL_DELIVERY"
      ? subtotalAmount >= FREE_DELIVERY_THRESHOLD
        ? 0
        : LOCAL_DELIVERY_FEE
      : 0;
  const totalAmount = Number((subtotalAmount + deliveryFee).toFixed(2));

  return { subtotalAmount, deliveryFee, totalAmount };
}

export function validatePrescriptionFile(
  file: File
): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_PRESCRIPTION_TYPES.includes(file.type)) {
    return {
      ok: false,
      error: "Only JPG, PNG, WEBP, or PDF files are supported.",
    };
  }
  if (file.size <= 0 || file.size > MAX_PRESCRIPTION_BYTES) {
    return {
      ok: false,
      error: "Prescription file must be between 1 byte and 5 MB.",
    };
  }
  return { ok: true };
}

export function validateCheckoutInput(input: {
  customerName: string;
  customerPhone: string;
  fulfillmentMode: FulfillmentMode;
  pickupWindow?: string;
  addressLine?: string;
  landmark?: string;
  pincode?: string;
  paymentMethod: PaymentMethod;
  upiId?: string;
  cardLast4?: string;
  bankName?: string;
  hasRxItems: boolean;
  hasPrescription: boolean;
}): { ok: true } | { ok: false; error: string } {
  const cleanName = sanitizePlainText(input.customerName, 80);
  if (cleanName.length < 2) {
    return { ok: false, error: "Please enter your full name." };
  }

  if (!isValidIndianPhone(input.customerPhone)) {
    return {
      ok: false,
      error: "Please enter a valid 10-digit Indian mobile number.",
    };
  }

  if (input.fulfillmentMode === "STORE_PICKUP") {
    if (!sanitizePlainText(input.pickupWindow ?? "", 60)) {
      return { ok: false, error: "Please select a store pickup slot." };
    }
  } else {
    if (sanitizePlainText(input.addressLine ?? "", 180).length < 5) {
      return { ok: false, error: "Please enter a complete delivery address." };
    }
    if (!isValidPincode(input.pincode ?? "")) {
      return {
        ok: false,
        error: "Please enter a valid 6-digit PIN code.",
      };
    }
  }

  if (input.hasRxItems && !input.hasPrescription) {
    return {
      ok: false,
      error:
        "A valid doctor's prescription is required for prescription (Rx) medicines.",
    };
  }

  if (input.paymentMethod === "UPI" && !isValidUpiId(input.upiId ?? "")) {
    return {
      ok: false,
      error: "Please enter a valid UPI ID (example: name@okicici).",
    };
  }

  if (
    input.paymentMethod === "CARD" &&
    !/^\d{4}$/.test((input.cardLast4 ?? "").trim())
  ) {
    return {
      ok: false,
      error: "Please enter the last 4 digits of your card for reference.",
    };
  }

  if (
    input.paymentMethod === "NETBANKING" &&
    sanitizePlainText(input.bankName ?? "", 60).length < 2
  ) {
    return {
      ok: false,
      error: "Please choose your bank for net banking.",
    };
  }

  return { ok: true };
}

export function validateNewMedicine(
  input: NewMedicineInput
): { ok: true } | { ok: false; error: string } {
  if (sanitizePlainText(input.name, 100).length < 2) {
    return { ok: false, error: "Medicine name is required." };
  }
  if (sanitizePlainText(input.salt, 120).length < 2) {
    return { ok: false, error: "Active salt/composition is required." };
  }
  if (sanitizePlainText(input.manufacturer, 100).length < 2) {
    return { ok: false, error: "Manufacturer name is required." };
  }
  if (!VALID_CATEGORIES.includes(input.category)) {
    return { ok: false, error: "Invalid medicine category." };
  }
  if (sanitizePlainText(input.packSize, 80).length < 2) {
    return { ok: false, error: "Pack size is required." };
  }
  if (!Number.isFinite(input.mrp) || input.mrp <= 0 || input.mrp > 100000) {
    return { ok: false, error: "MRP must be a positive amount." };
  }
  if (
    !Number.isInteger(input.stockQty) ||
    input.stockQty < 0 ||
    input.stockQty > 100000
  ) {
    return { ok: false, error: "Stock quantity must be 0 or greater." };
  }
  return { ok: true };
}