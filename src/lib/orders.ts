import { getDb } from "./db";
import type { SessionUser } from "./auth/session";
import { calculateOrderTotals, type PaymentMethod } from "./payments/pricing";
import { createSupabaseAdminClient } from "./supabase/server";
import type {
  OrderEventRecord,
  OrderItem,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  PaymentTransactionRecord,
} from "./types";

function mapOrder(row: Record<string, unknown>): OrderRecord {
  let items: OrderItem[] = [];
  if (Array.isArray(row.items_json)) {
    items = row.items_json as OrderItem[];
  } else {
    try {
      const parsed = JSON.parse(String(row.items_json ?? "[]"));
      if (Array.isArray(parsed)) items = parsed;
    } catch {
      items = [];
    }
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
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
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
    is_advance: Boolean(
      typeof row.is_advance === "boolean" ? row.is_advance : Number(row.is_advance ?? 0),
    ),
    status: String(row.status) as "created" | "captured" | "failed",
    failure_reason: row.failure_reason ? String(row.failure_reason) : null,
    webhook_verified: Boolean(
      typeof row.webhook_verified === "boolean"
        ? row.webhook_verified
        : Number(row.webhook_verified ?? 0),
    ),
    created_at: String(row.created_at ?? ""),
  };
}

function mapOrderEvent(row: Record<string, unknown>): OrderEventRecord {
  return {
    id: Number(row.id),
    order_id: Number(row.order_id),
    status: String(row.status),
    title: String(row.title),
    notes: String(row.notes ?? ""),
    actor_name: String(row.actor_name ?? "Shiv Sagar Desk"),
    created_at: String(row.created_at ?? ""),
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

export async function createOrderIdempotent(
  input: CreateOrderInput,
): Promise<{ order: OrderRecord; deduplicated: boolean }> {
  const supabase = createSupabaseAdminClient();
  const year = new Date().getFullYear();

  if (supabase) {
    const { data: existing } = await supabase
      .from("orders")
      .select("*")
      .eq("idempotency_key", input.idempotencyKey)
      .maybeSingle();

    if (existing) {
      return { order: mapOrder(existing), deduplicated: true };
    }

    const productIds = Array.from(new Set(input.items.map((i) => i.productId)));
    const { data: prodRows, error: prodErr } = await supabase
      .from("products")
      .select("id, sku, slug, name, timber_species, price_inr, image_url")
      .in("id", productIds);

    if (prodErr) throw new Error(prodErr.message);
    const prodMap = new Map((prodRows ?? []).map((p) => [Number(p.id), p]));

    const resolvedItems: OrderItem[] = input.items.map((reqItem) => {
      const productRow = prodMap.get(reqItem.productId);
      if (!productRow) {
        throw new Error(`Product ID ${reqItem.productId} not found in catalog`);
      }
      const qty = Math.max(1, Math.min(50, Math.floor(reqItem.quantity)));
      const unitPriceInr = Number(productRow.price_inr);
      return {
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
      };
    });

    const pricing = calculateOrderTotals(
      resolvedItems.map((i) => ({ priceInr: i.unitPriceInr, quantity: i.quantity })),
      input.paymentMethod,
    );

    let orderNumber = `SSF-ORD-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
    for (let i = 0; i < 5; i++) {
      const { data: dup } = await supabase
        .from("orders")
        .select("id")
        .eq("order_number", orderNumber)
        .maybeSingle();
      if (!dup) break;
      orderNumber = `SSF-ORD-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const { data: created, error: createErr } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: input.userId,
        customer_name: input.customerName,
        customer_email: input.customerEmail.toLowerCase(),
        customer_phone: input.customerPhone,
        shipping_address: input.shippingAddress,
        city: input.city,
        pincode: input.pincode,
        payment_method: input.paymentMethod,
        payment_status: "pending",
        order_status: "awaiting_payment",
        subtotal_inr: pricing.subtotalInr,
        gst_inr: pricing.gstInr,
        total_inr: pricing.totalInr,
        advance_required_inr: pricing.advanceRequiredInr,
        advance_paid_inr: 0,
        balance_due_inr: pricing.totalInr,
        idempotency_key: input.idempotencyKey,
        items_json: resolvedItems,
        notes: input.notes ?? null,
      })
      .select("*")
      .single();

    if (createErr || !created) {
      throw new Error(createErr?.message || "Failed to create order in Supabase");
    }

    await supabase.from("order_events").insert({
      order_id: Number(created.id),
      status: "awaiting_payment",
      title: "Order Created",
      notes:
        input.paymentMethod === "cod_advance"
          ? "20% COD advance scheduled; awaiting online advance payment."
          : "Awaiting online payment confirmation.",
      actor_name: input.customerName,
    });

    return { order: mapOrder(created), deduplicated: false };
  }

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
      .prepare(
        "SELECT id, sku, slug, name, timber_species, price_inr, image_url FROM products WHERE id = ?",
      )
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

  const createdId = Number(res.lastInsertRowid);
  db.prepare(`
    INSERT INTO order_events (order_id, status, title, notes, actor_name)
    VALUES (?, 'awaiting_payment', 'Order Created', ?, ?)
  `).run(
    createdId,
    input.paymentMethod === "cod_advance"
      ? "20% COD advance scheduled; awaiting online advance payment."
      : "Awaiting online payment confirmation.",
    input.customerName,
  );

  const created = db.prepare("SELECT * FROM orders WHERE id = ?").get(createdId);
  if (!created) throw new Error("Failed to reload created order");
  return { order: mapOrder(created), deduplicated: false };
}

