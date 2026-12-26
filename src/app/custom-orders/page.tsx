import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Layers, Ruler, Truck } from "lucide-react";
import { AppointmentBookingForm } from "@/components/booking/AppointmentBookingForm";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Bespoke Orders & Architect Trade Desk",
  description:
    "Commission custom solid-wood furniture tailored to your floor plan, timber species, and architectural drawings.",
};

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: Compass,
    title: "Spatial Brief & Drawing Review",
    detail: "Share room dimensions, reference sketches, or architect elevations with our desk.",
  },
  {
    step: "02",
    icon: Layers,
    title: "Timber & Finish Selection",
    detail: "Choose between CP Teak, North Indian Sheesham, natural cane, brass hardware, and oil or matte lacquer.",
  },
  {
    step: "03",
    icon: Ruler,
    title: "Workshop Joinery Build",
    detail: "Milled from seasoned timber to your confirmed dimensions, finish, and hardware notes.",
  },
  {
    step: "04",
    icon: Truck,
    title: "Packing & Delivery Coordination",
    detail: "Protective transit wrapping with delivery and placement coordinated for your city.",
  },
];

export default function CustomOrdersPage() {
  return (
    <div className="flex flex-col">
      {/* Editorial Header */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-6 bg-[#9C7138]" aria-hidden="true" />
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#9C7138] font-semibold">
                Bespoke Commissions &amp; Trade
              </p>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#22160F] leading-[1.08] tracking-tight">
              Built to Your Floor Plan, Timber &amp; Joinery Spec.
            </h1>
            <p className="text-base text-[#55473D] leading-relaxed">
              Whether resizing a dining table for family gatherings, crafting custom study shelving, or partnering on an architectural residence, Shiv Sagar Furniture builds custom solid-wood pieces directly to order.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#commission-studio"
                className="inline-flex items-center gap-2 bg-[#22160F] text-[#FAF7F2] px-6 py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#5A3928] transition"
              >
                Start Custom Brief <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 border border-[#E4DBCD] bg-white px-6 py-3 text-xs uppercase tracking-[0.18em] text-[#22160F] hover:border-[#9C7138] transition"
              >
                Browse Standard Sizes
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative aspect-[4/3] overflow-hidden border border-[#E4DBCD] shadow-sm">
            <Image
              src="/images/collection-study.jpg"
              alt="Custom built solid teak home study and wall shelving"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Connected 4-Stage System Flow */}
      <section className="bg-[#F2ECE2]/70 border-y border-[#E4DBCD] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Commission Process"
            title="From Floor Plan to Finished Timber"
            description="A clear four-step workflow designed for homeowners, interior designers, and architectural studios."
          />

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white border border-[#E4DBCD] p-6 space-y-3.5 transition-all hover:border-[#9C7138]/70 hover:shadow-md"
                >
                  <div className="flex items-center justify-between border-b border-[#F2ECE2] pb-3">
                    <span className="font-mono text-xs text-[#9C7138] font-semibold">
                      STAGE {item.step}
                    </span>
                    <div className="rounded bg-[#FAF7F2] border border-[#E4DBCD] p-2 text-[#5A3928]">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h2 className="font-serif text-xl font-semibold text-[#22160F]">{item.title}</h2>
                  <p className="text-xs leading-relaxed text-[#66564B]">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Bespoke Studio Brief */}
      <section id="commission-studio" className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16 space-y-14">
        <InquiryForm
          defaultType="custom"
          showSpecPreview
          heading="Submit a Custom Commission or Trade Brief"
          subheading="Select your request type, timber, and finish swatch below—your specification summary updates live on the right."
        />

        <div id="home-measurement">
          <AppointmentBookingForm defaultService="home_measurement" />
        </div>
      </section>
    </div>
  );
}
