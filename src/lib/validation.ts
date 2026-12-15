import {
  Medicine,
  MedicineCategory,
  PrescriptionType,
  StockStatus,
  ValidationResult,
} from "@/types/pharmacy";

export const MAX_PRESCRIPTION_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_PRESCRIPTION_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const VALID_CATEGORIES: MedicineCategory[] = [
  "Fever & Pain",
  "Diabetes & Sugar",
  "Blood Pressure & Heart",
  "Stomach & Acidity",
  "Antibiotics",
  "Allergy & Cold",
  "Thyroid & Chronic",
  "Vitamins & Supplements",
  "First Aid & Hygiene",
  "Devices & Essentials",
];

export function validateIndianPhone(raw: string): ValidationResult {
  const cleaned = raw.replace(/\D/g, "");
  const normalized =
    cleaned.length === 12 && cleaned.startsWith("91")
      ? cleaned.slice(2)
      : cleaned;

  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return {
      valid: false,
      errorEn: "Enter a valid 10-digit Indian mobile number (starting with 6-9).",
      errorHi: "Sahi 10-ankon ka mobile number darj karein (6-9 se shuru).",
    };
  }
  return { valid: true };
}

export function normalizeIndianPhone(raw: string): string {
  const cleaned = raw.replace(/\D/g, "");
  if (cleaned.length === 12 && cleaned.startsWith("91")) {
    return cleaned.slice(2);
  }
  return cleaned;
}

export function validatePincode(
  raw: string,
  serviceablePincodes: string[]
): ValidationResult {
  const pin = raw.trim();
  if (!/^\d{6}$/.test(pin)) {
    return {
      valid: false,
      errorEn: "Enter a valid 6-digit pincode.",
      errorHi: "Sahi 6-ankon ka pincode darj karein.",
    };
  }
  if (!serviceablePincodes.includes(pin)) {
    return {
      valid: false,
      errorEn: `Local delivery is currently available only in pincodes: ${serviceablePincodes.join(", ")}. Please choose Store Pickup instead.`,
      errorHi: `Local delivery abhi sirf in pincodes mein uplabdh hai: ${serviceablePincodes.join(", ")}. Kripya Store Pickup chunein.`,
    };
  }
  return { valid: true };
}

export function validatePrescriptionFile(file: File): ValidationResult {
  if (!file) {
    return {
      valid: false,
      errorEn: "Please select a prescription image or PDF file.",
      errorHi: "Kripya doctor ke parche ki photo ya PDF chunein.",
    };
  }

  const mime = file.type.toLowerCase();
  const isAllowed = (ALLOWED_PRESCRIPTION_MIME_TYPES as readonly string[]).includes(
    mime
  );

  if (!isAllowed) {
    return {
      valid: false,
      errorEn: "Unsupported file format. Upload JPG, PNG, WEBP, or PDF only.",
      errorHi: "Galat file format. Sirf JPG, PNG, WEBP, ya PDF upload karein.",
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      errorEn: "The selected file is empty.",
      errorHi: "Chuni hui file khali hai.",
    };
  }

  if (file.size > MAX_PRESCRIPTION_SIZE_BYTES) {
    return {
      valid: false,
      errorEn: "File is too large. Maximum allowed size is 5 MB.",
      errorHi: "File bahut badi hai. Adhiktham size 5 MB hona chahiye.",
    };
  }

  return { valid: true };
}

export function validateMedicineInput(
  input: Partial<Medicine>
): ValidationResult {
  if (!input.name || input.name.trim().length < 2) {
    return {
      valid: false,
      errorEn: "Medicine name must be at least 2 characters.",
      errorHi: "Dawai ka naam kam se kam 2 aksharon ka hona chahiye.",
    };
  }
  if (!input.salt || input.salt.trim().length < 2) {
    return {
      valid: false,
      errorEn: "Active salt/composition is required.",
      errorHi: "Salt/composition likhna zaroori hai.",
    };
  }
  if (!input.manufacturer || input.manufacturer.trim().length < 2) {
    return {
      valid: false,
      errorEn: "Manufacturer/Brand name is required.",
      errorHi: "Company/Brand ka naam zaroori hai.",
    };
  }
  if (!input.packSize || input.packSize.trim().length < 1) {
    return {
      valid: false,
      errorEn: "Pack size is required (e.g., Strip of 10 tablets).",
      errorHi: "Pack size zaroori hai (jaise 10 goli ka patta).",
    };
  }
  if (typeof input.mrp !== "number" || Number.isNaN(input.mrp) || input.mrp <= 0) {
    return {
      valid: false,
      errorEn: "MRP must be a positive number.",
      errorHi: "MRP 0 se zyada hona chahiye.",
    };
  }
  if (
    typeof input.stockQty !== "number" ||
    Number.isNaN(input.stockQty) ||
    input.stockQty < 0
  ) {
    return {
      valid: false,
      errorEn: "Stock quantity cannot be negative.",
      errorHi: "Stock quantity 0 ya usse zyada honi chahiye.",
    };
  }
  return { valid: true };
}

