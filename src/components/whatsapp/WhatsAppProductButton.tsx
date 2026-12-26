"use client";

import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { ContactNumberConfig } from "@/lib/config/business";

interface WhatsAppProductButtonProps {
  productName: string;
  sku: string;
  priceInr: number;
  timber: string;
  finish: string;
  dimensionsCm: string;
  contacts: ContactNumberConfig[];
}

export function WhatsAppProductButton({
  productName,
  sku,
  priceInr,
  timber,
  finish,
  dimensionsCm,
  contacts,
}: WhatsAppProductButtonProps) {
  const primary = contacts.find((c) => c.id === "primary") ?? contacts[0];
  const secondary = contacts.find((c) => c.id === "secondary");
  const message = buildProductEnquiryMessage({
    name: productName,
    sku,
    priceInr,
    timber,
    finish,
    dimensionsCm,
  });

  const primaryHref = primary ? buildWhatsAppUrl(primary.e164Digits, message) : null;
  const secondaryHref = secondary ? buildWhatsAppUrl(secondary.e164Digits, message) : null;

  return (
    <div className="space-y-2.5">
      {primaryHref && (
        <a
          href={primaryHref}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 border border-[#385040] bg-[#385040] text-[#FAF7F2] px-6 py-3 text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#2B3E31] transition"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Enquire on WhatsApp ({primary.displayNumber})
        </a>
      )}
      {secondary && secondaryHref && (
        <p className="text-[11px] text-[#66564B] flex flex-wrap items-center gap-1.5">
          <span>Alternative Support:</span>
          <a
            href={secondaryHref}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#5A3928] underline hover:text-[#9C7138]"
          >
            WhatsApp {secondary.displayNumber}
          </a>
        </p>
      )}
    </div>
  );
}
