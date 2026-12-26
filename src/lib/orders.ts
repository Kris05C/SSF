import { getDb } from "./db";
import { calculateOrderTotals, type PaymentMethod } from "./payments/pricing";
import type {
  OrderItem,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  PaymentTransactionRecord,
} from "./types";

function mapOrder(row: Record<string, unknown>): OrderRecord {
  let items: OrderItem[] = [];
  try {
    const parsed = JSON.parse(String(row.items_json ?? "[]"));
    if (Array.isArray(parsed)) items = parsed;
  } catch {
    items = [];
  }

  return {
    id: Number(row.id),
    order_number: String(row.order_number),
    user_id: row.user_id !== null && row.user_id !== undefined ? Number(row.user_id) : null,
    customer_name: String(row.customer_name),
    customer_email: String(row.customer_email),
    customer_phone: String(row.customer_phone),
    shipping_address: String(row.shipping_address),
    city: String(row.city),
    pincode: String(row.pincode),
    payment_method: String(row.payment_method) as PaymentMethod,
    payment_status: String(row.payment_status) as PaymentStatus,
    order_status: String(row.order_status) as OrderStatus,
    subtotal_inr: Number(row.subtotal_inr),
    gst_inr: Number(row.gst_inr),
    total_inr: Number(row.total_inr),
    advance_required_inr: Number(row.advance_required_inr),
    advance_paid_inr: Number(row.advance_paid_inr),
    balance_due_inr: Number(row.balance_due_inr),
    idempotency_key: String(row.idempotency_key),
    items,
    notes: row.notes ? String(row.notes) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapTx(row: Record<string, unknown>): PaymentTransactionRecord {
  return {
    id: Number(row.id),
    order_id: Number(row.order_id),
    gateway: String(row.gateway),
    gateway_order_id: String(row.gateway_order_id),
    gateway_payment_id: row.gateway_payment_id ? String(row.gateway_payment_id) : null,
    idempotency_key: String(row.idempotency_key),
    method: String(row.method) as "upi" | "card",
    amount_inr: Number(row.amount_inr),
    is_advance: Boolean(Number(row.is_advance ?? 0)),
    status: String(row.status) as "created" | "captured" | "failed",
    failure_reason: row.failure_reason ? String(row.failure_reason) : null,
    webhook_verified: Boolean(Number(row.webhook_verified ?? 0)),
    created_at: String(row.created_at),
  };
}

export interface CreateOrderInput {
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  idempotencyKey: string;
  items: Array<{ productId: number; finish: string; quantity: number }>;
  notes?: string | null;
}

export function createOrderIdempotent(
  input: CreateOrderInput,
): { order: OrderRecord; deduplicated: boolean } {
  const db = getDb();

  const existing = db
    .prepare("SELECT * FROM orders WHERE idempotency_key = ?")
    .get(input.idempotencyKey);
  if (existing) {
    return { order: mapOrder(existing), deduplicated: true };
  }

  const resolvedItems: OrderItem[] = [];
  for (const reqItem of input.items) {
    const productRow = db
      .prepare("SELECT id, sku, slug, name, timber_species, price_inr, image_url FROM products WHERE id = ?")
      .get(reqItem.productId);

    if (!productRow) {
      throw new Error(`Product ID ${reqItem.productId} not found in catalog`);
    }

    const qty = Math.max(1, Math.min(50, Math.floor(reqItem.quantity)));
    const unitPriceInr = Number(productRow.price_inr);
    resolvedItems.push({
      productId: Number(productRow.id),
      sku: String(productRow.sku),
      slug: String(productRow.slug),
      name: String(productRow.name),
      timber: String(productRow.timber_species),
      finish: reqItem.finish,
      quantity: qty,
      unitPriceInr,
      lineTotalInr: unitPriceInr * qty,
      imageUrl: String(productRow.image_url),
    });
  }

  const pricing = calculateOrderTotals(
    resolvedItems.map((i) => ({ priceInr: i.unitPriceInr, quantity: i.quantity })),
    input.paymentMethod,
  );

  const year = new Date().getFullYear();
  let orderNumber = `SSF-ORD-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
  while (db.prepare("SELECT id FROM orders WHERE order_number = ?").get(orderNumber)) {
    orderNumber = `SSF-ORD-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  const res = db
    .prepare(`
      INSERT INTO orders (
        order_number, user_id, customer_name, customer_email, customer_phone,
        shipping_address, city, pincode, payment_method, payment_status, order_status,
        subtotal_inr, gst_inr, total_inr, advance_required_inr, advance_paid_inr,
        balance_due_inr, idempotency_key, items_json, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'awaiting_payment', ?, ?, ?, ?, 0, ?, ?, ?, ?)
    `)
    .run(
      orderNumber,
      input.userId,
      input.customerName,
      input.customerEmail.toLowerCase(),
      input.customerPhone,
      input.shippingAddress,
      input.city,
      input.pincode,
      input.paymentMethod,
      pricing.subtotalInr,
      pricing.gstInr,
      pricing.totalInr,
      pricing.advanceRequiredInr,
      pricing.totalInr,
      input.idempotencyKey,
      JSON.stringify(resolvedItems),
      input.notes ?? null,
    );

  const created = db.prepare("SELECT * FROM orders WHERE id = ?").get(Number(res.lastInsertRowid));
  if (!created) throw new Error("Failed to reload created order");
  return { order: mapOrder(created), deduplicated: false };
}

export function getOrderByNumber(orderNumber: string): OrderRecord | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM orders WHERE order_number = ?").get(orderNumber);
  return row ? mapOrder(row) : null;
}

export function listOrdersForUser(userId: number, email: string): OrderRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) ORDER BY id DESC",
    )
    .all(userId, email);
  return rows.map(mapOrder);
}

