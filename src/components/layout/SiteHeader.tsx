"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ClipboardList, LogOut, Menu, User, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useShortlist } from "@/components/shortlist/ShortlistProvider";

const NAV_LINKS = [
  { href: "/collections", label: "Collections" },
  { href: "/custom-orders", label: "Bespoke Orders" },
  { href: "/craftsmanship", label: "Craftsmanship" },
  { href: "/contact", label: "Contact" },
  { href: "/orders", label: "My Orders" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, openDrawer } = useShortlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setUser(data.user ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  const isStaff = user?.role === "owner" || user?.role === "manager";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2D6C5] bg-[#FBF8F3]/95 backdrop-blur-md">
      <div className="bg-[#2A1A11] text-[#FBF8F3] text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.14em] uppercase py-2 px-3 sm:px-4 text-center leading-snug">
        15+ Years in Business • Malad West &amp; Kandivali West, Mumbai • Online Desk: Chandrabhan Ramsamujh Chaurasiya
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 xl:gap-4 px-4 sm:px-6 lg:px-8 h-20">
        <BrandLogo />

        <nav className="hidden lg:flex items-center gap-3.5 xl:gap-4 2xl:gap-7" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-2 whitespace-nowrap text-[11px] 2xl:text-xs uppercase tracking-[0.1em] xl:tracking-[0.12em] 2xl:tracking-[0.16em] transition-colors ${
                  active
                    ? "text-[#A86A28] font-semibold"
                    : "text-[#2A1A11] hover:text-[#A86A28]"
                }`}
              >
                {link.label}
                {active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#A86A28]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
          {isStaff && (
            <Link
              href="/admin"
              aria-current={pathname.startsWith("/admin") ? "page" : undefined}
              className={`relative py-2 whitespace-nowrap text-[11px] 2xl:text-xs uppercase tracking-[0.1em] xl:tracking-[0.12em] 2xl:tracking-[0.16em] transition-colors ${
                pathname.startsWith("/admin")
                  ? "text-[#A86A28] font-semibold"
                  : "text-[#5A3928] hover:text-[#A86A28]"
              }`}
            >
              Studio Desk
              {pathname.startsWith("/admin") && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#9C7138]"
                  aria-hidden="true"
                />
              )}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              title={`Signed in as ${user.name} (${user.role})`}
              className="hidden sm:inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border border-[#E2D6C5] bg-white px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-[#66564B] hover:border-[#A86A28] hover:text-[#2A1A11] transition"
            >
              <LogOut className="h-3.5 w-3.5 text-[#A86A28]" />
              <span>Sign Out</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border border-[#E2D6C5] bg-white px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-[#2A1A11] hover:border-[#A86A28] transition"
            >
              <User className="h-3.5 w-3.5 text-[#A86A28]" />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2A1A11]/20 bg-white px-3.5 py-1.5 text-xs uppercase tracking-[0.12em] text-[#2A1A11] hover:border-[#A86A28] hover:text-[#A86A28] transition"
          >
            <ClipboardList className="h-4 w-4 text-[#A86A28]" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2A1A11] px-1.5 text-[10px] font-mono text-[#FBF8F3]">
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden rounded p-2 text-[#22160F] hover:bg-[#F2ECE2]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E4DBCD] bg-[#FAF7F2] px-5 py-4 space-y-2 max-h-[calc(100dvh-7rem)] overflow-y-auto">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 text-xs uppercase tracking-[0.18em] text-[#22160F] hover:text-[#9C7138]"
            >
              {link.label}
            </Link>
          ))}
          {isStaff && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-xs uppercase tracking-[0.18em] text-[#9C7138] font-semibold"
            >
              Studio Desk
            </Link>
          )}
          {user ? (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handleLogout();
              }}
              className="block py-2 text-xs uppercase tracking-[0.18em] text-[#66564B]"
            >
              Sign Out ({user.name})
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-xs uppercase tracking-[0.18em] text-[#9C7138]"
            >
              Sign In / Register
            </Link>
          )}
          <div className="pt-3 border-t border-[#E4DBCD] flex flex-col gap-2 text-xs">
            <a
              href="https://wa.me/919819957018?text=Namaste%20Shiv%20Sagar%20Furniture%20%7C%20%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87%20%E0%A4%B6%E0%A4%BF%E0%A4%B5%20%E0%A4%B8%E0%A4%BE%E0%A4%97%E0%A4%B0%20%E0%A4%AB%E0%A4%B0%E0%A5%8D%E0%A4%A8%E0%A5%80%E0%A4%9A%E0%A4%B0%0A%0AI%20would%20like%20to%20enquire%20about%20your%20furniture.%0A%E0%A4%AE%E0%A5%81%E0%A4%9D%E0%A5%87%20%E0%A4%86%E0%A4%AA%E0%A4%95%E0%A5%87%20%E0%A4%AB%E0%A4%B0%E0%A5%8D%E0%A4%A8%E0%A5%80%E0%A4%9A%E0%A4%B0%20%E0%A4%95%E0%A5%87%20%E0%A4%AC%E0%A4%BE%E0%A4%B0%E0%A5%87%20%E0%A4%AE%E0%A5%87%E0%A4%82%20%E0%A4%9C%E0%A4%BE%E0%A4%A8%E0%A4%95%E0%A4%BE%E0%A4%B0%E0%A5%80%20%E0%A4%9A%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%8F%E0%A5%A4"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#385040] font-medium"
            >
              WhatsApp Enquiry: +91 9819957018 (EN / हिंदी)
            </a>
            <a
              href="https://wa.me/917559315089?text=Namaste%20Shiv%20Sagar%20Furniture%20%7C%20%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87%20%E0%A4%B6%E0%A4%BF%E0%A4%B5%20%E0%A4%B8%E0%A4%BE%E0%A4%97%E0%A4%B0%20%E0%A4%AB%E0%A4%B0%E0%A5%8D%E0%A4%A8%E0%A5%80%E0%A4%9A%E0%A4%B0%0A%0AI%20need%20customer%20support.%20%2F%20%E0%A4%AE%E0%A5%81%E0%A4%9D%E0%A5%87%20%E0%A4%95%E0%A4%B8%E0%A5%8D%E0%A4%9F%E0%A4%AE%E0%A4%B0%20%E0%A4%B8%E0%A4%AA%E0%A5%8B%E0%A4%B0%E0%A5%8D%E0%A4%9F%20%E0%A4%9A%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%8F%E0%A5%A4"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#66564B]"
            >
              WhatsApp Support: +91 7559315089 (EN / हिंदी)
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
