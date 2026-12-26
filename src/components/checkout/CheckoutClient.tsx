"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import { formatInr } from "@/lib/format";
import { calculateOrderTotals, type PaymentMethod } from "@/lib/payments/pricing";
import { useShortlist } from "@/components/shortlist/ShortlistProvider";
import { AuthPanel } from "@/components/auth/AuthPanel";

interface CheckoutClientProps {
  initialUser: { id: number; name: string; email: string; role: string } | null;
  livePaymentEnabled: boolean;
}

export function CheckoutClient({ initialUser, livePaymentEnabled }: CheckoutClientProps) {
  const router = useRouter();
  const { items, clearItems } = useShortlist();
  const [user, setUser] = useState(initialUser);

  const [customerName, setCustomerName] = useState(initialUser?.name ?? "");
  const [customerEmail, setCustomerEmail] = useState(initialUser?.email ?? "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [notes, setNotes] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod_advance");
  const [gatewayChannel, setGatewayChannel] = useState<"upi" | "card">("upi");
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `ssf-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  const [activeOrderNumber, setActiveOrderNumber] = useState<string | null>(null);
  const [gatewayOrderId, setGatewayOrderId] = useState<string | null>(null);
  const [amountToPayInr, setAmountToPayInr] = useState<number>(0);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pricing = useMemo(
    () =>
      calculateOrderTotals(
        items.map((i) => ({ priceInr: i.priceInr, quantity: i.quantity })),
        paymentMethod,
      ),
    [items, paymentMethod],
  );

  async function refreshUserSession() {
    const res = await fetch("/api/auth/me");
    if (res.ok) {
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        setCustomerName(data.user.name);
        setCustomerEmail(data.user.email);
      }
    }
  }

  async function handleCreateOrderAndIntent(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      let orderNumber = activeOrderNumber;
      if (!orderNumber) {
        const orderRes = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName,
            customerEmail,
            customerPhone,
            shippingAddress,
            city,
            pincode,
            paymentMethod,
            idempotencyKey,
            items: items.map((i) => ({
              productId: i.productId,
              finish: i.finish,
              quantity: i.quantity,
            })),
            notes: notes || null,
          }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) {
          setErrorMsg(orderData.error || "Unable to create order");
          return;
        }
        orderNumber = orderData.order.order_number as string;
        setActiveOrderNumber(orderNumber);
      }

      const selectedMethod =
        paymentMethod === "cod_advance" ? gatewayChannel : paymentMethod;

      const intentRes = await fetch("/api/payments/create-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber,
          method: selectedMethod,
        }),
      });
      const intentData = await intentRes.json();
      if (!intentRes.ok) {
        setErrorMsg(intentData.error || "Unable to start payment session");
        return;
      }

      setGatewayOrderId(intentData.gatewayOrderId);
      setAmountToPayInr(intentData.amountInr);
    } catch {
      setErrorMsg("Network error while initializing checkout.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSandboxOutcome(outcome: "captured" | "failed") {
    if (!activeOrderNumber || !gatewayOrderId) return;
    setLoading(true);
    setErrorMsg(null);

    const selectedMethod = paymentMethod === "cod_advance" ? gatewayChannel : paymentMethod;
    const attemptKey = `pay-${activeOrderNumber}-${gatewayOrderId}-${outcome}`;

    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: activeOrderNumber,
          gateway: "sandbox",
          gatewayOrderId,
          gatewayPaymentId: `pay_sbx_${gatewayOrderId.replace("order_sbx_", "")}_${outcome === "failed" ? Date.now() : "ok"}`,
          idempotencyKey: attemptKey,
          method: selectedMethod,
          outcome,
          failureReason: outcome === "failed" ? "Bank declined test authorization (Sandbox)" : undefined,
        }),
      });

      const data = await res.json();
      if (outcome === "failed") {
        setErrorMsg(
          "Payment attempt failed (Sandbox). Your cart and order are preserved—you may retry payment below.",
        );
        // Generate a fresh gatewayOrderId on retry by resetting gatewayOrderId
        setGatewayOrderId(null);
        return;
      }

      if (!res.ok && res.status !== 409) {
        setErrorMsg(data.error || "Payment verification failed");
        return;
      }

      clearItems();
      router.push(`/orders/${activeOrderNumber}`);
      router.refresh();
    } catch {
      setErrorMsg("Network error during payment verification.");
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0 && !activeOrderNumber) {
    return (
      <div className="bg-white border border-[#E4DBCD] p-12 text-center space-y-4">
        <h2 className="font-serif text-3xl text-[#22160F]">Your Checkout Bag is Empty</h2>
        <p className="text-sm text-[#66564B] max-w-md mx-auto">
          Select solid-wood pieces from our collections to calculate full UPI/Card pricing or the 20% COD advance schedule.
        </p>
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 bg-[#22160F] text-[#FAF7F2] px-6 py-3 text-xs uppercase tracking-[0.18em]"
        >
          Browse Collections <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#F2ECE2] border border-[#E4DBCD] p-6 space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#22160F]">
              Sign In to Protect Your Order
            </h2>
            <p className="text-sm text-[#5A3928] leading-relaxed">
              Every Shiv Sagar Furniture order is bound to a verified customer account so only you (and authorized showroom managers) can view receipts, 20% COD advance balances, and dispatch milestones.
            </p>
          </div>
          <AuthPanel onSuccess={refreshUserSession} />
        </div>
        <div className="lg:col-span-6 bg-white border border-[#E4DBCD] p-6 space-y-4">
          <h3 className="font-serif text-2xl font-semibold text-[#22160F]">Order Summary</h3>
          <ul className="divide-y divide-[#F2ECE2] text-sm">
            {items.map((item) => (
              <li key={`${item.productId}-${item.finish}`} className="py-3 flex justify-between gap-4">
                <div>
                  <p className="font-medium text-[#22160F]">{item.name}</p>
                  <p className="text-xs text-[#66564B]">
                    {item.finish} × {item.quantity}
                  </p>
                </div>
                <span className="font-mono">{formatInr(item.priceInr * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-[#E4DBCD] pt-4 flex justify-between font-serif text-xl font-semibold">
            <span>Total</span>
            <span>{formatInr(pricing.totalInr)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <div className="lg:col-span-7 space-y-6">
        {!livePaymentEnabled && (
          <div className="flex items-start gap-3 rounded border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
            <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>Sandbox Payment Mode Active:</strong> Live UPI/Card charges remain disabled until business Razorpay credentials and live approval are configured. All calculations, 20% COD advance splits, duplicate-payment protection, and failure recovery run identically to production.
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            {errorMsg}
          </div>
        )}

        {gatewayOrderId ? (
          <div className="bg-white border border-[#E4DBCD] p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9C7138]">
                Step 2 • Authorize Payment ({paymentMethod === "cod_advance" ? "20% COD Advance" : "Full Online"})
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#22160F]">
                Order {activeOrderNumber}
              </h2>
              <p className="text-sm text-[#66564B]">
                Gateway Intent: <span className="font-mono text-xs">{gatewayOrderId}</span>
              </p>
            </div>

            <div className="bg-[#F2ECE2] border border-[#E4DBCD] p-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Total Order Value</span>
                <span className="font-mono">{formatInr(pricing.totalInr)}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#22160F]">
                <span>Amount Payable Now</span>
                <span className="font-mono text-lg">{formatInr(amountToPayInr)}</span>
              </div>
              {paymentMethod === "cod_advance" && (
                <div className="flex justify-between text-xs text-[#5A3928] pt-1 border-t border-[#E4DBCD]">
                  <span>Remaining 80% Balance (Payable on Delivery)</span>
                  <span className="font-mono">{formatInr(pricing.balanceDueInr)}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSandboxOutcome("captured")}
                className="bg-[#385040] text-[#FAF7F2] py-3.5 px-5 text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#2B3E31] disabled:opacity-60 transition"
              >
                {loading ? "Processing..." : `Simulate Successful ${gatewayChannel.toUpperCase()} Payment`}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSandboxOutcome("failed")}
                className="border border-red-300 bg-red-50 text-red-900 py-3.5 px-5 text-xs uppercase tracking-[0.18em] font-medium hover:bg-red-100 disabled:opacity-60 transition"
              >
                Simulate Failed Payment (Test Retry)
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleCreateOrderAndIntent}
            className="bg-white border border-[#E4DBCD] p-6 sm:p-8 space-y-6"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#22160F]">
              Delivery &amp; Payment Selection
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
                  Recipient Name *
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full border border-[#E4DBCD] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
                  Phone / WhatsApp *
                </label>
                <input
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full border border-[#E4DBCD] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
                  Email for Receipt &amp; Tracking *
                </label>
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full border border-[#E4DBCD] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
                  Street Address &amp; Floor / Lift Access *
                </label>
                <input
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House/Flat, Building, Street, Landmark"
                  className="w-full border border-[#E4DBCD] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
                  City *
                </label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-[#E4DBCD] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
                  PIN Code (6 digits) *
                </label>
                <input
                  required
                  pattern="\d{6}"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="400001"
                  className="w-full border border-[#E4DBCD] px-3.5 py-2.5 text-sm font-mono"
                />
              </div>
            </div>

            {/* Payment Method Cards */}
            <div className="space-y-3 pt-2 border-t border-[#E4DBCD]">
              <p className="text-xs uppercase tracking-[0.18em] text-[#5A3928] font-semibold">
                Select Payment Option
              </p>

              <div className="grid grid-cols-1 gap-3">
                <label
                  className={`flex items-start gap-3 border p-4 cursor-pointer transition ${
                    paymentMethod === "cod_advance"
                      ? "border-[#22160F] bg-[#FAF7F2]"
                      : "border-[#E4DBCD] bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod_advance"}
                    onChange={() => setPaymentMethod("cod_advance")}
                    className="mt-1 accent-[#9C7138]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-lg font-semibold text-[#22160F] flex items-center gap-2">
                        <Truck className="h-4 w-4 text-[#9C7138]" /> Cash on Delivery with 20% Advance
                      </span>
                      <span className="font-mono text-xs bg-[#22160F] text-[#FAF7F2] px-2 py-0.5">
                        Pay {formatInr(calculateOrderTotals(items, "cod_advance").advanceRequiredInr)} Now
                      </span>
                    </div>
                    <p className="text-xs text-[#66564B] mt-1">
                      Pay 20% online (via UPI or Card) to lock workshop/dispatch; pay remaining 80% ({formatInr(calculateOrderTotals(items, "cod_advance").balanceDueInr)}) upon delivery.
                    </p>
                    {paymentMethod === "cod_advance" && (
                      <div className="mt-3 flex gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => setGatewayChannel("upi")}
                          className={`px-3 py-1.5 border ${
                            gatewayChannel === "upi"
                              ? "border-[#22160F] bg-[#22160F] text-white"
                              : "border-[#E4DBCD] bg-white"
                          }`}
                        >
                          Pay 20% via UPI
                        </button>
                        <button
                          type="button"
                          onClick={() => setGatewayChannel("card")}
                          className={`px-3 py-1.5 border ${
                            gatewayChannel === "card"
                              ? "border-[#22160F] bg-[#22160F] text-white"
                              : "border-[#E4DBCD] bg-white"
                          }`}
                        >
                          Pay 20% via Card
                        </button>
                      </div>
                    )}
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 border p-4 cursor-pointer transition ${
                    paymentMethod === "upi"
                      ? "border-[#22160F] bg-[#FAF7F2]"
                      : "border-[#E4DBCD] bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "upi"}
                    onChange={() => {
                      setPaymentMethod("upi");
                      setGatewayChannel("upi");
                    }}
                    className="mt-1 accent-[#9C7138]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-lg font-semibold text-[#22160F] flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-[#9C7138]" /> Full UPI Payment (100%)
                      </span>
                      <span className="font-mono text-xs text-[#22160F]">
                        {formatInr(pricing.totalInr)}
                      </span>
                    </div>
                    <p className="text-xs text-[#66564B] mt-1">
                      GPay, PhonePe, Paytm, BHIM — zero remaining balance on delivery.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 border p-4 cursor-pointer transition ${
                    paymentMethod === "card"
                      ? "border-[#22160F] bg-[#FAF7F2]"
                      : "border-[#E4DBCD] bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "card"}
                    onChange={() => {
                      setPaymentMethod("card");
                      setGatewayChannel("card");
                    }}
                    className="mt-1 accent-[#9C7138]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-lg font-semibold text-[#22160F] flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-[#9C7138]" /> Full Credit / Debit Card (100%)
                      </span>
                      <span className="font-mono text-xs text-[#22160F]">
                        {formatInr(pricing.totalInr)}
                      </span>
                    </div>
                    <p className="text-xs text-[#66564B] mt-1">
                      Visa, Mastercard, RuPay — zero remaining balance on delivery.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <textarea
              rows={2}
              placeholder="Optional delivery instructions (service lift hours, custom finish notes)..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-[#E4DBCD] px-3.5 py-2.5 text-sm"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#22160F] text-[#FAF7F2] py-4 text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#5A3928] disabled:opacity-60 transition"
            >
              {loading
                ? "Creating Protected Order..."
                : `Proceed to Pay ${formatInr(pricing.payNowInr)}`}
            </button>
          </form>
        )}
      </div>

      {/* Right Summary Column */}
      <aside className="lg:col-span-5 bg-white border border-[#E4DBCD] p-6 space-y-5 sticky top-28">
        <h3 className="font-serif text-2xl font-semibold text-[#22160F]">Order Breakdown</h3>
        <ul className="divide-y divide-[#F2ECE2] text-sm">
          {items.map((item) => (
            <li key={`${item.productId}-${item.finish}`} className="py-3 flex justify-between gap-3">
              <div>
                <p className="font-medium text-[#22160F]">{item.name}</p>
                <p className="text-xs text-[#66564B]">
                  {item.sku} • {item.finish} × {item.quantity}
                </p>
              </div>
              <span className="font-mono">{formatInr(item.priceInr * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="border-t border-[#E4DBCD] pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-[#66564B]">
            <span>Total Order Value</span>
            <span className="font-mono text-[#22160F]">{formatInr(pricing.totalInr)}</span>
          </div>
          <div className="flex justify-between font-semibold text-[#22160F]">
            <span>{paymentMethod === "cod_advance" ? "20% Advance Due Now" : "Full Payment Due Now"}</span>
            <span className="font-mono text-base text-[#9C7138]">{formatInr(pricing.payNowInr)}</span>
          </div>
          <div className="flex justify-between text-xs text-[#5A3928]">
            <span>80% Balance Payable on Delivery</span>
            <span className="font-mono">{formatInr(pricing.balanceDueInr)}</span>
          </div>
        </div>

        <div className="flex items-start gap-2.5 bg-[#FAF7F2] border border-[#E4DBCD] p-3.5 text-xs text-[#66564B]">
          <ShieldCheck className="h-4 w-4 text-[#385040] shrink-0 mt-0.5" />
          <span>
            Idempotent order &amp; payment protection active—refreshing or double-clicking cannot create duplicate charges.
          </span>
        </div>
      </aside>
    </div>
  );
}
