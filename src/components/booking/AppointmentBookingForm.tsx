"use client";

import { useState, useSyncExternalStore } from "react";
import { Calendar, CheckCircle2, Clock, Home, MapPin, Video } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { buildWhatsAppUrl, ENQUIRY_WHATSAPP_DIGITS } from "@/lib/whatsapp";
import type { AppointmentServiceType } from "@/lib/types";

const SERVICE_OPTIONS: Array<{
  id: AppointmentServiceType;
  label: string;
  hint: string;
  icon: typeof MapPin;
}> = [
  {
    id: "showroom_visit",
    label: "Showroom Visit",
    hint: "Inspect timber & finishes at Malad West or Kandivali West",
    icon: MapPin,
  },
  {
    id: "home_measurement",
    label: "Home Measurement",
    hint: "Craftsman visit across Malad, Kandivali, Borivali & Goregaon",
    icon: Home,
  },
  {
    id: "video_consultation",
    label: "Video Walkthrough",
    hint: "Live WhatsApp video tour of ready stock & wood samples",
    icon: Video,
  },
];

const TIME_SLOTS = [
  "10:30 AM – 1:00 PM",
  "2:00 PM – 5:00 PM",
  "5:30 PM – 8:30 PM",
];

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

const emptySubscribe = () => () => {};
const getServerDateSnapshot = () => "";