export function listAllOrders(): OrderRecord[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM orders ORDER BY id DESC").all();
  return rows.map(mapOrder);
}

export function listOrderTransactions(orderId: number): PaymentTransactionRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM payment_transactions WHERE order_id = ? ORDER BY id DESC")
    .all(orderId);
  return rows.map(mapTx);
}

export interface RecordPaymentInput {
  orderNumber: string;
  gateway: "sandbox" | "razorpay";
  gatewayOrderId: string;
  gatewayPaymentId: string;
  idempotencyKey: string;
  method: "upi" | "card";
  amountInr: number;
  outcome: "captured" | "failed";
  failureReason?: string | null;
  webhookVerified?: boolean;
  rawPayload?: string | null;
}

export function recordOrderPayment(input: RecordPaymentInput): {
  order: OrderRecord;
  duplicateBlocked: boolean;
  alreadyPaid: boolean;
} {
  const db = getDb();
  const orderRow = db
    .prepare("SELECT * FROM orders WHERE order_number = ?")
    .get(input.orderNumber);
  if (!orderRow) {
    throw new Error("Order not found");
  }
  const order = mapOrder(orderRow);

  // Duplicate payment protection via idempotency_key or gateway_payment_id
  const dupTx = db
    .prepare(
      "SELECT * FROM payment_transactions WHERE idempotency_key = ? OR gateway_payment_id = ?",
    )
    .get(input.idempotencyKey, input.gatewayPaymentId);
  if (dupTx) {
    return { order, duplicateBlocked: true, alreadyPaid: order.payment_status === "paid" };
  }

  if (order.payment_status === "paid") {
    return { order, duplicateBlocked: true, alreadyPaid: true };
  }

  if (order.order_status === "cancelled") {
    throw new Error("Cannot record payment for a cancelled order");
  }

  const isAdvance = order.payment_method === "cod_advance";

  db.exec("BEGIN");
  try {
    db.prepare(`
      INSERT INTO payment_transactions (
        order_id, gateway, gateway_order_id, gateway_payment_id, idempotency_key,
        method, amount_inr, is_advance, status, failure_reason, webhook_verified, raw_payload
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      order.id,
      input.gateway,
      input.gatewayOrderId,
      input.gatewayPaymentId,
      input.idempotencyKey,
      input.method,
      input.amountInr,
      isAdvance ? 1 : 0,
      input.outcome,
      input.failureReason ?? null,
      input.webhookVerified ? 1 : 0,
      input.rawPayload ?? null,
    );

    if (input.outcome === "failed") {
      db.prepare(`
        UPDATE orders
        SET payment_status = CASE WHEN advance_paid_inr > 0 THEN payment_status ELSE 'failed' END,
            updated_at = datetime('now')
        WHERE id = ?
      `).run(order.id);
    } else {
      const nextPaid = Math.min(order.total_inr, order.advance_paid_inr + input.amountInr);
      const nextBalance = Math.max(0, order.total_inr - nextPaid);
      const nextPaymentStatus: PaymentStatus =
        nextBalance === 0
          ? "paid"
          : nextPaid >= order.advance_required_inr
            ? "advance_paid"
            : "pending";
      const nextOrderStatus: OrderStatus =
        order.order_status === "awaiting_payment" ? "confirmed" : order.order_status;

      db.prepare(`
        UPDATE orders
        SET advance_paid_inr = ?,
            balance_due_inr = ?,
            payment_status = ?,
            order_status = ?,
            updated_at = datetime('now')
        WHERE id = ?
      `).run(nextPaid, nextBalance, nextPaymentStatus, nextOrderStatus, order.id);
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(order.id);
  return {
    order: mapOrder(updated!),
    duplicateBlocked: false,
    alreadyPaid: false,
  };
}
