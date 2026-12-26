"use client";

import { useState } from "react";
import { CheckCircle2, Ruler, Send, Sparkles } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { getFinishSwatch } from "@/lib/ui/swatches";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { InquiryType } from "@/lib/types";

interface InquiryFormProps {
  defaultType?: InquiryType;
  productId?: number;
  productName?: string;
  defaultTimber?: string;
  defaultFinish?: string;
  heading?: string;
  subheading?: string;
  showSpecPreview?: boolean;
}

const FINISH_CHOICES = [
  "Natural Satin Oil",
  "Warm Honey Teak",
  "Smoked Walnut",
  "Deep Espresso Stain",
  "Natural Matte Lacquer",
];

const INQUIRY_TYPES: Array<{ id: InquiryType; label: string; hint: string }> = [
  { id: "quote", label: "Product Quote", hint: "Standard catalog pricing & delivery" },
  { id: "custom", label: "Custom Size", hint: "Tailored L × W × H proportions" },
  { id: "trade", label: "Architect / Trade", hint: "Multi-piece & studio projects" },
  { id: "showroom", label: "Showroom Visit", hint: "Appointment & timber viewing" },
];

export function InquiryForm({
  defaultType = "custom",
  productId,
  productName,
  defaultTimber = "Central Provinces (CP) Teak",
  defaultFinish = "Natural Satin Oil",
  heading = "Commission a Piece or Request Trade Quote",
  subheading = "Share your dimensions, timber preference, and city. Our workshop desk replies with technical notes and a formal estimate.",
  showSpecPreview = false,
}: InquiryFormProps) {
  const [inquiryType, setInquiryType] = useState<InquiryType>(defaultType);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [city, setCity] = useState("");
  const [preferredTimber, setPreferredTimber] = useState(defaultTimber);
  const [preferredFinish, setPreferredFinish] = useState(defaultFinish);
  const [dimensionsNote, setDimensionsNote] = useState("");
  const [budgetBand, setBudgetBand] = useState("₹50,000 – ₹1,50,000");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const selectedSwatch = getFinishSwatch(preferredFinish);

  const whatsappBriefUrl = buildWhatsAppUrl(
    "919819957018",
    [
      "Namaste Shiv Sagar Furniture | नमस्ते शिव सागर फर्नीचर",
      "",
      `Inquiry Type / पूछताछ प्रकार: ${INQUIRY_TYPES.find((t) => t.id === inquiryType)?.label ?? inquiryType}`,
      productName ? `Piece / उत्पाद: ${productName}` : null,
      `Timber / लकड़ी: ${preferredTimber}`,
      `Finish / फिनिश: ${preferredFinish}`,
      dimensionsNote ? `Dimensions / साइज: ${dimensionsNote}` : null,
      `Quantity / मात्रा: ${quantity} • Budget / बजट: ${budgetBand}`,
      city ? `City / शहर: ${city}` : null,
      message ? `Notes / संदेश: ${message}` : null,
    ]
      .filter((line) => line !== null)
      .join("\n"),
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType,
          customerName,
          customerEmail,
          customerPhone,
          city,
          productId: productId ?? null,
          productName: productName ?? null,
          preferredTimber,
          preferredFinish,
          dimensionsNote: dimensionsNote || null,
          budgetBand,
          quantity,
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Please verify the form fields and try again.");
        return;
      }

      setReferenceCode(data.referenceCode);
      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setCity("");
      setDimensionsNote("");
      setMessage("");
      setQuantity(1);
    } catch {
      setErrorMsg("Unable to reach server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (referenceCode) {
    return (
      <div className="ssf-fade-up border border-[#385040]/30 bg-[#385040]/10 p-8 sm:p-10 space-y-5">
        <div className="flex items-center gap-3 text-[#385040]">
          <CheckCircle2 className="h-6 w-6" />
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold">
            Brief Recorded Successfully
          </h3>
        </div>
        <p className="text-sm text-[#22160F]">
          Reference Number:{" "}
          <span className="font-mono font-semibold bg-white px-3 py-1.5 border border-[#E4DBCD] ml-1">
            {referenceCode}
          </span>
        </p>
        <p className="text-sm text-[#4A3D34] leading-relaxed max-w-xl">
          Thank you for contacting Shiv Sagar Furniture. Our team has logged your specifications and will get back to you on your phone or email. For faster architectural drawing sharing, you may also message us directly on WhatsApp.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => setReferenceCode(null)}
            className="inline-flex items-center gap-2 border border-[#22160F] bg-white px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#22160F] hover:bg-[#22160F] hover:text-[#FAF7F2] transition"
          >
            Submit Another Request
          </button>
          {whatsappBriefUrl && (
            <a
              href={whatsappBriefUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#385040] text-white px-5 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-[#2B3E31] transition"
            >
              <WhatsAppIcon className="h-4 w-4" /> Send Drawings on WhatsApp
            </a>
          )}
        </div>
      </div>
    );
  }

  const formContent = (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E4DBCD] p-6 sm:p-8 space-y-7 shadow-xs"
    >
      <div className="space-y-2 border-b border-[#F2ECE2] pb-5">
        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#22160F]">
          {heading}
        </h3>
        <p className="text-sm text-[#66564B] leading-relaxed">{subheading}</p>
      </div>

      {errorMsg && (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {errorMsg}
        </div>
      )}

      {/* Step 1: Request Type */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#5A3928]">
            01 • Enquiry Type
          </span>
          {productName && (
            <span className="text-xs font-mono text-[#9C7138] truncate max-w-[220px]">
              {productName}
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {INQUIRY_TYPES.map((tab) => {
            const active = inquiryType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setInquiryType(tab.id)}
                className={`text-left p-3 border transition ${
                  active
                    ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                    : "border-[#E4DBCD] bg-[#FAF7F2]/60 text-[#22160F] hover:border-[#9C7138]"
                }`}
              >
                <span className="block text-[11px] uppercase tracking-[0.14em] font-semibold">
                  {tab.label}
                </span>
                <span
                  className={`block text-[11px] mt-1 leading-snug ${
                    active ? "text-[#D9CFC2]" : "text-[#66564B]"
                  }`}
                >
                  {tab.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Material, Finish Swatch & Dimensions */}
      <div className="space-y-4 pt-2 border-t border-[#F2ECE2]">
        <span className="block text-[11px] uppercase tracking-[0.18em] font-semibold text-[#5A3928]">
          02 • Timber, Finish &amp; Dimensions
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
              Timber Species
            </label>
            <select
              value={preferredTimber}
              onChange={(e) => setPreferredTimber(e.target.value)}
              className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
            >
              <option>Central Provinces (CP) Teak</option>
              <option>North Indian Sheesham</option>
              <option>Seasoned Burma-Grade Teak</option>
              <option>Teak &amp; Natural Cane</option>
              <option>Recommend Based on Budget</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
              Estimated Budget Band
            </label>
            <select
              value={budgetBand}
              onChange={(e) => setBudgetBand(e.target.value)}
              className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
            >
              <option>Under ₹50,000</option>
              <option>₹50,000 – ₹1,50,000</option>
              <option>₹1,50,000 – ₹4,00,000</option>
              <option>₹4,00,000+ (Full Residence / Trade)</option>
            </select>
          </div>
        </div>

        {/* Visual Finish Swatch Pills */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-[11px] uppercase tracking-[0.14em] text-[#66564B]">
              Finish Tone: <strong className="text-[#22160F]">{preferredFinish}</strong>
            </label>
            <span className="text-[11px] text-[#66564B]">{selectedSwatch.description}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {FINISH_CHOICES.map((finish) => {
              const sw = getFinishSwatch(finish);
              const active = preferredFinish === finish;
              return (
                <button
                  key={finish}
                  type="button"
                  onClick={() => setPreferredFinish(finish)}
                  className={`inline-flex items-center gap-2 px-3 py-2 text-xs border transition ${
                    active
                      ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                      : "border-[#E4DBCD] bg-[#FAF7F2]/50 text-[#22160F] hover:border-[#9C7138]"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/40 shadow-xs shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${sw.hex} 0%, ${sw.grainHex} 100%)`,
                    }}
                    aria-hidden="true"
                  />
                  <span>{finish}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
              Target Dimensions (L × W × H)
            </label>
            <input
              type="text"
              value={dimensionsNote}
              onChange={(e) => setDimensionsNote(e.target.value)}
              placeholder="e.g., 240 × 105 × 76 cm or room size"
              className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
              Quantity
            </label>
            <input
              type="number"
              min={1}
              max={500}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm font-mono focus:border-[#9C7138] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Step 3: Client Details */}
      <div className="space-y-4 pt-2 border-t border-[#F2ECE2]">
        <span className="block text-[11px] uppercase tracking-[0.18em] font-semibold text-[#5A3928]">
          03 • Contact &amp; Delivery Location
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g., Rohan Deshmukh"
              className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
              Phone / WhatsApp *
            </label>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+91 98XXX XXXXX"
              className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
              Delivery City *
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Mumbai / Pune / Bengaluru"
              className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.14em] text-[#66564B] mb-1.5">
            Project Brief &amp; Notes *
          </label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              productName
                ? `Interested in ${productName}. Please share finish options, custom sizing possibilities, and delivery timelines.`
                : "Describe the furniture pieces, room style, staircase/lift access, or expected timeline..."
            }
            className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2.5 bg-[#22160F] text-[#FAF7F2] px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#5A3928] disabled:opacity-60 transition w-full sm:w-auto"
        >
          <Send className="h-4 w-4" />
          {submitting ? "Logging Request..." : "Submit Enquiry"}
        </button>

        {whatsappBriefUrl && (
          <a
            href={whatsappBriefUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 border border-[#385040] bg-white text-[#385040] px-5 py-3.5 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#385040] hover:text-white transition w-full sm:w-auto"
          >
            <WhatsAppIcon className="h-4 w-4" /> Send via WhatsApp
          </a>
        )}
      </div>
    </form>
  );

  if (!showSpecPreview) {
    return formContent;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8">{formContent}</div>

      <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
        <div className="bg-white border border-[#E4DBCD] p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#F2ECE2] pb-3.5">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#9C7138] font-semibold flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Live Specification Sheet
            </span>
            <span className="font-mono text-[11px] text-[#66564B]">×{quantity}</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="block uppercase tracking-[0.14em] text-[#66564B]">Request Mode</span>
              <span className="font-serif text-lg font-semibold text-[#22160F]">
                {INQUIRY_TYPES.find((t) => t.id === inquiryType)?.label}
              </span>
            </div>

            <div>
              <span className="block uppercase tracking-[0.14em] text-[#66564B]">Timber</span>
              <span className="font-medium text-[#22160F]">{preferredTimber}</span>
            </div>

            <div>
              <span className="block uppercase tracking-[0.14em] text-[#66564B] mb-1">
                Selected Finish Swatch
              </span>
              <div className="flex items-center gap-2.5 bg-[#FAF7F2] border border-[#E4DBCD] p-2.5">
                <span
                  className="h-7 w-7 rounded border border-black/15 shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${selectedSwatch.hex} 0%, ${selectedSwatch.grainHex} 100%)`,
                  }}
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium text-[#22160F]">{preferredFinish}</p>
                  <p className="text-[11px] text-[#66564B]">{selectedSwatch.description}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="block uppercase tracking-[0.14em] text-[#66564B]">Dimensions</span>
                <span className="font-mono text-[#22160F] flex items-center gap-1 mt-0.5">
                  <Ruler className="h-3 w-3 text-[#9C7138]" />
                  {dimensionsNote.trim() || "To be confirmed"}
                </span>
              </div>
              <div>
                <span className="block uppercase tracking-[0.14em] text-[#66564B]">Budget</span>
                <span className="font-medium text-[#22160F] mt-0.5 block">{budgetBand}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#22160F] text-[#FAF7F2] p-6 space-y-3 text-xs">
          <p className="uppercase tracking-[0.2em] text-[#D4AC6E] font-semibold">
            Helpful to Mention
          </p>
          <ul className="space-y-2 text-[#D9CFC2] leading-relaxed">
            <li>• Wall clearance and doorway/lift width for large dining tables or sofas</li>
            <li>• Preferred seating count (e.g., 6, 8, or 10-seater dining)</li>
            <li>• Architect CAD elevations or reference photos (shareable on WhatsApp)</li>
          </ul>
          <div className="pt-2 border-t border-[#3E2A1E] flex flex-col gap-1.5 font-mono text-[11px]">
            <span>Enquiry: +91 9819957018</span>
            <span className="text-[#A89A8B]">Support: +91 7559315089</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