export async function getOrderByNumber(orderNumber: string): Promise<OrderRecord | null> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("order_number", orderNumber)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapOrder(data) : null;
  }

  const db = getDb();
  const row = db.prepare("SELECT * FROM orders WHERE order_number = ?").get(orderNumber);
  return row ? mapOrder(row) : null;
}

export async function listOrdersForUser(
  userId: number,
  email: string,
): Promise<OrderRecord[]> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .or(`user_id.eq.${userId},customer_email.ilike.${email.toLowerCase()}`)
      .order("id", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapOrder);
  }

  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) ORDER BY id DESC",
    )
    .all(userId, email);
  return rows.map(mapOrder);
}

export async function listAllOrders(): Promise<OrderRecord[]> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("id", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapOrder);
  }

  const db = getDb();
  const rows = db.prepare("SELECT * FROM orders ORDER BY id DESC").all();
  return rows.map(mapOrder);
}

export async function listOrderTransactions(
  orderId: number,
): Promise<PaymentTransactionRecord[]> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("payment_transactions")
      .select("*")
      .eq("order_id", orderId)
      .order("id", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapTx);
  }

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM payment_transactions WHERE order_id = ? ORDER BY id DESC")
    .all(orderId);
  return rows.map(mapTx);
}

export async function listOrderEvents(orderId: number): Promise<OrderEventRecord[]> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("order_events")
      .select("*")
      .eq("order_id", orderId)
      .order("id", { ascending: true });
    if (!error && data) return data.map(mapOrderEvent);
    return [];
  }

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM order_events WHERE order_id = ? ORDER BY id ASC")
    .all(orderId);
  return rows.map(mapOrderEvent);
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

