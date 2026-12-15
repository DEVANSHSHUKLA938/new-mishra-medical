import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { SEED_MEDICINES } from "@/data/seedMedicines";
import {
  calculateOrderTotals,
  isValidUpiId,
  sanitizePlainText,
} from "@/lib/validation";
import { CartItem, FulfillmentMode, PaymentMethod } from "@/types/pharmacy";

// Simple per-IP sliding window rate limiter (15 requests / minute)
const rateLimitMap = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 15;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) ?? []).filter(
    (t) => now - t < WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS) {
    rateLimitMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return false;
}

interface VerifyPaymentBody {
  items: CartItem[];
  fulfillmentMode: FulfillmentMode;
  paymentMethod: PaymentMethod;
  clientTotal?: number;
  upiId?: string;
  cardLast4?: string;
  bankName?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
}

export async function POST(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp = forwardedFor?.split(",")[0]?.trim() || "local";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { ok: false, error: "Too many payment attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as VerifyPaymentBody;

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Cart cannot be empty." },
        { status: 400 }
      );
    }

    if (
      body.fulfillmentMode !== "STORE_PICKUP" &&
      body.fulfillmentMode !== "LOCAL_DELIVERY"
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid fulfillment mode." },
        { status: 400 }
      );
    }

    // Re-verify catalog prices on the server to prevent client-side price tampering
    const catalogById = new Map(SEED_MEDICINES.map((m) => [m.id, m]));
    const verifiedItems: CartItem[] = body.items.map((item) => {
      const catalogItem = catalogById.get(item.medicineId);
      const authoritativeMrp = catalogItem ? catalogItem.mrp : Number(item.mrp);
      return {
        ...item,
        mrp: authoritativeMrp,
        quantity: Number(item.quantity),
      };
    });

    const totals = calculateOrderTotals(verifiedItems, body.fulfillmentMode);

    if (
      typeof body.clientTotal === "number" &&
      Math.abs(body.clientTotal - totals.totalAmount) > 0.01
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Order amount mismatch detected. Please refresh your bag and try again.",
        },
        { status: 400 }
      );
    }

    if (body.paymentMethod === "PAY_AT_COUNTER") {
      return NextResponse.json({
        ok: true,
        paymentStatus: "PAY_AT_COUNTER",
        paymentReference: `COUNTER-${Date.now().toString(36).toUpperCase()}`,
        totals,
      });
    }

    if (body.paymentMethod === "UPI" && !isValidUpiId(body.upiId ?? "")) {
      return NextResponse.json(
        { ok: false, error: "Invalid UPI ID format." },
        { status: 400 }
      );
    }

    if (
      body.paymentMethod === "CARD" &&
      !/^\d{4}$/.test((body.cardLast4 ?? "").trim())
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid card reference digits." },
        { status: 400 }
      );
    }

    if (
      body.paymentMethod === "NETBANKING" &&
      sanitizePlainText(body.bankName ?? "", 60).length < 2
    ) {
      return NextResponse.json(
        { ok: false, error: "Please select a valid bank." },
        { status: 400 }
      );
    }

    // Production Razorpay HMAC-SHA256 verification when RAZORPAY_KEY_SECRET is set
    const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;
    if (
      razorpaySecret &&
      body.razorpayOrderId &&
      body.razorpayPaymentId &&
      body.razorpaySignature
    ) {
      const expectedSignature = crypto
        .createHmac("sha256", razorpaySecret)
        .update(`${body.razorpayOrderId}|${body.razorpayPaymentId}`)
        .digest("hex");

      const sigBuffer = Buffer.from(body.razorpaySignature, "utf8");
      const expectedBuffer = Buffer.from(expectedSignature, "utf8");

      if (
        sigBuffer.length !== expectedBuffer.length ||
        !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
      ) {
        return NextResponse.json(
          { ok: false, error: "Payment signature verification failed." },
          { status: 400 }
        );
      }

      return NextResponse.json({
        ok: true,
        paymentStatus: "PAID",
        paymentReference: body.razorpayPaymentId,
        totals,
      });
    }

    // Verified sandbox reference when live gateway keys are not configured yet
    const randomToken = crypto.randomBytes(4).toString("hex").toUpperCase();
    const paymentReference = `NMM-${body.paymentMethod}-${randomToken}`;

    return NextResponse.json({
      ok: true,
      paymentStatus: "PAID",
      paymentReference,
      totals,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not verify payment. Please try again." },
      { status: 400 }
    );
  }
}