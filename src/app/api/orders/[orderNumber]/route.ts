import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { canAccessOrder, getSessionUser, isStaffRole } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/http";
import {
  getOrderByNumber,
  listOrderEvents,
  listOrderTransactions,
  updateOrderAdminRecord,
} from "@/lib/orders";

const patchOrderSchema = z.object({
  orderStatus: z
    .enum(["awaiting_payment", "confirmed", "in_workshop", "dispatched", "delivered", "cancelled"])
    .optional(),
  markCodBalanceCollected: z.boolean().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> },
) {
  await connection();
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { orderNumber } = await context.params;
  const order = await getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (!canAccessOrder(user, order)) {
    return NextResponse.json(
      { error: "Forbidden: you cannot access another customer's order" },
      { status: 403 },
    );
  }

  const [transactions, events] = await Promise.all([
    listOrderTransactions(order.id),
    listOrderEvents(order.id),
  ]);
  return NextResponse.json({ order, transactions, events });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!isStaffRole(user.role)) {
    return NextResponse.json({ error: "Forbidden: staff access required" }, { status: 403 });
  }

  const { orderNumber } = await context.params;
  const order = await getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const json = await parseJsonBody(request);
  if (!json.ok) return json.response;
  const parsed = patchOrderSchema.safeParse(json.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order update" }, { status: 400 });
  }
  if (!parsed.data.orderStatus && !parsed.data.markCodBalanceCollected) {
    return NextResponse.json({ error: "No order updates specified" }, { status: 400 });
  }

  if (parsed.data.orderStatus === "cancelled" && user.role !== "owner") {
    return NextResponse.json(
      { error: "Forbidden: cancelling an order requires Owner approval" },
      { status: 403 },
    );
  }

  if (parsed.data.markCodBalanceCollected && order.order_status === "cancelled") {
    return NextResponse.json(
      { error: "Cannot collect COD balance on a cancelled order" },
      { status: 409 },
    );
  }

  try {
    const updated = await updateOrderAdminRecord(order, parsed.data, user);
    return NextResponse.json({ ok: true, order: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