export async function recordOrderPayment(input: RecordPaymentInput): Promise<{
  order: OrderRecord;
  duplicateBlocked: boolean;
  alreadyPaid: boolean;
}> {
  const order = await getOrderByNumber(input.orderNumber);
  if (!order) {
    throw new Error("Order not found");
  }

  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data: dupTx } = await supabase
      .from("payment_transactions")
      .select("id")
      .or(
        `idempotency_key.eq.${input.idempotencyKey},gateway_payment_id.eq.${input.gatewayPaymentId}`,
      )
      .maybeSingle();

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
    const { error: txErr } = await supabase.from("payment_transactions").insert({
      order_id: order.id,
      gateway: input.gateway,
      gateway_order_id: input.gatewayOrderId,
      gateway_payment_id: input.gatewayPaymentId,
      idempotency_key: input.idempotencyKey,
      method: input.method,
      amount_inr: input.amountInr,
      is_advance: isAdvance,
      status: input.outcome,
      failure_reason: input.failureReason ?? null,
      webhook_verified: Boolean(input.webhookVerified),
      raw_payload: input.rawPayload ?? null,
    });
    if (txErr) throw new Error(txErr.message);

    if (input.outcome === "failed") {
      if (order.advance_paid_inr <= 0) {
        await supabase
          .from("orders")
          .update({ payment_status: "failed", updated_at: new Date().toISOString() })
          .eq("id", order.id);
      }
      await supabase.from("order_events").insert({
        order_id: order.id,
        status: "payment_failed",
        title: "Payment Attempt Failed",
        notes: input.failureReason || "Gateway declined authorization",
        actor_name: input.gateway.toUpperCase(),
      });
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

      await supabase
        .from("orders")
        .update({
          advance_paid_inr: nextPaid,
          balance_due_inr: nextBalance,
          payment_status: nextPaymentStatus,
          order_status: nextOrderStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id);

      await supabase.from("order_events").insert({
        order_id: order.id,
        status: nextOrderStatus,
        title: isAdvance ? "20% COD Advance Captured" : "Full Payment Captured",
        notes: `Captured via ${input.method.toUpperCase()} (${input.gatewayPaymentId}).`,
        actor_name: input.gateway.toUpperCase(),
      });
    }

    const updated = (await getOrderByNumber(input.orderNumber))!;
    return { order: updated, duplicateBlocked: false, alreadyPaid: false };
  }

  const db = getDb();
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
      db.prepare(`
        INSERT INTO order_events (order_id, status, title, notes, actor_name)
        VALUES (?, 'payment_failed', 'Payment Attempt Failed', ?, ?)
      `).run(
        order.id,
        input.failureReason || "Gateway declined authorization",
        input.gateway.toUpperCase(),
      );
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

      db.prepare(`
        INSERT INTO order_events (order_id, status, title, notes, actor_name)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        order.id,
        nextOrderStatus,
        isAdvance ? "20% COD Advance Captured" : "Full Payment Captured",
        `Captured via ${input.method.toUpperCase()} (${input.gatewayPaymentId}).`,
        input.gateway.toUpperCase(),
      );
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  return {
    order: (await getOrderByNumber(input.orderNumber))!,
    duplicateBlocked: false,
    alreadyPaid: false,
  };
}

export async function updateOrderAdminRecord(
  order: OrderRecord,
  patch: { orderStatus?: OrderStatus; markCodBalanceCollected?: boolean },
  actor: SessionUser,
): Promise<OrderRecord> {
  const supabase = createSupabaseAdminClient();

  if (supabase) {
    if (patch.orderStatus) {
      const { error } = await supabase
        .from("orders")
        .update({ order_status: patch.orderStatus, updated_at: new Date().toISOString() })
        .eq("id", order.id);
      if (error) throw new Error(error.message);

      await supabase.from("audit_logs").insert({
        actor_user_id: actor.id,
        actor_name: actor.name,
        actor_role: actor.role,
        entity_type: "order",
        entity_id: order.order_number,
        action: "update_order_status",
        previous_value: order.order_status,
        new_value: patch.orderStatus,
        reason: `Staff updated order status to ${patch.orderStatus}`,
      });

      await supabase.from("order_events").insert({
        order_id: order.id,
        status: patch.orderStatus,
        title: `Status: ${patch.orderStatus.replace(/_/g, " ")}`,
        notes: `Updated by ${actor.name} (${actor.role})`,
        actor_name: actor.name,
      });
    }

    if (patch.markCodBalanceCollected) {
      const { error } = await supabase
        .from("orders")
        .update({
          advance_paid_inr: order.total_inr,
          balance_due_inr: 0,
          payment_status: "paid",
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id);
      if (error) throw new Error(error.message);

      await supabase.from("audit_logs").insert({
        actor_user_id: actor.id,
        actor_name: actor.name,
        actor_role: actor.role,
        entity_type: "order",
        entity_id: order.order_number,
        action: "collect_cod_balance",
        previous_value: String(order.balance_due_inr),
        new_value: "0",
        reason: "80% COD balance marked collected on delivery",
      });

      await supabase.from("order_events").insert({
        order_id: order.id,
        status: "paid",
        title: "80% COD Balance Collected",
        notes: `Collected on delivery by ${actor.name}`,
        actor_name: actor.name,
      });
    }

    return (await getOrderByNumber(order.order_number))!;
  }

  const db = getDb();
  db.exec("BEGIN");
  try {
    if (patch.orderStatus) {
      db.prepare("UPDATE orders SET order_status = ?, updated_at = datetime('now') WHERE id = ?").run(
        patch.orderStatus,
        order.id,
      );
      db.prepare(`
        INSERT INTO audit_logs (
          actor_user_id, actor_name, actor_role, entity_type, entity_id,
          action, previous_value, new_value, reason
        ) VALUES (?, ?, ?, 'order', ?, 'update_order_status', ?, ?, ?)
      `).run(
        actor.id,
        actor.name,
        actor.role,
        order.order_number,
        order.order_status,
        patch.orderStatus,
        `Staff updated order status to ${patch.orderStatus}`,
      );
      db.prepare(`
        INSERT INTO order_events (order_id, status, title, notes, actor_name)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        order.id,
        patch.orderStatus,
        `Status: ${patch.orderStatus.replace(/_/g, " ")}`,
        `Updated by ${actor.name} (${actor.role})`,
        actor.name,
      );
    }

    if (patch.markCodBalanceCollected) {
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
        actor.id,
        actor.name,
        actor.role,
        order.order_number,
        String(order.balance_due_inr),
        "0",
        "80% COD balance marked collected on delivery",
      );
      db.prepare(`
        INSERT INTO order_events (order_id, status, title, notes, actor_name)
        VALUES (?, 'paid', '80% COD Balance Collected', ?, ?)
      `).run(order.id, `Collected on delivery by ${actor.name}`, actor.name);
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  return (await getOrderByNumber(order.order_number))!;
}
