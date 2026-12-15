export type Language = "en" | "hinglish" | "hi";

export type PrescriptionType = "RX" | "OTC";

export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "ON_REQUEST";

export type MedicineCategory =
  | "Fever & Pain"
  | "Diabetes & Sugar"
  | "Blood Pressure & Heart"
  | "Stomach & Acidity"
  | "Antibiotics"
  | "Allergy & Cold"
  | "Thyroid & Chronic"
  | "Vitamins & Supplements"
  | "First Aid & Hygiene"
  | "Devices & Essentials";

export interface Medicine {
  id: string;
  name: string;
  salt: string;
  manufacturer: string;
  category: MedicineCategory;
  packSize: string;
  mrp: number;
  stockStatus: StockStatus;
  stockQty: number;
  prescriptionType: PrescriptionType;
  usageNote?: string;
  updatedAt: string;
}

export interface CartItem {
  medicineId: string;
  quantity: number;
}

export type FulfillmentMode = "STORE_PICKUP" | "LOCAL_DELIVERY";

export type OrderStatus =
  | "PENDING_RX_VERIFICATION"
  | "CLARIFICATION_NEEDED"
  | "APPROVED"
  | "READY_FOR_PICKUP"
  | "DISPATCHED"
  | "COMPLETED"
  | "CANCELLED";

export interface PrescriptionAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface OrderItemSnapshot {
  medicineId: string;
  name: string;
  salt: string;
  packSize: string;
  mrp: number;
  quantity: number;
  prescriptionType: PrescriptionType;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  fulfillmentMode: FulfillmentMode;
  pickupWindow?: string;
  addressLine?: string;
  landmark?: string;
  pincode?: string;
  deliveryNotes?: string;
  items: OrderItemSnapshot[];
  totalAmount: number;
  requiresPrescription: boolean;
  prescription?: PrescriptionAttachment;
  status: OrderStatus;
  pharmacistNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AvailabilityRequest {
  id: string;
  customerName: string;
  customerPhone: string;
  medicineName: string;
  saltOrStrength?: string;
  visitorCity?: string;
  notes?: string;
  createdAt: string;
  status: "OPEN" | "CONTACTED" | "FULFILLED";
}

export interface ValidationResult {
  valid: boolean;
  errorEn?: string;
  errorHinglish?: string;
  errorHi?: string;
}