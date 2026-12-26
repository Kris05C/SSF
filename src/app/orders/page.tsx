import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getSessionUser, isStaffRole } from "@/lib/auth/session";
import { listAllOrders, listOrdersForUser } from "@/lib/orders";
import { formatInr } from "@/lib/format";

export const metadata: Metadata = {
  title: "My Orders",
  robots: { index: false, follow: false },
};

async function OrdersLoader() {
  await connection();
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/orders");
  }

  const orders = isStaffRole(user.role)
    ? await listAllOrders()
    : await listOrdersForUser(user.id, user.email);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#F2ECE2] border border-[#E4DBCD] p-5 text-xs">
        <div>
          Signed in as <strong className="text-[#22160F]">{user.name}</strong> ({user.email}) • Role:{" "}
          <span className="uppercase font-mono text-[#9C7138]">{user.role}</span>
        </div>
        {isStaffRole(user.role) && (
          <Link href="/admin" className="text-[#9C7138] font-semibold hover:underline">
            Open Studio Admin Console →
          </Link>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-[#E4DBCD] p-12 text-center space-y-4">
          <p className="font-serif text-2xl text-[#22160F]">No orders placed yet</p>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 bg-[#22160F] text-[#FAF7F2] px-6 py-3 text-xs uppercase tracking-[0.18em]"
          >
            Browse Collections <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-[#E4DBCD] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-semibold text-[#9C7138]">
                    {order.order_number}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 bg-[#F2ECE2] text-[#22160F]">
                    {order.payment_method === "cod_advance" ? "20% COD Advance" : order.payment_method.toUpperCase()}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 border border-[#E4DBCD]">
                    Payment: {order.payment_status}
                  </span>
                </div>
                <p className="text-sm text-[#22160F] font-medium">
                  {order.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
                </p>
                <p className="text-xs text-[#66564B]">
                  Total: {formatInr(order.total_inr)} • Paid: {formatInr(order.advance_paid_inr)} • Balance Due: {formatInr(order.balance_due_inr)}
                </p>
              </div>
              <Link
                href={`/orders/${order.order_number}`}
                className="inline-flex items-center gap-2 border border-[#22160F] px-4 py-2 text-xs uppercase tracking-[0.14em] hover:bg-[#22160F] hover:text-[#FAF7F2] transition shrink-0"
              >
                View Receipt <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="border-b border-[#E4DBCD] pb-6 space-y-2">
        <p className="text-xs uppercase tracking-[0.24em] text-[#9C7138] font-medium">
          Customer Portal
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[#22160F]">
          Orders &amp; COD Balance Receipts
        </h1>
      </div>

      <Suspense fallback={<div className="p-8 bg-white border border-[#E4DBCD] text-sm">Loading orders...</div>}>
        <OrdersLoader />
      </Suspense>
    </div>
  );
}
