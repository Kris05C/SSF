import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { canAccessOrder, getSessionUser } from "@/lib/auth/session";
import { getOrderByNumber, listOrderTransactions } from "@/lib/orders";
import { formatInr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Order Receipt",
  robots: { index: false, follow: false },
};

async function OrderDetailLoader({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  await connection();
  const user = await getSessionUser();
  const { orderNumber } = await params;

  if (!user) {
    redirect(`/login?next=/orders/${orderNumber}`);
  }

  const order = getOrderByNumber(orderNumber);
  if (!order) {
    notFound();
  }

  if (!canAccessOrder(user, order)) {
    return (
      <div className="bg-red-50 border border-red-200 p-8 space-y-3 text-red-950">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="h-5 w-5 text-red-700" />
          <span>403 Forbidden — Access Restricted</span>
        </div>
        <p className="text-sm">
          You cannot view another customer&apos;s order receipt. Orders are strictly isolated to the purchasing customer and authorized showroom staff.
        </p>
        <Link href="/orders" className="inline-block text-xs underline font-medium">
          Return to My Orders
        </Link>
      </div>
    );
  }

  const txs = listOrderTransactions(order.id);

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E4DBCD] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4DBCD] pb-5">
          <div>
            <p className="font-mono text-xs text-[#9C7138]">{order.order_number}</p>
            <h1 className="font-serif text-3xl font-semibold text-[#22160F] mt-1">
              {order.customer_name}
            </h1>
            <p className="text-xs text-[#66564B]">
              {order.shipping_address}, {order.city} — {order.pincode} • {order.customer_phone}
            </p>
          </div>
          <div className="text-right space-y-1 text-xs">
            <span className="inline-block px-3 py-1 bg-[#22160F] text-[#FAF7F2] uppercase tracking-[0.14em]">
              Order: {order.order_status}
            </span>
            <p className="text-[#66564B]">Payment Status: {order.payment_status}</p>
          </div>
        </div>

        <ul className="divide-y divide-[#F2ECE2] text-sm">
          {order.items.map((item, i) => (
            <li key={`${item.sku}-${i}`} className="py-3 flex justify-between gap-4">
              <div>
                <p className="font-medium text-[#22160F]">{item.name}</p>
                <p className="text-xs text-[#66564B]">
                  {item.sku} • {item.timber} • {item.finish} × {item.quantity}
                </p>
              </div>
              <span className="font-mono">{formatInr(item.lineTotalInr)}</span>
            </li>
          ))}
        </ul>

        <div className="bg-[#F2ECE2] border border-[#E4DBCD] p-5 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Total Order Value</span>
            <span className="font-mono font-semibold">{formatInr(order.total_inr)}</span>
          </div>
          <div className="flex justify-between text-[#385040]">
            <span>Amount Paid Online</span>
            <span className="font-mono font-semibold">{formatInr(order.advance_paid_inr)}</span>
          </div>
          <div className="flex justify-between text-[#5A3928] border-t border-[#E4DBCD] pt-2">
            <span>
              {order.payment_method === "cod_advance"
                ? "Remaining 80% Balance (Due on Delivery)"
                : "Remaining Balance"}
            </span>
            <span className="font-mono font-semibold">{formatInr(order.balance_due_inr)}</span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E4DBCD] p-6 space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-[#22160F]">
          Payment &amp; Webhook Audit Trail
        </h2>
        {txs.length === 0 ? (
          <p className="text-xs text-[#66564B]">No payment attempts recorded yet.</p>
        ) : (
          <ul className="divide-y divide-[#F2ECE2] text-xs">
            {txs.map((tx) => (
              <li key={tx.id} className="py-3 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono font-semibold text-[#22160F]">
                    {tx.gateway_payment_id ?? tx.gateway_order_id}
                  </span>{" "}
                  • {tx.gateway.toUpperCase()} ({tx.method.toUpperCase()}) •{" "}
                  {tx.is_advance ? "20% COD Advance" : "Full Payment"}
                  {tx.failure_reason && (
                    <span className="block text-red-700 mt-0.5">Reason: {tx.failure_reason}</span>
                  )}
                </div>
                <div className="font-mono">
                  {formatInr(tx.amount_inr)} —{" "}
                  <span className={tx.status === "captured" ? "text-[#385040]" : "text-red-700"}>
                    {tx.status.toUpperCase()}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <Link
        href="/orders"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#66564B] hover:text-[#9C7138]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to My Orders
      </Link>

      <Suspense fallback={<div className="p-8 bg-white border border-[#E4DBCD] text-sm">Loading receipt...</div>}>
        <OrderDetailLoader params={params} />
      </Suspense>
    </div>
  );
}
