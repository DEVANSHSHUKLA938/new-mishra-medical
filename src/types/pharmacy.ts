export type Language = "en" | "hinglish" | "hi";

export type PrescriptionType = "OTC" | "RX";

export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "ON_REQUEST";

export type FulfillmentMode = "STORE_PICKUP" | "LOCAL_DELIVERY";

export type PaymentMethod = "UPI" | "CARD" | "NETBANKING" | "PAY_AT_COUNTER";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "PAY_AT_COUNTER";

export type OrderStatus =
  | "PENDING_RX_VERIFICATION"
  | "CLARIFICATION_NEEDED"
  | "APPROVED"
  | "READY_FOR_PICKUP"
  | "DISPATCHED"
  | "COMPLETED"
  | "CANCELLED";

export type MedicineCategory =
  | "Fever & Pain"
  | "Cold, Cough & Allergy"
  | "Stomach & Digestion"
  | "Diabetes & Heart Care"
  | "First Aid & Skin"
  | "Vitamins & Daily Wellness";

export interface Medicine {
  id: string;
  name: string;
  salt: string;
  manufacturer: string;
  category: MedicineCategory;
  packSize: string;
  mrp: number;
  stockQty: number;
  stockStatus: StockStatus;
  prescriptionType: PrescriptionType;
  usageNote?: string;
}

export interface CartItem {
  medicineId: string;
  name: string;
  salt: string;
  mrp: number;
  packSize: string;
  prescriptionType: PrescriptionType;
  quantity: number;
}

export interface PrescriptionMeta {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  fulfillmentMode: FulfillmentMode;
  pickupWindow?: string;
  addressLine?: string;
  landmark?: string;
  pincode?: string;
  items: CartItem[];
  subtotalAmount: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  requiresPrescription: boolean;
  prescription?: PrescriptionMeta;
  status: OrderStatus;
  pharmacistNote?: string;
}

export interface AvailabilityRequest {
  id: string;
  createdAt: string;
  medicineName: string;
  saltOrStrength?: string;
  customerName: string;
  customerPhone: string;
  visitorCity?: string;
  notes?: string;
  status: "OPEN" | "CONTACTED" | "FULFILLED";
}

export interface NewMedicineInput {
  name: string;
  salt: string;
  manufacturer: string;
  category: MedicineCategory;
  packSize: string;
  mrp: number;
  stockQty: number;
  stockStatus: StockStatus;
  prescriptionType: PrescriptionType;
  usageNote?: string;
}

export interface PlaceOrderInput {
  customerName: string;
  customerPhone: string;
  fulfillmentMode: FulfillmentMode;
  pickupWindow?: string;
  addressLine?: string;
  landmark?: string;
  pincode?: string;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  paymentVerified?: boolean;
  items: CartItem[];
  prescription?: {
    file: File;
    meta: PrescriptionMeta;
  };
}

export interface CreateRequestInput {
  medicineName: string;
  saltOrStrength?: string;
  customerName: string;
  customerPhone: string;
  visitorCity?: string;
  notes?: string;
}