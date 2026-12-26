import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getSessionUser, isStaffRole } from "@/lib/auth/session";
import { AuthPanel } from "@/components/auth/AuthPanel";

export const metadata: Metadata = {
  title: "Account Sign In",
  robots: { index: false, follow: false },
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const user = await getSessionUser();
  if (user) {
    redirect(isStaffRole(user.role) && params.next === "/admin" ? "/admin" : "/orders");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 space-y-6">
      <div className="text-center space-y-2">
        <p className="text-xs uppercase tracking-[0.24em] text-[#9C7138] font-medium">
          Shiv Sagar Furniture Portal
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#22160F]">
          Sign In or Register
        </h1>
        <p className="text-sm text-[#66564B]">
          Access your orders, COD advance receipts, or studio management desk.
        </p>
      </div>
      <AuthPanel nextUrl={params.next || "/orders"} />
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#66564B]">Loading sign-in...</div>}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
