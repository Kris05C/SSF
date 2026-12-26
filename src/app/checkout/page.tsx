import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { isLivePaymentEnabled } from "@/lib/payments/pricing";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "Secure Checkout",
  robots: { index: false, follow: false },
};

async function CheckoutLoader() {
  await connection();
  const user = await getSessionUser();
  const liveEnabled = isLivePaymentEnabled();

  return (
    <CheckoutClient
      initialUser={
        user
          ? { id: user.id, name: user.name, email: user.email, role: user.role }
          : null
      }
      livePaymentEnabled={liveEnabled}
    />
  );
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E4DBCD] pb-6 space-y-2">
        <p className="text-xs uppercase tracking-[0.24em] text-[#9C7138] font-medium">
          Shiv Sagar Furniture Checkout
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[#22160F]">
          UPI, Card &amp; 20% COD Advance
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="border border-[#E4DBCD] bg-white p-10 text-sm text-[#66564B]">
            Preparing checkout...
          </div>
        }
      >
        <CheckoutLoader />
      </Suspense>
    </div>
  );
}
