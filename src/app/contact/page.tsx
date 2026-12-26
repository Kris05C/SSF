import { Suspense } from "react";
import type { Metadata } from "next";
import { BranchContactBand } from "@/components/whatsapp/BranchContactBand";
import { AppointmentBookingForm } from "@/components/booking/AppointmentBookingForm";
import { InquiryForm } from "@/components/forms/InquiryForm";

export const metadata: Metadata = {
  title: "Contact & Mumbai Showrooms (Malad West & Kandivali West)",
  description:
    "Visit Shiv Sagar Furniture in Malad West (Charkop Naka, Marve Road) or Kandivali West (Ekta Nagar, Charkop). 15+ years in business. WhatsApp +91 9819957018 / +91 7559315089.",
};

export default function ContactPage() {
  return (
    <div className="flex flex-col">
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-8 space-y-3">
        <p className="text-xs uppercase tracking-[0.26em] text-[#9C7138] font-medium">
          15+ Years in Business (Est. 2011) • Malad West &amp; Kandivali West
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#22160F]">
          Contact Shiv Sagar Furniture
        </h1>
        <p className="text-sm sm:text-base text-[#5E4B3E] max-w-3xl leading-relaxed">
          Serving Mumbai homes and offices for over 15 years across{" "}
          <strong className="text-[#2A1A11]">Malad West (Charkop Naka, Marve Road)</strong> and{" "}
          <strong className="text-[#2A1A11]">Kandivali West (Ekta Nagar, Charkop)</strong>. All online enquiries, custom measurements, and digital orders are overseen by founder{" "}
          <strong className="text-[#2A1A11]">Chandrabhan Ramsamujh Chaurasiya</strong>. Reach our primary enquiry desk on{" "}
          <a href="tel:+919819957018" className="font-mono font-semibold text-[#2A1A11] underline">
            +91 9819957018
          </a>{" "}
          or secondary support on{" "}
          <a href="tel:+917559315089" className="font-mono font-semibold text-[#2A1A11] underline">
            +91 7559315089
          </a>
          .
        </p>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#66564B]">
            Loading showroom details...
          </div>
        }
      >
        <BranchContactBand showPolicies />
      </Suspense>

      <section id="book-visit" className="bg-[#F3ECE0] border-t border-[#E4DBCD] py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <AppointmentBookingForm defaultService="showroom_visit" />
        </div>
      </section>

      <section className="bg-[#EFE9DF] border-t border-[#E4DBCD] py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <InquiryForm
            defaultType="showroom"
            heading="Send a General or Custom Quote Enquiry"
            subheading="Prefer email or a formal quotation sheet? Leave your details and our desk will respond promptly."
          />
        </div>
      </section>
    </div>
  );
}
