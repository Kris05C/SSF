import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { canAccessOrder, getSessionUser } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/http";
import { getOrderByNumber, recordOrderPayment } from "@/lib/orders";
import { isLivePaymentEnabled, verifyHmacSignature } from "@/lib/payments/pricing";

const verifySchema = z.object({
  orderNumber: z.string().trim().min(5),
  gateway: z.enum(["sandbox", "razorpay"]),
  gatewayOrderId: z.string().trim().min(5),
  gatewayPaymentId: z.string().trim().min(5),
  gatewaySignature: z.string().optional(),
  idempotencyKey: z.string().trim().min(8).max(120),
  method: z.enum(["upi", "card"]),
  outcome: z.enum(["captured", "failed"]).default("captured"),
  failureReason: z.string().trim().max(250).optional(),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const json = await parseJsonBody(request);
  if (!json.ok) return json.response;
  const parsed = verifySchema.safeParse(json.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment verification payload" }, { status: 400 });
  }

  const d = parsed.data;
  const order = await getOrderByNumber(d.orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  if (!canAccessOrder(user, order)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (order.order_status === "cancelled") {
    return NextResponse.json({ error: "Cannot process payment for a cancelled order" }, { status: 409 });
  }

  const liveEnabled = isLivePaymentEnabled();
  if (d.gateway === "razorpay" || liveEnabled) {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json({ error: "Live gateway secret is not configured" }, { status: 503 });
    }
    const valid = verifyHmacSignature(
      `${d.gatewayOrderId}|${d.gatewayPaymentId}`,
      d.gatewaySignature ?? null,
      keySecret,
    );
    if (!valid) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }
  } else {
    // Reject spoofed live gateway attempts in sandbox mode
    if (d.gateway !== "sandbox") {
      return NextResponse.json(
        { error: "Live payments are locked until business gateway credentials are approved." },
        { status: 403 },
      );
    }
  }

  const expectedAmountInr =
    order.payment_method === "cod_advance" ? order.advance_required_inr : order.total_inr;

  const result = await recordOrderPayment({
    orderNumber: d.orderNumber,
    gateway: d.gateway,
    gatewayOrderId: d.gatewayOrderId,
    gatewayPaymentId: d.gatewayPaymentId,
    idempotencyKey: d.idempotencyKey,
    method: d.method,
    amountInr: expectedAmountInr,
    outcome: d.outcome,
    failureReason: d.outcome === "failed" ? d.failureReason || "Simulated gateway failure" : null,
    webhookVerified: false,
    rawPayload: JSON.stringify({ verifiedAt: new Date().toISOString(), sandbox: !liveEnabled, hash: crypto.createHash("sha256").update(d.idempotencyKey).digest("hex") }),
  });

  if (result.duplicateBlocked) {
    return NextResponse.json(
      {
        ok: true,
        duplicateProtected: true,
        message: "Duplicate payment prevented; existing order state preserved.",
        order: result.order,
      },
      { status: 409 },
    );
  }

  return NextResponse.json({
    ok: d.outcome === "captured",
    order: result.order,
    duplicateProtected: false,
  });
}