export function AppointmentBookingForm({
  defaultService = "showroom_visit",
}: {
  defaultService?: AppointmentServiceType;
}) {
  const [serviceType, setServiceType] = useState<AppointmentServiceType>(defaultService);
  const [branchSlug, setBranchSlug] = useState<"primary" | "secondary">("primary");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [locality, setLocality] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const defaultClientDate = useSyncExternalStore(
    emptySubscribe,
    getDefaultDate,
    getServerDateSnapshot,
  );
  const effectiveDate = preferredDate || defaultClientDate;
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookedRef, setBookedRef] = useState<string | null>(null);
  const [bookedSummary, setBookedSummary] = useState<string>("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchSlug,
          serviceType,
          customerName,
          customerPhone,
          customerEmail,
          locality,
          preferredDate: effectiveDate,
          preferredSlot,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to schedule appointment right now.");
        return;
      }

      const branchText =
        branchSlug === "primary"
          ? "Malad West (Charkop Naka, Marve Road)"
          : "Kandivali West (Ekta Nagar, Charkop)";
      const serviceText =
        SERVICE_OPTIONS.find((s) => s.id === serviceType)?.label ?? serviceType;

      setBookedRef(data.referenceCode);
      setBookedSummary(
        `Booking Ref: ${data.referenceCode}\nService: ${serviceText}\nBranch: ${branchText}\nDate & Slot: ${effectiveDate} (${preferredSlot})\nName: ${customerName} (${customerPhone})${locality ? `\nLocality: ${locality}` : ""}`,
      );
      setCustomerName("");
      setCustomerPhone("");
      setCustomerEmail("");
      setLocality("");
      setNotes("");
    } catch {
      setErrorMsg("Network error while scheduling appointment.");
    } finally {
      setSubmitting(false);
    }
  }

  if (bookedRef) {
    const waUrl = buildWhatsAppUrl(
      ENQUIRY_WHATSAPP_DIGITS,
      `Namaste Shiv Sagar Furniture | नमस्ते शिव सागर फर्नीचर\n\nI have booked an appointment:\n${bookedSummary}`,
    );

    return (
      <div className="ssf-fade-up bg-white border border-[#2F523E]/40 p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex items-center gap-2.5 text-[#2F523E]">
          <CheckCircle2 className="h-6 w-6 shrink-0" />
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold">
            Visit &amp; Consultation Scheduled
          </h3>
        </div>
        <p className="text-sm text-[#2A1A11]">
          Booking Reference:{" "}
          <span className="font-mono font-semibold bg-[#F3ECE0] px-2.5 py-1 border border-[#E2D6C5]">
            {bookedRef}
          </span>
        </p>
        <p className="text-sm text-[#5E4B3E] leading-relaxed">
          Our Mumbai showroom desk (overseen by Chandrabhan Ramsamujh Chaurasiya) has received your schedule and will confirm shortly via phone or WhatsApp.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => setBookedRef(null)}
            className="border border-[#2A1A11] bg-white px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#2A1A11] hover:bg-[#2A1A11] hover:text-white transition"
          >
            Book Another Slot
          </button>
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#2F523E] text-white px-5 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-[#233E2F] transition"
            >
              <WhatsAppIcon className="h-4 w-4" /> Share Slot on WhatsApp
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E2D6C5] p-6 sm:p-8 space-y-6 shadow-xs"
    >
      <div className="space-y-1.5 border-b border-[#F3ECE0] pb-4">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#A86A28] font-semibold">
          Client Concierge Scheduler
        </p>
        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1A11]">
          Book a Showroom Visit or Home Measurement
        </h3>
        <p className="text-sm text-[#5E4B3E]">
          Reserve a dedicated craftsman slot at Malad West, Kandivali West, or request an on-site home measurement in Mumbai.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {errorMsg}
        </div>
      )}

      {/* Service Type Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {SERVICE_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = serviceType === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setServiceType(opt.id)}
              className={`text-left p-3.5 border transition ${
                active
                  ? "border-[#2A1A11] bg-[#2A1A11] text-[#FBF8F3]"
                  : "border-[#E2D6C5] bg-[#FBF8F3]/70 text-[#2A1A11] hover:border-[#A86A28]"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className={`h-4 w-4 ${active ? "text-[#E0B167]" : "text-[#A86A28]"}`} />
                <span className="text-xs uppercase tracking-[0.12em] font-semibold">
                  {opt.label}
                </span>
              </div>
              <p className={`text-[11px] leading-snug ${active ? "text-[#E2D6C5]" : "text-[#5E4B3E]"}`}>
                {opt.hint}
              </p>
            </button>
          );
        })}
      </div>

      {/* Preferred Branch & Date/Slot */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#5E4B3E] mb-1.5">
            Preferred Showroom
          </label>
          <select
            value={branchSlug}
            onChange={(e) => setBranchSlug(e.target.value as "primary" | "secondary")}
            className="w-full border border-[#E2D6C5] bg-[#FBF8F3] px-3 py-2.5 text-sm focus:border-[#A86A28] focus:bg-white focus:outline-none"
          >
            <option value="primary">Malad West (Charkop Naka, Marve Rd)</option>
            <option value="secondary">Kandivali West (Ekta Nagar, Charkop)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#5E4B3E] mb-1.5">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#A86A28]" /> Preferred Date *
            </span>
          </label>
          <input
            type="date"
            required
            value={effectiveDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full border border-[#E2D6C5] bg-[#FBF8F3] px-3 py-2.5 text-sm focus:border-[#A86A28] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#5E4B3E] mb-1.5">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#A86A28]" /> Time Slot *
            </span>
          </label>
          <select
            value={preferredSlot}
            onChange={(e) => setPreferredSlot(e.target.value)}
            className="w-full border border-[#E2D6C5] bg-[#FBF8F3] px-3 py-2.5 text-sm focus:border-[#A86A28] focus:bg-white focus:outline-none"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Contact Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#5E4B3E] mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            placeholder="Your full name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full border border-[#E2D6C5] bg-[#FBF8F3] px-3 py-2.5 text-sm focus:border-[#A86A28] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#5E4B3E] mb-1.5">
            Phone / WhatsApp *
          </label>
          <input
            type="tel"
            required
            placeholder="+91 98XXX XXXXX"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="w-full border border-[#E2D6C5] bg-[#FBF8F3] px-3 py-2.5 text-sm focus:border-[#A86A28] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#5E4B3E] mb-1.5">
            Mumbai Area / Locality
          </label>
          <input
            type="text"
            placeholder="e.g. Charkop, Malad West"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            className="w-full border border-[#E2D6C5] bg-[#FBF8F3] px-3 py-2.5 text-sm focus:border-[#A86A28] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#5E4B3E] mb-1.5">
            Email (Optional)
          </label>
          <input
            type="email"
            placeholder="name@example.com"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            className="w-full border border-[#E2D6C5] bg-[#FBF8F3] px-3 py-2.5 text-sm focus:border-[#A86A28] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.14em] text-[#5E4B3E] mb-1.5">
          Furniture / Room Requirement
        </label>
        <textarea
          rows={2}
          placeholder="e.g. Looking for a 6-seater teak dining table, hydraulic double bed, or wardrobe measurement..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full border border-[#E2D6C5] bg-[#FBF8F3] px-3.5 py-2.5 text-sm focus:border-[#A86A28] focus:bg-white focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#2A1A11] text-[#FBF8F3] px-7 py-3.5 text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#A86A28] transition disabled:opacity-60"
      >
        <Calendar className="h-4 w-4" />
        {submitting ? "Booking Slot..." : "Confirm Appointment Slot"}
      </button>
    </form>
  );
}
