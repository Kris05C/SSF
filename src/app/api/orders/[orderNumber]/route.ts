import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { canAccessOrder, getSessionUser, isStaffRole } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { parseJsonBody } from "@/lib/http";
import { getOrderByNumber, listOrderTransactions } from "@/lib/orders";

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
  const order = getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (!canAccessOrder(user, order)) {
    return NextResponse.json(
      { error: "Forbidden: you cannot access another customer's order" },
      { status: 403 },
    );
  }

  const transactions = listOrderTransactions(order.id);
  return NextResponse.json({ order, transactions });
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
  const order = getOrderByNumber(orderNumber);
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

  const db = getDb();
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

  db.exec("BEGIN");
  try {
    if (parsed.data.orderStatus) {
      db.prepare("UPDATE orders SET order_status = ?, updated_at = datetime('now') WHERE id = ?").run(
        parsed.data.orderStatus,
        order.id,
      );
      db.prepare(`
        INSERT INTO audit_logs (
          actor_user_id, actor_name, actor_role, entity_type, entity_id,
          action, previous_value, new_value, reason
        ) VALUES (?, ?, ?, 'order', ?, 'update_order_status', ?, ?, ?)
      `).run(
        user.id,
        user.name,
        user.role,
        orderNumber,
        order.order_status,
        parsed.data.orderStatus,
        `Staff updated order status to ${parsed.data.orderStatus}`,
      );
    }

    if (parsed.data.markCodBalanceCollected) {
      db.prepare(`
        UPDATE orders
        SET advance_paid_inr = total_inr,
            balance_due_inr = 0,
            payment_status = 'paid',
            updated_at = datetime('now')
        WHERE id = ?
      `).run(order.id);
      db.prepare(`
        INSERT INTO audit_logs (
          actor_user_id, actor_name, actor_role, entity_type, entity_id,
          action, previous_value, new_value, reason
        ) VALUES (?, ?, ?, 'order', ?, 'collect_cod_balance', ?, ?, ?)
      `).run(
        user.id,
        user.name,
        user.role,
        orderNumber,
        String(order.balance_due_inr),
        "0",
        "80% COD balance marked collected on delivery",
      );
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    const message = err instanceof Error ? err.message : "Failed to update order";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  const updated = getOrderByNumber(orderNumber);
  return NextResponse.json({ ok: true, order: updated });
}
