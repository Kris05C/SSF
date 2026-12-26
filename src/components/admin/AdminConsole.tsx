"use client";

import { useState } from "react";
import {
  Calendar,
  Check,
  Database,
  LockKeyhole,
  MessageCircle,
  PackagePlus,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import type { BusinessProfile } from "@/lib/config/business";
import { formatInr } from "@/lib/format";
import { BranchManagementPanel } from "@/components/admin/BranchManagementPanel";
import type {
  AppointmentRecord,
  AppointmentStatus,
  AuditLogRecord,
  BranchRecord,
  BusinessSettingsRecord,
  Category,
  Inquiry,
  InquiryStatus,
  OrderRecord,
  OrderStatus,
  Product,
} from "@/lib/types";

interface AdminConsoleProps {
  initialInquiries: Inquiry[];
  initialProducts: Product[];
  initialOrders: OrderRecord[];
  initialAppointments?: AppointmentRecord[];
  categories: Category[];
  userRole: "owner" | "manager";
  userName: string;
  businessProfile: BusinessProfile;
  livePaymentEnabled: boolean;
  supabaseConnected?: boolean;
  initialBranches?: BranchRecord[];
  initialSettings?: BusinessSettingsRecord | null;
  initialAuditLogs?: AuditLogRecord[];
}

const STATUS_BADGE: Record<InquiryStatus, string> = {
  new: "bg-amber-100 text-amber-900 border-amber-300",
  reviewed: "bg-sky-100 text-sky-900 border-sky-300",
  quoted: "bg-emerald-100 text-emerald-900 border-emerald-300",
  archived: "bg-stone-200 text-stone-700 border-stone-300",
};

export function AdminConsole({
  initialInquiries,
  initialProducts,
  initialOrders,
  initialAppointments = [],
  categories,
  userRole,
  userName,
  businessProfile,
  livePaymentEnabled,
  supabaseConnected = false,
  initialBranches = [],
  initialSettings = null,
  initialAuditLogs = [],
}: AdminConsoleProps) {
  const [tab, setTab] = useState<
    "orders" | "appointments" | "inquiries" | "catalog" | "branches"
  >("orders");
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [appointments, setAppointments] =
    useState<AppointmentRecord[]>(initialAppointments);
  const [statusFilter, setStatusFilter] = useState<"all" | InquiryStatus>("all");
  const [savingId, setSavingId] = useState<number | string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<Record<number, string>>({});
  const [priceSavedId, setPriceSavedId] = useState<number | null>(null);

  // New Product Form (Owner only)
  const [showAddForm, setShowAddForm] = useState(false);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id ?? 1);
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [timberSpecies, setTimberSpecies] = useState("Central Provinces (CP) Teak");
  const [dimensionsCm, setDimensionsCm] = useState("180 × 90 × 76 cm");
  const [priceInr, setPriceInr] = useState("65000");
  const [leadTimeWeeks, setLeadTimeWeeks] = useState("4");
  const [imageUrl, setImageUrl] = useState("/images/hero-living.jpg");
  const [formMsg, setFormMsg] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const isOwner = userRole === "owner";

  async function refreshAll() {
    setActionError(null);
    const [inqRes, prodRes, ordRes, aptRes] = await Promise.all([
      fetch("/api/inquiries"),
      fetch("/api/products"),
      fetch("/api/orders"),
      fetch("/api/appointments"),
    ]);
    if (inqRes.ok) {
      const d = await inqRes.json();
      setInquiries(d.inquiries);
    }
    if (prodRes.ok) {
      const d = await prodRes.json();
      setProducts(d.products);
    }
    if (ordRes.ok) {
      const d = await ordRes.json();
      setOrders(d.orders);
    }
    if (aptRes.ok) {
      const d = await aptRes.json();
      setAppointments(d.appointments);
    }
  }

  async function handleAppointmentStatus(id: number, status: AppointmentStatus) {
    setSavingId(`apt-${id}`);
    setActionError(null);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setAppointments((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status } : a)),
        );
      } else {
        const d = await res.json();
        setActionError(d.error || "Unable to update appointment");
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleStatusChange(id: number, status: InquiryStatus) {
    setSavingId(id);
    setActionError(null);
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)),
        );
      } else {
        const d = await res.json();
        setActionError(d.error || "Unable to update inquiry");
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleOrderUpdate(
    orderNumber: string,
    payload: { orderStatus?: OrderStatus; markCodBalanceCollected?: boolean },
  ) {
    setSavingId(orderNumber);
    setActionError(null);
    try {
      const res = await fetch(`/api/orders/${orderNumber}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Unable to update order");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.order_number === orderNumber ? data.order : o)),
      );
    } finally {
      setSavingId(null);
    }
  }

  async function handleToggleProduct(
    id: number,
    patch: { inStock?: boolean; isFeatured?: boolean; priceInr?: number },
  ) {
    setSavingId(id);
    setActionError(null);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === id
              ? {
                  ...p,
                  in_stock: patch.inStock ?? p.in_stock,
                  is_featured: patch.isFeatured ?? p.is_featured,
                  price_inr: patch.priceInr ?? p.price_inr,
                }
              : p,
          ),
        );
        if (patch.priceInr !== undefined) {
          setPriceSavedId(id);
          setTimeout(() => setPriceSavedId(null), 2000);
        }
      } else {
        const d = await res.json();
        setActionError(d.error || "Action restricted");
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setFormMsg(null);
    setActionError(null);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku,
          name,
          categoryId,
          subtitle,
          description,
          timberSpecies,
          finishOptions: ["Natural Satin Oil", "Warm Honey Teak"],
          dimensionsCm,
          priceInr: Number(priceInr),
          leadTimeWeeks: Number(leadTimeWeeks),
          inStock: true,
          isFeatured: false,
          isCustomizable: true,
          imageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormMsg(data.error || "Failed to add product.");
        return;
      }
      setFormMsg(`Added SKU ${sku.toUpperCase()} cleanly.`);
      setSku("");
      setName("");
      setSubtitle("");
      setDescription("");
      setShowAddForm(false);
      await refreshAll();
    } finally {
      setCreating(false);
    }
  }

  const visibleInquiries =
    statusFilter === "all"
      ? inquiries
      : inquiries.filter((i) => i.status === statusFilter);

  const newCount = inquiries.filter((i) => i.status === "new").length;
  const pendingAptCount = appointments.filter((a) => a.status === "pending").length;
  const codAdvancePendingInr = orders.reduce((sum, o) => sum + o.balance_due_inr, 0);
  const revenueCapturedInr = orders.reduce((sum, o) => sum + o.advance_paid_inr, 0);

  return (
    <div className="space-y-8">
      {/* Staff Session & Environment Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex items-start gap-3 rounded border border-[#385040]/40 bg-[#385040]/10 p-4 text-xs text-[#22160F]">
          <ShieldCheck className="h-4 w-4 text-[#385040] shrink-0 mt-0.5" />
          <div>
            <strong>Authenticated as {userName}</strong> (Role:{" "}
            <span className="font-mono uppercase text-[#9C7138]">{userRole}</span>).{" "}
            {isOwner
              ? "Full Owner permissions: catalog creation, pricing, featured flags, order cancellation, and COD balance collection."
              : "Manager permissions: inquiry review, order dispatch tracking, stock toggles, and 80% COD balance collection. SKU creation, pricing, and cancellations are Owner-only."}
          </div>
        </div>

        <div className="flex items-start gap-3 rounded border border-[#9C7138]/40 bg-[#F2ECE2] p-4 text-xs text-[#5A3928]">
          <LockKeyhole className="h-4 w-4 text-[#9C7138] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <div>
              <strong>Gateway &amp; Backend Readiness:</strong>{" "}
              Backend:{" "}
              <span className="font-mono font-semibold inline-flex items-center gap-1">
                <Database className="h-3 w-3 text-[#385040]" />
                {supabaseConnected
                  ? "SUPABASE POSTGRES (CONNECTED)"
                  : "LOCAL SQLITE FALLBACK (Set NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env.local to switch live)"}
              </span>
              . Payment:{" "}
              <span className="font-mono font-semibold">
                {livePaymentEnabled ? "LIVE RAZORPAY" : "SANDBOX"}
              </span>
              . Showrooms:{" "}
              {businessProfile.branches.every((b) => b.addressVerified)
                ? "Malad West & Kandivali West Verified"
                : "Verification pending"}.
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-[#E4DBCD]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#22160F]">
                <MessageCircle className="h-3.5 w-3.5 text-[#385040]" /> WhatsApp Contacts:
              </span>
              {businessProfile.contacts.map((c) => (
                <a
                  key={c.id}
                  href={`https://wa.me/${c.e164Digits}?text=${encodeURIComponent("Namaste Shiv Sagar Furniture, testing configured WhatsApp channel.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono underline text-[#385040] hover:text-[#9C7138]"
                >
                  {c.id === "primary" ? "Primary" : "Support"}: {c.displayNumber}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {actionError && (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {actionError}
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E4DBCD] p-5">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#66564B]">Total Orders</p>
          <p className="font-serif text-3xl font-semibold text-[#22160F] mt-1">{orders.length}</p>
        </div>
        <div className="bg-white border border-[#E4DBCD] p-5">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#66564B]">Captured Online</p>
          <p className="font-serif text-3xl font-semibold text-[#385040] mt-1">
            {formatInr(revenueCapturedInr)}
          </p>
        </div>
        <div className="bg-white border border-[#E4DBCD] p-5">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#66564B]">
            COD Balance Due
          </p>
          <p className="font-serif text-3xl font-semibold text-[#9C7138] mt-1">
            {formatInr(codAdvancePendingInr)}
          </p>
        </div>
        <div className="bg-white border border-[#E4DBCD] p-5">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#66564B]">Pending Visits</p>
          <p className="font-serif text-3xl font-semibold text-[#22160F] mt-1">
            {pendingAptCount}
          </p>
        </div>
        <div className="bg-white border border-[#E4DBCD] p-5 col-span-2 md:col-span-1">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#66564B]">New Inquiries</p>
          <p className="font-serif text-3xl font-semibold text-[#385040] mt-1">{newCount}</p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DBCD] pb-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`px-4 py-2.5 text-xs uppercase tracking-[0.14em] border transition ${
              tab === "orders"
                ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                : "border-[#E4DBCD] bg-white text-[#22160F] hover:border-[#9C7138]"
            }`}
          >
            Orders &amp; COD ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("appointments")}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs uppercase tracking-[0.14em] border transition ${
              tab === "appointments"
                ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                : "border-[#E4DBCD] bg-white text-[#22160F] hover:border-[#9C7138]"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" /> Visits ({appointments.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("inquiries")}
            className={`px-4 py-2.5 text-xs uppercase tracking-[0.14em] border transition ${
              tab === "inquiries"
                ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                : "border-[#E4DBCD] bg-white text-[#22160F] hover:border-[#9C7138]"
            }`}
          >
            Inquiries ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("catalog")}
            className={`px-4 py-2.5 text-xs uppercase tracking-[0.14em] border transition ${
              tab === "catalog"
                ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                : "border-[#E4DBCD] bg-white text-[#22160F] hover:border-[#9C7138]"
            }`}
          >
            Catalog ({products.length})
          </button>
          {isOwner && (
            <button
              type="button"
              onClick={() => setTab("branches")}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.14em] border transition ${
                tab === "branches"
                  ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                  : "border-[#E4DBCD] bg-white text-[#22160F] hover:border-[#9C7138]"
              }`}
            >
              Branches &amp; Policies (Owner)
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={refreshAll}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#66564B] hover:text-[#22160F]"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
        </button>
      </div>

      {tab === "branches" && isOwner && initialSettings ? (
        <BranchManagementPanel
          initialBranches={initialBranches}
          initialSettings={initialSettings}
          initialAuditLogs={initialAuditLogs}
        />
      ) : tab === "appointments" ? (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="bg-white border border-[#E4DBCD] p-10 text-center text-sm text-[#66564B]">
              No showroom visits or home measurements scheduled yet.
            </div>
          ) : (
            appointments.map((apt) => (
              <div key={apt.id} className="bg-white border border-[#E4DBCD] p-5 sm:p-6 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#9C7138]">
                        {apt.reference_code}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 bg-[#F2ECE2] text-[#22160F]">
                        {apt.service_type.replace(/_/g, " ")}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 border border-[#E4DBCD]">
                        {apt.branch_slug === "primary" ? "Malad West" : "Kandivali West"}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#22160F]">
                      {apt.customer_name} {apt.locality ? `— ${apt.locality}` : ""}
                    </h3>
                    <p className="text-xs text-[#66564B]">
                      {apt.customer_phone}
                      {apt.customer_email ? ` • ${apt.customer_email}` : ""} •{" "}
                      <strong className="text-[#22160F]">
                        {apt.preferred_date} ({apt.preferred_slot})
                      </strong>
                    </p>
                  </div>

                  <select
                    value={apt.status}
                    disabled={savingId === `apt-${apt.id}`}
                    onChange={(e) =>
                      handleAppointmentStatus(apt.id, e.target.value as AppointmentStatus)
                    }
                    className="border border-[#E4DBCD] bg-[#FAF7F2] px-3 py-1.5 text-xs"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                {apt.notes && (
                  <p className="text-xs text-[#4A3D34] bg-[#FAF7F2] border border-[#F2ECE2] p-3">
                    {apt.notes}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      ) : tab === "orders" ? (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white border border-[#E4DBCD] p-10 text-center text-sm text-[#66564B]">
              No customer checkout orders recorded yet.
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="bg-white border border-[#E4DBCD] p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#9C7138]">
                        {order.order_number}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 bg-[#F2ECE2] text-[#22160F]">
                        {order.payment_method === "cod_advance"
                          ? "20% COD Advance"
                          : order.payment_method.toUpperCase()}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 border border-[#E4DBCD]">
                        Payment: {order.payment_status}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#22160F]">
                      {order.customer_name} — {order.city} ({order.pincode})
                    </h3>
                    <p className="text-xs text-[#66564B]">
                      {order.customer_phone} • {order.customer_email}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={order.order_status}
                      disabled={savingId === order.order_number}
                      onChange={(e) =>
                        handleOrderUpdate(order.order_number, {
                          orderStatus: e.target.value as OrderStatus,
                        })
                      }
                      className="border border-[#E4DBCD] bg-[#FAF7F2] px-3 py-1.5 text-xs"
                    >
                      <option value="awaiting_payment">Awaiting Payment</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="in_workshop">In Workshop</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="delivered">Delivered</option>
                      {isOwner && <option value="cancelled">Cancelled (Owner)</option>}
                    </select>

                    {order.balance_due_inr > 0 && order.payment_status === "advance_paid" && (
                      <button
                        type="button"
                        disabled={savingId === order.order_number}
                        onClick={() =>
                          handleOrderUpdate(order.order_number, {
                            markCodBalanceCollected: true,
                          })
                        }
                        className="bg-[#385040] text-white px-3 py-1.5 text-[11px] uppercase tracking-wider hover:bg-[#2B3E31]"
                      >
                        Mark 80% COD Collected ({formatInr(order.balance_due_inr)})
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#FAF7F2] border border-[#F2ECE2] p-3 text-xs">
                  <div>
                    <span className="text-[#66564B] block">Total</span>
                    <span className="font-mono font-semibold">{formatInr(order.total_inr)}</span>
                  </div>
                  <div>
                    <span className="text-[#66564B] block">Paid Online</span>
                    <span className="font-mono text-[#385040] font-semibold">
                      {formatInr(order.advance_paid_inr)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#66564B] block">Remaining Balance</span>
                    <span className="font-mono text-[#5A3928] font-semibold">
                      {formatInr(order.balance_due_inr)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : tab === "inquiries" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["all", "new", "reviewed", "quoted", "archived"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border ${
                  statusFilter === st
                    ? "border-[#9C7138] bg-[#9C7138] text-white"
                    : "border-[#E4DBCD] bg-white text-[#66564B]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {visibleInquiries.map((inq) => (
              <div key={inq.id} className="bg-white border border-[#E4DBCD] p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#9C7138]">
                        {inq.reference_code}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 bg-[#F2ECE2] text-[#5A3928]">
                        {inq.inquiry_type}
                      </span>
                      <span
                        className={`text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 border ${STATUS_BADGE[inq.status]}`}
                      >
                        {inq.status}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#22160F]">
                      {inq.customer_name} — {inq.city}
                    </h3>
                    <p className="text-xs text-[#66564B]">
                      {inq.customer_phone} • {inq.customer_email}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-[11px] uppercase tracking-wider text-[#66564B]">
                      Status:
                    </label>
                    <select
                      value={inq.status}
                      disabled={savingId === inq.id}
                      onChange={(e) =>
                        handleStatusChange(inq.id, e.target.value as InquiryStatus)
                      }
                      className="border border-[#E4DBCD] bg-[#FAF7F2] px-3 py-1.5 text-xs focus:border-[#9C7138] focus:outline-none"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="quoted">Quoted</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>

                <p className="text-sm text-[#4A3D34] whitespace-pre-line leading-relaxed">
                  {inq.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#66564B]">
              {isOwner
                ? "Owner access: manage stock, featured visibility, and add new catalog SKUs."
                : "Manager access: toggle Ready / Made-to-Order stock status (SKU creation requires Owner)."}
            </p>
            {isOwner && (
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-2 bg-[#22160F] text-[#FAF7F2] px-4 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-[#5A3928] transition"
              >
                <PackagePlus className="h-4 w-4" />
                {showAddForm ? "Close Form" : "Add Furniture SKU"}
              </button>
            )}
          </div>

          {formMsg && (
            <div className="flex items-center gap-2 rounded border border-[#385040]/40 bg-[#385040]/10 px-4 py-3 text-xs text-[#385040]">
              <Check className="h-4 w-4" /> {formMsg}
            </div>
          )}

          {showAddForm && isOwner && (
            <form
              onSubmit={handleCreateProduct}
              className="bg-white border border-[#E4DBCD] p-6 space-y-4"
            >
              <h3 className="font-serif text-2xl font-semibold text-[#22160F]">
                Add New Catalog Piece
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  required
                  placeholder="SKU (e.g. SSF-DIN-009)"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="border border-[#E4DBCD] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Product Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border border-[#E4DBCD] px-3 py-2 text-sm"
                />
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="border border-[#E4DBCD] px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                required
                placeholder="One-line Subtitle"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Detailed Craftsmanship Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-[#E4DBCD] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <input
                  required
                  placeholder="Timber Species"
                  value={timberSpecies}
                  onChange={(e) => setTimberSpecies(e.target.value)}
                  className="border border-[#E4DBCD] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Dimensions (cm)"
                  value={dimensionsCm}
                  onChange={(e) => setDimensionsCm(e.target.value)}
                  className="border border-[#E4DBCD] px-3 py-2 text-sm"
                />
                <input
                  required
                  type="number"
                  min={1000}
                  placeholder="Price INR"
                  value={priceInr}
                  onChange={(e) => setPriceInr(e.target.value)}
                  className="border border-[#E4DBCD] px-3 py-2 text-sm"
                />
                <select
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="border border-[#E4DBCD] px-3 py-2 text-sm"
                >
                  <option value="/images/hero-living.jpg">Living Showcase Image</option>
                  <option value="/images/collection-dining.jpg">Dining Showcase Image</option>
                  <option value="/images/collection-bedroom.jpg">Bedroom Showcase Image</option>
                  <option value="/images/collection-study.jpg">Study Showcase Image</option>
                  <option value="/images/craftsmanship-studio.jpg">Workshop Studio Image</option>
                </select>
              </div>
              <div className="flex items-center gap-4">
                <label className="text-xs text-[#66564B]">
                  Lead Time (weeks):{" "}
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={leadTimeWeeks}
                    onChange={(e) => setLeadTimeWeeks(e.target.value)}
                    className="w-16 border border-[#E4DBCD] px-2 py-1 text-sm ml-1"
                  />
                </label>
                <button
                  type="submit"
                  disabled={creating}
                  className="bg-[#9C7138] text-white px-6 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-[#B28345] disabled:opacity-60"
                >
                  {creating ? "Saving..." : "Save SKU"}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto bg-white border border-[#E4DBCD]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2ECE2] text-[#5A3928] uppercase tracking-[0.14em]">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Piece</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price (INR)</th>
                  <th className="px-4 py-3">Ready Stock</th>
                  <th className="px-4 py-3">Featured</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE2]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="px-4 py-3 font-mono text-[#9C7138]">{p.sku}</td>
                    <td className="px-4 py-3 font-medium text-[#22160F]">{p.name}</td>
                    <td className="px-4 py-3 text-[#66564B]">{p.category_name}</td>
                    <td className="px-4 py-3 font-mono">
                      {isOwner ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={500}
                            step={500}
                            aria-label={`Price in INR for ${p.name}`}
                            value={priceDrafts[p.id] ?? String(p.price_inr)}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                            }
                            className="w-24 border border-[#E4DBCD] bg-[#FAF7F2] px-2 py-1 text-xs font-mono"
                          />
                          <button
                            type="button"
                            disabled={
                              savingId === p.id ||
                              !priceDrafts[p.id] ||
                              Number(priceDrafts[p.id]) === p.price_inr ||
                              Number(priceDrafts[p.id]) <= 0
                            }
                            onClick={() =>
                              handleToggleProduct(p.id, {
                                priceInr: Math.round(Number(priceDrafts[p.id])),
                              })
                            }
                            className="px-2.5 py-1 border border-[#22160F] bg-[#22160F] text-white text-[10px] uppercase tracking-wider disabled:opacity-40"
                          >
                            {priceSavedId === p.id ? "Saved" : "Save"}
                          </button>
                        </div>
                      ) : (
                        formatInr(p.price_inr)
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={savingId === p.id}
                        onClick={() =>
                          handleToggleProduct(p.id, { inStock: !p.in_stock })
                        }
                        className={`px-2.5 py-1 border text-[10px] uppercase tracking-wider ${
                          p.in_stock
                            ? "border-[#385040] bg-[#385040]/10 text-[#385040]"
                            : "border-amber-300 bg-amber-50 text-amber-900"
                        }`}
                      >
                        {p.in_stock ? "Ready" : "Made to Order"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={savingId === p.id || !isOwner}
                        title={isOwner ? "Toggle featured" : "Owner only"}
                        onClick={() =>
                          handleToggleProduct(p.id, { isFeatured: !p.is_featured })
                        }
                        className={`px-2.5 py-1 border text-[10px] uppercase tracking-wider disabled:opacity-50 ${
                          p.is_featured
                            ? "border-[#9C7138] bg-[#9C7138] text-white"
                            : "border-[#E4DBCD] bg-white text-[#66564B]"
                        }`}
                      >
                        {p.is_featured ? "Featured" : "Standard"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
