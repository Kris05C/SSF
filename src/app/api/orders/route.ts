import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, isStaffRole } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/http";
import { createOrderIdempotent, listAllOrders, listOrdersForUser } from "@/lib/orders";

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email().max(150),
  customerPhone: z.string().trim().min(7).max(25),
  shippingAddress: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^\d{6}$/, "Please enter a valid 6-digit PIN code"),
  paymentMethod: z.enum(["upi", "card", "cod_advance"]),
  idempotencyKey: z.string().trim().min(8).max(120),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        finish: z.string().trim().min(1).max(80),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1),
  notes: z.string().trim().max(1000).nullable().optional(),
});

export async function GET() {
  await connection();
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const orders = isStaffRole(user.role)
    ? await listAllOrders()
    : await listOrdersForUser(user.id, user.email);

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to place an order so your order remains protected." },
        { status: 401 },
      );
    }

    const json = await parseJsonBody(request);
    if (!json.ok) return json.response;
    const parsed = createOrderSchema.safeParse(json.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your shipping and order details", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { order, deduplicated } = await createOrderIdempotent({
      userId: user.id,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      customerPhone: parsed.data.customerPhone,
      shippingAddress: parsed.data.shippingAddress,
      city: parsed.data.city,
      pincode: parsed.data.pincode,
      paymentMethod: parsed.data.paymentMethod,
      idempotencyKey: parsed.data.idempotencyKey,
      items: parsed.data.items,
      notes: parsed.data.notes ?? null,
    });

    return NextResponse.json({ ok: true, order, deduplicated }, { status: deduplicated ? 200 : 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
