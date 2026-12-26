"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  MapPinned,
  Navigation,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { buildBilingualGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { BranchRecord } from "@/lib/types";

interface BranchVisitBarClientProps {
  branches: Array<BranchRecord & { resolvedMapUrl: string | null }>;
  onlineManagerName: string;
}

export function BranchVisitBarClient({
  branches,
  onlineManagerName,
}: BranchVisitBarClientProps) {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const selectedBranch = branches.find((b) => b.slug === selectedSlug) ?? null;

  const hasCoords =
    Boolean(selectedBranch?.latitude.trim()) && Boolean(selectedBranch?.longitude.trim());
  const lat = Number(selectedBranch?.latitude ?? 0);
  const lng = Number(selectedBranch?.longitude ?? 0);
  const validCoords = hasCoords && Number.isFinite(lat) && Number.isFinite(lng);

  const osmEmbedUrl = validCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01},${lat - 0.01},${lng + 0.01},${lat + 0.01}&layer=mapnik&marker=${lat},${lng}`
    : null;

  return (
    <div className="bg-[#F3ECE0] border-b border-[#E2D6C5] text-[#2A1A11]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        {/* Branch 1 then Branch 2 Map & Visit Triggers */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#7B4F24] font-semibold mr-1">
            <MapPinned className="h-4 w-4 text-[#A86A28]" />
            <span>Visit Branches:</span>
          </span>

          {branches.map((branch, index) => {
            const isActive = selectedSlug === branch.slug;
            const branchLabel =
              index === 0
                ? "Branch 1: Malad West"
                : "Branch 2: Kandivali West";
            return (
              <button
                key={branch.slug}
                type="button"
                onClick={() => setSelectedSlug(isActive ? null : branch.slug)}
                aria-expanded={isActive}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-medium transition ${
                  isActive
                    ? "border-[#2A1A11] bg-[#2A1A11] !text-[#FBF8F3]"
                    : "border-[#D7C7B2] bg-white text-[#2A1A11] hover:border-[#A86A28] hover:text-[#7B4F24]"
                }`}
              >
                <MapPin className={`h-3.5 w-3.5 ${isActive ? "text-[#D4AC6E]" : "text-[#A86A28]"}`} />
                <span>{branchLabel}</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${isActive ? "rotate-180" : ""}`}
                />
              </button>
            );
          })}
        </div>

        {/* 15+ Year Legacy & Online Queries Manager */}
        <div className="hidden md:flex items-center gap-3 text-[11px] text-[#5B4434]">
          <span className="inline-flex items-center gap-1 font-medium text-[#2F523E]">
            <ShieldCheck className="h-3.5 w-3.5" />
            15+ Years in Business (Est. 2011)
          </span>
          <span className="text-[#D7C7B2]">•</span>
          <span>
            Online Queries: <strong className="text-[#2A1A11]">{onlineManagerName}</strong>
          </span>
        </div>
      </div>

      {/* Expandable Map & Visit Panel Below Navbar */}
      {selectedBranch && (
        <div className="ssf-fade-up border-t border-[#E2D6C5] bg-[#FBF8F3]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5">
            <div className="bg-white border border-[#E2D6C5] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-xs">
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#A86A28] font-semibold">
                    {selectedBranch.branch_type === "primary"
                      ? "Branch 1 • Primary Showroom"
                      : "Branch 2 • Secondary Showroom"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(null)}
                    className="p-1 text-[#66564B] hover:text-[#2A1A11]"
                    aria-label="Close branch map panel"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="font-serif text-2xl font-semibold text-[#2A1A11]">
                  {selectedBranch.name}
                </h3>

                {selectedBranch.address.trim() && selectedBranch.verification_status !== "rejected" ? (
                  <p className="text-sm text-[#4A3D34] flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-[#A86A28] shrink-0 mt-0.5" />
                    <span>
                      {selectedBranch.address}
                      {selectedBranch.city ? `, ${selectedBranch.city}` : ""}
                      {selectedBranch.landmark ? ` (Near ${selectedBranch.landmark})` : ""}
                    </span>
                  </p>
                ) : (
                  <p className="text-sm text-[#5B4434] flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-[#A86A28] shrink-0 mt-0.5" />
                    <span>
                      Showroom address &amp; map pin are undergoing verification. Tap WhatsApp below to receive live showroom location pin directly from {onlineManagerName}.
                    </span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#66564B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#A86A28]" />
                    {selectedBranch.business_hours}
                  </span>
                  <a
                    href={`tel:+${selectedBranch.whatsapp_digits}`}
                    className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#2A1A11] hover:text-[#A86A28]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#A86A28]" />
                    {selectedBranch.phone}
                  </a>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <a
                    href={
                      buildWhatsAppUrl(
                        selectedBranch.whatsapp_digits,
                        buildBilingualGeneralEnquiryMessage({
                          topic: `Directions & Visit for ${selectedBranch.name} / शोरूम लोकेशन व विजिट`,
                        }),
                      )!
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#2F523E] text-white px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#233E2F] transition"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    Get Location on WhatsApp
                  </a>

                  {selectedBranch.resolvedMapUrl && selectedBranch.verification_status !== "rejected" && (
                    <a
                      href={selectedBranch.resolvedMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 border border-[#2A1A11] bg-white text-[#2A1A11] px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2A1A11] hover:text-white transition"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      Open Map Directions
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  <Link
                    href="/contact"
                    onClick={() => setSelectedSlug(null)}
                    className="inline-flex items-center gap-1.5 border border-[#E2D6C5] px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#5B4434] hover:border-[#A86A28]"
                  >
                    Full Contact Page
                  </Link>
                </div>
              </div>

              {/* Map Visual Container */}
              <div className="lg:col-span-6">
                {osmEmbedUrl && selectedBranch.verification_status !== "rejected" ? (
                  <div className="aspect-[16/9] w-full border border-[#E2D6C5] overflow-hidden bg-[#F3ECE0]">
                    <iframe
                      title={`${selectedBranch.name} Map`}
                      src={osmEmbedUrl}
                      className="w-full h-full border-0"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="aspect-[16/9] w-full border border-[#E2D6C5] bg-[radial-gradient(circle_at_50%_40%,#FBF8F3_0%,#EFE5D5_100%)] p-6 flex flex-col items-center justify-center text-center space-y-2.5">
                    <div className="h-12 w-12 rounded-full bg-[#2A1A11] text-[#D4AC6E] flex items-center justify-center shadow-sm">
                      <MapPinned className="h-6 w-6" />
                    </div>
                    <p className="font-serif text-xl font-semibold text-[#2A1A11]">
                      {selectedBranch.branch_type === "primary"
                        ? "Branch 1 Showroom Map Pin"
                        : "Branch 2 Showroom Map Pin"}
                    </p>
                    <p className="text-xs text-[#5B4434] max-w-sm">
                      {selectedBranch.resolvedMapUrl
                        ? "Click 'Open Map Directions' to navigate directly to this showroom."
                        : "Coordinates & map link can be added by the Owner in Studio Desk → Branches & Policies. Use WhatsApp for instant live location."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
