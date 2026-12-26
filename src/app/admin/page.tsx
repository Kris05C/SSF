import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { listAppointments } from "@/lib/appointments";
import { getSessionUser, isStaffRole } from "@/lib/auth/session";
import { getBusinessSettings, listAuditLogs, listBranches } from "@/lib/branches";
import {
  listCategoriesUncached,
  listInquiriesUncached,
  listProductsUncached,
} from "@/lib/catalog";
import { getBusinessProfile } from "@/lib/config/business";
import { listAllOrders } from "@/lib/orders";
import { isLivePaymentEnabled } from "@/lib/payments/pricing";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { AdminConsole } from "@/components/admin/AdminConsole";

export const metadata: Metadata = {
  title: "Studio Desk — Operations Console",
  robots: { index: false, follow: false },
};

async function AdminDataLoader() {
  await connection();
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/admin");
  }

  if (!isStaffRole(user.role)) {
    return (
      <div className="bg-red-50 border border-red-200 p-8 space-y-3 text-red-950">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="h-5 w-5 text-red-700" />
          <span>403 Forbidden — Staff Access Required</span>
        </div>
        <p className="text-sm">
          Customer accounts cannot access the Shiv Sagar Furniture Studio Admin Desk. Please sign in with an Owner or Manager account.
        </p>
        <Link href="/orders" className="inline-block text-xs underline font-medium">
          Go to My Orders
        </Link>
      </div>
    );
  }

  const isOwner = user.role === "owner";

  const [inquiries, products, categories, orders, appointments, branches, settings, auditLogs] =
    await Promise.all([
      listInquiriesUncached(),
      listProductsUncached(),
      listCategoriesUncached(),
      listAllOrders(),
      listAppointments(),
      isOwner ? listBranches() : Promise.resolve([]),
      isOwner ? getBusinessSettings() : Promise.resolve(null),
      isOwner ? listAuditLogs(40) : Promise.resolve([]),
    ]);

  const businessProfile = getBusinessProfile();
  const livePaymentEnabled = isLivePaymentEnabled();
  const supabaseConnected = isSupabaseAdminConfigured();

  return (
    <AdminConsole
      initialInquiries={inquiries}
      initialProducts={products}
      initialOrders={orders}
      initialAppointments={appointments}
      categories={categories}
      userRole={user.role as "owner" | "manager"}
      userName={user.name}
      businessProfile={businessProfile}
      livePaymentEnabled={livePaymentEnabled}
      supabaseConnected={supabaseConnected}
      initialBranches={branches}
      initialSettings={settings}
      initialAuditLogs={auditLogs}
    />
  );
}

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-8">
      <div className="space-y-2 border-b border-[#E4DBCD] pb-6">
        <p className="text-xs uppercase tracking-[0.26em] text-[#9C7138] font-medium">
          Shiv Sagar Internal SaaS Operations
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#22160F]">
          Studio Desk &amp; Client Operations Console
        </h1>
        <p className="text-sm text-[#66564B]">
          Role-protected SaaS console for orders, 20%/80% COD tracking, client appointments, custom inquiries, and Malad/Kandivali showroom branches.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="border border-[#E4DBCD] bg-white p-10 text-sm text-[#66564B]">
            Verifying staff session &amp; loading studio desk...
          </div>
        }
      >
        <AdminDataLoader />
      </Suspense>
    </div>
  );
}
