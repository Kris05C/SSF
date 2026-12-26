import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { canAccessOrder, getSessionUser } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/http";
import { getOrderByNumber } from "@/lib/orders";
import { isLivePaymentEnabled } from "@/lib/payments/pricing";

const intentSchema = z.object({
  orderNumber: z.string().trim().min(5),
  method: z.enum(["upi", "card"]),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const json = await parseJsonBody(request);
  if (!json.ok) return json.response;
  const parsed = intentSchema.safeParse(json.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment intent request" }, { status: 400 });
  }

  const order = await getOrderByNumber(parsed.data.orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  if (!canAccessOrder(user, order)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (order.order_status === "cancelled") {
    return NextResponse.json({ error: "Cannot initialize payment for a cancelled order" }, { status: 409 });
  }

  if (order.payment_status === "paid") {
    return NextResponse.json({ error: "Order is already fully paid" }, { status: 409 });
  }
  if (order.payment_method === "cod_advance" && order.payment_status === "advance_paid") {
    return NextResponse.json(
      { error: "20% COD advance is already paid; remaining 80% is due on delivery" },
      { status: 409 },
    );
  }

  const amountToChargeInr =
    order.payment_method === "cod_advance" ? order.advance_required_inr : order.total_inr;

  const liveEnabled = isLivePaymentEnabled();
  if (liveEnabled) {
    // Live Razorpay Order creation via REST API when credentials + approval flag are configured
    const keyId = process.env.RAZORPAY_KEY_ID!;
    const keySecret = process.env.RAZORPAY_KEY_SECRET!;
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountToChargeInr * 100, // paise
        currency: "INR",
        receipt: order.order_number,
        notes: {
          orderNumber: order.order_number,
          paymentMethod: order.payment_method,
        },
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok) {
      return NextResponse.json(
        { error: rzpData?.error?.description || "Live payment gateway error" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      gateway: "razorpay",
      liveMode: true,
      keyId,
      gatewayOrderId: rzpData.id,
      amountInr: amountToChargeInr,
      orderNumber: order.order_number,
    });
  }

  // Sandbox / Test mode — live charges disabled until business credentials & approval are supplied
  const gatewayOrderId = `order_sbx_${crypto.randomBytes(8).toString("hex")}`;
  return NextResponse.json({
    gateway: "sandbox",
    liveMode: false,
    gatewayOrderId,
    amountInr: amountToChargeInr,
    orderNumber: order.order_number,
    method: parsed.data.method,
  });
}
