import { Suspense } from "react";
import type { Metadata } from "next";
import { BranchContactBand } from "@/components/whatsapp/BranchContactBand";
import { InquiryForm } from "@/components/forms/InquiryForm";

export const metadata: Metadata = {
  title: "Contact & Showrooms",
  description:
    "Contact Shiv Sagar Furniture via WhatsApp (+91 9819957018 / +91 7559315089), check showroom directions, or submit a general or custom furniture enquiry.",
};

export default function ContactPage() {
  return (
    <div className="flex flex-col">
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pt-14 pb-8 space-y-3">
        <p className="text-xs uppercase tracking-[0.26em] text-[#9C7138] font-medium">
          Customer Concierge &amp; Showrooms
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#22160F]">
          Contact Shiv Sagar Furniture
        </h1>
        <p className="text-base text-[#5E4B3E] max-w-2xl leading-relaxed">
          Serving customers with trust for 11 years. All online enquiries and digital orders are overseen by founder{" "}
          <strong className="text-[#2A1A11]">Chandrabhan Ramsamujh Chaurasiya</strong>. Reach our primary customer enquiry desk on{" "}
          <a href="tel:+919819957018" className="font-mono font-semibold text-[#2A1A11] underline">
            +91 9819957018
          </a>{" "}
          or our secondary customer support desk on{" "}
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

      <section className="bg-[#EFE9DF] border-t border-[#E4DBCD] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <InquiryForm
            defaultType="showroom"
            heading="Send a General or Showroom Enquiry"
            subheading="Prefer email or a scheduled callback? Leave your details and our desk will respond promptly."
          />
        </div>
      </section>
    </div>
  );
}
