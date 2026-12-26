import { NextResponse } from "next/server";
import { recordOrderPayment } from "@/lib/orders";
import { isLivePaymentEnabled, verifyHmacSignature } from "@/lib/payments/pricing";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  const liveEnabled = isLivePaymentEnabled();
  const secret = liveEnabled
    ? process.env.RAZORPAY_WEBHOOK_SECRET || ""
    : process.env.SANDBOX_WEBHOOK_SECRET || "ssf_sandbox_webhook_secret";

  if (!verifyHmacSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
            method?: string;
            error_description?: string;
            notes?: { orderNumber?: string };
          };
        };
      };
    };

    const entity = payload?.payload?.payment?.entity;
    const orderNumber = entity?.notes?.orderNumber;
    const paymentId = entity?.id;
    const gatewayOrderId = entity?.order_id || "webhook_order";

    if (!orderNumber || !paymentId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const amountInr = Math.round(Number(entity.amount ?? 0) / 100);
    const outcome = payload.event === "payment.failed" ? "failed" : "captured";
    const method = entity.method === "card" ? "card" : "upi";

    const result = await recordOrderPayment({
      orderNumber,
      gateway: liveEnabled ? "razorpay" : "sandbox",
      gatewayOrderId,
      gatewayPaymentId: paymentId,
      idempotencyKey: `webhook:${paymentId}`,
      method,
      amountInr,
      outcome,
      failureReason: outcome === "failed" ? entity.error_description || "Webhook payment failed" : null,
      webhookVerified: true,
      rawPayload: rawBody,
    });

    return NextResponse.json({
      ok: true,
      duplicateProtected: result.duplicateBlocked,
      orderNumber: result.order.order_number,
      paymentStatus: result.order.payment_status,
    });
  } catch {
    return NextResponse.json({ error: "Malformed webhook payload" }, { status: 400 });
  }
}
