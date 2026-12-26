"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { buildBilingualGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      if (!res.ok) {
        setStatus("error");
        return;
      }
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  const primaryFooterWa = buildWhatsAppUrl(
    "919819957018",
    buildBilingualGeneralEnquiryMessage(),
  )!;
  const secondaryFooterWa = buildWhatsAppUrl(
    "917559315089",
    buildBilingualGeneralEnquiryMessage({ topic: "Customer Support / ग्राहक सहायता" }),
  )!;

  return (
    <footer className="bg-[#2A1A11] text-[#FBF8F3] border-t border-[#472F20]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-5">
          <BrandLogo variant="light" />
          <p className="text-sm leading-relaxed text-[#E5D9CA] max-w-sm">
            Serving Mumbai families &amp; offices with trust for{" "}
            <strong className="text-white">15+ years (Est. 2011)</strong>—handcrafting solid teak &amp; sheesham beds, sofas, sofa-cum-beds, dining tables, wardrobes &amp; office furniture across Malad West &amp; Kandivali West.
          </p>
          <p className="text-xs leading-relaxed text-[#D4C3AF]">
            Founder &amp; Online Queries Lead:{" "}
            <strong className="text-white">Chandrabhan Ramsamujh Chaurasiya</strong> (managing all online orders, home measurements &amp; support).
          </p>
          <div className="space-y-2 pt-1 text-xs text-[#D9CFC2]">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#D4AC6E] font-semibold">
              Official Contact &amp; WhatsApp
            </p>
            <p>
              Primary Enquiry:{" "}
              <a href="tel:+919819957018" className="font-mono text-white hover:text-[#D4AC6E]">
                +91 9819957018
              </a>{" "}
              (
              <a
                href={primaryFooterWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline text-[#D4AC6E] hover:text-white"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp
              </a>
              )
            </p>
            <p>
              Secondary Support:{" "}
              <a href="tel:+917559315089" className="font-mono text-white hover:text-[#D4AC6E]">
                +91 7559315089
              </a>{" "}
              (
              <a
                href={secondaryFooterWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline text-[#D4AC6E] hover:text-white"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp
              </a>
              )
            </p>
          </div>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#D4AC6E] font-semibold">
            Collections
          </h3>
          <ul className="space-y-2.5 text-sm text-[#D9CFC2]">
            <li>
              <Link href="/collections/living-room" className="hover:text-white transition">
                Living Room
              </Link>
            </li>
            <li>
              <Link href="/collections/dining-gathering" className="hover:text-white transition">
                Dining &amp; Gathering
              </Link>
            </li>
            <li>
              <Link href="/collections/bedroom-sanctuary" className="hover:text-white transition">
                Bedroom Sanctuary
              </Link>
            </li>
            <li>
              <Link href="/collections/study-office" className="hover:text-white transition">
                Study &amp; Executive
              </Link>
            </li>
            <li>
              <Link href="/collections/bespoke-storage" className="hover:text-white transition">
                Bespoke Storage
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#D4AC6E] font-semibold">
            Atelier
          </h3>
          <ul className="space-y-2.5 text-sm text-[#D9CFC2]">
            <li>
              <Link href="/craftsmanship" className="hover:text-white transition">
                Timber &amp; Joinery
              </Link>
            </li>
            <li>
              <Link href="/custom-orders" className="hover:text-white transition">
                Custom Commissions
              </Link>
            </li>
            <li>
              <Link href="/custom-orders?type=trade" className="hover:text-white transition">
                Architect &amp; Trade Desk
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition">
                Contact &amp; Showrooms
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-white transition">
                Checkout &amp; 20% COD
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-white transition">
                My Orders &amp; Receipts
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-white transition">
                Studio Operations
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-4">
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#D4AC6E] font-semibold">
            Seasonal Lookbook &amp; Timber Notes
          </h3>
          <p className="text-sm text-[#D9CFC2]">
            Receive new collection releases, workshop dispatches, and private viewing invitations.
          </p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Email address for lookbook"
              className="flex-1 rounded border border-[#5A3928] bg-[#2D1E15] px-3.5 py-2.5 text-sm text-[#FAF7F2] placeholder:text-[#9A8A7A] focus:border-[#D4AC6E] focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === "saving"}
              className="bg-[#9C7138] text-[#FAF7F2] px-4 py-2.5 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#B28345] transition disabled:opacity-60"
            >
              {status === "saving" ? "..." : "Join"}
            </button>
          </form>
          {status === "done" && (
            <p className="text-xs text-[#9CC7A8]">
              Thank you. You are subscribed to Shiv Sagar Furniture dispatches.
            </p>
          )}
          {status === "error" && (
            <p className="text-xs text-red-300">
              Please provide a valid email address.
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-[#3E2A1E] py-6 px-4 text-center text-xs text-[#A89A8B]">
        © 2026 Shiv Sagar Furniture. Handcrafted Solid-Wood Joinery. All rights reserved.
      </div>
    </footer>
  );
}
