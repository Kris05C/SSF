"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Ruler, Trees } from "lucide-react";
import { CATEGORY_EDITORIAL_BRIEFS } from "@/lib/editorial/categoryGuides";

const ROOM_TABS = [
  { slug: "living-room", label: "Living Room" },
  { slug: "dining-gathering", label: "Dining & Gathering" },
  { slug: "bedroom-sanctuary", label: "Bedroom Sanctuary" },
  { slug: "study-office", label: "Study & Office" },
  { slug: "bespoke-storage", label: "Storage & Consoles" },
];

export function RoomProportionGuide() {
  const [activeSlug, setActiveSlug] = useState("living-room");
  const activeBrief = CATEGORY_EDITORIAL_BRIEFS[activeSlug] ?? CATEGORY_EDITORIAL_BRIEFS["living-room"];

  return (
    <div className="bg-white border border-[#E4DBCD] overflow-hidden shadow-xs">
      {/* Category Selector Strip */}
      <div className="flex flex-wrap border-b border-[#E4DBCD] bg-[#F2ECE2]/60">
        {ROOM_TABS.map((tab) => {
          const active = tab.slug === activeSlug;
          return (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setActiveSlug(tab.slug)}
              className={`px-5 py-3.5 text-xs uppercase tracking-[0.16em] border-r border-[#E4DBCD] transition ${
                active
                  ? "bg-[#22160F] !text-[#FAF7F2] font-semibold"
                  : "text-[#5A3928] hover:bg-white hover:text-[#22160F]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9C7138] font-semibold flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5" /> Architectural Proportion Guide
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#22160F]">
              {activeBrief.headline}
            </h3>
          </div>

          <div className="space-y-4 text-sm text-[#4A3D34] leading-relaxed">
            <p>{activeBrief.roomClearanceTip}</p>
            <div className="bg-[#FAF7F2] border border-[#E4DBCD] p-4 space-y-1">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#5A3928] font-semibold flex items-center gap-1.5">
                <Trees className="h-3.5 w-3.5 text-[#9C7138]" /> Timber &amp; Material Pairing
              </p>
              <p className="text-xs leading-relaxed text-[#55473D]">
                {activeBrief.timberPairing}
              </p>
            </div>
            <p className="text-xs text-[#66564B]">
              <strong className="text-[#22160F]">Care Note:</strong> {activeBrief.careSummary}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href={`/collections/${activeBrief.slug}`}
              className="inline-flex items-center gap-2 bg-[#22160F] text-[#FAF7F2] px-5 py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#5A3928] transition"
            >
              Explore {ROOM_TABS.find((t) => t.slug === activeSlug)?.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/custom-orders"
              className="inline-flex items-center gap-2 border border-[#22160F] bg-white px-5 py-3 text-xs uppercase tracking-[0.18em] text-[#22160F] hover:bg-[#FAF7F2] transition"
            >
              Custom Size This Room
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FAF7F2] border border-[#E4DBCD] p-6 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A3928] font-semibold flex items-center gap-1.5 border-b border-[#E4DBCD] pb-3">
            <Ruler className="h-3.5 w-3.5 text-[#9C7138]" /> Standard Reference Benchmarks
          </p>
          <dl className="divide-y divide-[#E4DBCD]">
            {activeBrief.keyDimensions.map((dim) => (
              <div key={dim.label} className="py-3.5 flex items-center justify-between gap-4">
                <dt className="text-xs text-[#66564B]">{dim.label}</dt>
                <dd className="font-mono text-sm font-semibold text-[#22160F]">{dim.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-[11px] text-[#66564B] leading-relaxed">
            Every Shiv Sagar piece can be scaled in length, depth, or height to fit non-standard room clearances.
          </p>
        </div>
      </div>
    </div>
  );
}
