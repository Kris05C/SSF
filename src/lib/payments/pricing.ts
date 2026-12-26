import crypto from "node:crypto";

export type PaymentMethod = "upi" | "card" | "cod_advance";

export interface CartPricingInput {
  priceInr: number;
  quantity: number;
}

export interface OrderCalculation {
  subtotalInr: number;
  gstInr: number;
  totalInr: number;
  advanceRequiredInr: number;
  balanceDueInr: number;
  payNowInr: number;
}

/**
 * Computes exact whole-rupee order totals and 20% COD advance / 80% remaining balance split.
 * Uses integer-safe rounding so `advanceRequiredInr + balanceDueInr === totalInr` strictly holds.
 */
export function calculateOrderTotals(
  items: CartPricingInput[],
  paymentMethod: PaymentMethod,
  options: { includeGst?: boolean } = {},
): OrderCalculation {
  const subtotalInr = Math.round(
    items.reduce((sum, item) => sum + Math.max(0, item.priceInr) * Math.max(1, item.quantity), 0),
  );
  // Indicative catalog prices in India may be tax-inclusive or exclusive; default GST add-on is 0 unless explicitly enabled
  const gstInr = options.includeGst ? Math.round(subtotalInr * 0.18) : 0;
  const totalInr = subtotalInr + gstInr;

  if (paymentMethod === "cod_advance") {
    const advanceRequiredInr = Math.round(totalInr * 0.2);
    const balanceDueInr = totalInr - advanceRequiredInr;
    return {
      subtotalInr,
      gstInr,
      totalInr,
      advanceRequiredInr,
      balanceDueInr,
      payNowInr: advanceRequiredInr,
    };
  }

  return {
    subtotalInr,
    gstInr,
    totalInr,
    advanceRequiredInr: totalInr,
    balanceDueInr: 0,
    payNowInr: totalInr,
  };
}

/**
 * Verifies an HMAC-SHA256 payment webhook signature using constant-time comparison.
 */
export function verifyHmacSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): boolean {
  if (!signatureHeader || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const provided = signatureHeader.trim();
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(provided, "utf8"));
}

export function isLivePaymentEnabled(): boolean {
  return (
    process.env.PAYMENT_LIVE_ENABLED === "true" &&
    Boolean(process.env.RAZORPAY_KEY_ID?.trim()) &&
    Boolean(process.env.RAZORPAY_KEY_SECRET?.trim()) &&
    Boolean(process.env.RAZORPAY_WEBHOOK_SECRET?.trim())
  );
}