export interface BulkImportParseResult {
  medicines: Omit<Medicine, "id" | "updatedAt">[];
  errors: string[];
}

function normalizeCategory(raw: string): MedicineCategory {
  const found = VALID_CATEGORIES.find(
    (c) => c.toLowerCase() === raw.trim().toLowerCase()
  );
  return found ?? "Devices & Essentials";
}

function normalizePrescriptionType(raw: string): PrescriptionType {
  const v = raw.trim().toUpperCase();
  return v === "OTC" ? "OTC" : "RX";
}

function normalizeStockStatus(raw: string, qty: number): StockStatus {
  const v = raw.trim().toUpperCase();
  if (v === "IN_STOCK" || v === "LOW_STOCK" || v === "ON_REQUEST") {
    return v;
  }
  if (qty === 0) return "ON_REQUEST";
  if (qty <= 5) return "LOW_STOCK";
  return "IN_STOCK";
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseBulkMedicines(
  rawText: string,
  format: "json" | "csv"
): BulkImportParseResult {
  const medicines: Omit<Medicine, "id" | "updatedAt">[] = [];
  const errors: string[] = [];

  if (!rawText.trim()) {
    return { medicines: [], errors: ["Input is empty."] };
  }

  if (format === "json") {
    try {
      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed)) {
        return {
          medicines: [],
          errors: ["JSON must be an array of medicine objects."],
        };
      }
      parsed.forEach((row, idx) => {
        const mrp = Number(row.mrp);
        const stockQty = Number(row.stockQty ?? 0);
        const candidate: Omit<Medicine, "id" | "updatedAt"> = {
          name: String(row.name ?? "").trim(),
          salt: String(row.salt ?? "").trim(),
          manufacturer: String(row.manufacturer ?? "").trim(),
          category: normalizeCategory(String(row.category ?? "")),
          packSize: String(row.packSize ?? "").trim(),
          mrp,
          stockQty,
          stockStatus: normalizeStockStatus(
            String(row.stockStatus ?? ""),
            stockQty
          ),
          prescriptionType: normalizePrescriptionType(
            String(row.prescriptionType ?? "RX")
          ),
          usageNote: row.usageNote ? String(row.usageNote).trim() : undefined,
        };
        const check = validateMedicineInput(candidate);
        if (!check.valid) {
          errors.push(`Row ${idx + 1}: ${check.errorEn}`);
        } else {
          medicines.push(candidate);
        }
      });
    } catch {
      return {
        medicines: [],
        errors: ["Invalid JSON syntax. Please check commas and quotes."],
      };
    }
    return { medicines, errors };
  }

  // CSV format: name,salt,manufacturer,category,packSize,mrp,stockQty,stockStatus,prescriptionType,usageNote
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      medicines: [],
      errors: ["CSV must include a header row and at least one data row."],
    };
  }

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length < 6) {
      errors.push(`Line ${i + 1}: Missing required columns.`);
      continue;
    }
    const mrp = Number(cols[5]);
    const stockQty = Number(cols[6] ?? 0);
    const candidate: Omit<Medicine, "id" | "updatedAt"> = {
      name: cols[0] ?? "",
      salt: cols[1] ?? "",
      manufacturer: cols[2] ?? "",
      category: normalizeCategory(cols[3] ?? ""),
      packSize: cols[4] ?? "",
      mrp,
      stockQty,
      stockStatus: normalizeStockStatus(cols[7] ?? "", stockQty),
      prescriptionType: normalizePrescriptionType(cols[8] ?? "RX"),
      usageNote: cols[9] ? cols[9] : undefined,
    };

    const check = validateMedicineInput(candidate);
    if (!check.valid) {
      errors.push(`Line ${i + 1}: ${check.errorEn}`);
    } else {
      medicines.push(candidate);
    }
  }

  return { medicines, errors };
}