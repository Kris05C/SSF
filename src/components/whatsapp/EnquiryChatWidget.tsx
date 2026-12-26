"use client";

import { useEffect, useState } from "react";
import { Send, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import {
  buildBilingualGeneralEnquiryMessage,
  buildWhatsAppUrl,
  ENQUIRY_WHATSAPP_DIGITS,
  SUPPORT_WHATSAPP_DIGITS,
  type EnquiryLanguageMode,
} from "@/lib/whatsapp";

const QUICK_TOPICS = [
  { label: "Living / Sofa", value: "Living Room / Sofa (सोफा)" },
  { label: "Dining Table", value: "Dining Table & Chairs (डाइनिंग टेबल)" },
  { label: "King / Queen Bed", value: "Bedroom / Solid Wood Bed (बेड)" },
  { label: "Custom Size / कस्टम", value: "Custom Size Commission (कस्टम साइज)" },
];

export function EnquiryChatWidget() {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState(QUICK_TOPICS[0].value);
  const [language, setLanguage] = useState<EnquiryLanguageMode>("bilingual");
  const [customerName, setCustomerName] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const formattedMessage = buildBilingualGeneralEnquiryMessage({
    topic,
    customerName: customerName.trim() || undefined,
    city: city.trim() || undefined,
    message: message.trim() || undefined,
    language,
  });

  const primaryHref = buildWhatsAppUrl(ENQUIRY_WHATSAPP_DIGITS, formattedMessage)!;
  const supportHref = buildWhatsAppUrl(SUPPORT_WHATSAPP_DIGITS, formattedMessage)!;

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:right-6 z-40 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp Enquiry Chat"
          className="ssf-fade-up w-[calc(100vw-2rem)] sm:w-[360px] bg-[#FAF7F2] border border-[#E4DBCD] shadow-2xl overflow-hidden"
        >
          {/* Chat Header */}
          <div className="bg-[#22160F] text-[#FAF7F2] px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-full bg-[#25D366] text-[#111B21] flex items-center justify-center shrink-0">
                <WhatsAppIcon className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <p className="font-serif text-base font-semibold">
                  Enquiry Chat • पूछताछ
                </p>
                <p className="text-[11px] text-[#D9CFC2] font-mono">
                  +91 9819957018 (WhatsApp)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 text-[#D9CFC2] hover:bg-white/10 hover:text-white transition"
              aria-label="Close Enquiry Chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 space-y-3.5 max-h-[72dvh] overflow-y-auto">
            {/* Bilingual Greeting Bubble */}
            <div className="bg-white border border-[#E4DBCD] p-3 text-xs leading-relaxed text-[#22160F] space-y-1">
              <p className="font-medium">
                Namaste! Ask us about sizes, teak/sheesham options, or pricing.
              </p>
              <p className="text-[#5A3928]">
                नमस्ते! साइज, टीक/शीशम की लकड़ी या कीमत के बारे में सीधे व्हाट्सऐप पर पूछें।
              </p>
            </div>

            {/* Topic Pills */}
            <div className="space-y-1.5">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-[#66564B] font-semibold">
                Select Topic / विषय चुनें
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TOPICS.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setTopic(t.value)}
                    className={`px-2.5 py-1.5 text-[11px] border transition ${
                      topic === t.value
                        ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                        : "border-[#E4DBCD] bg-white text-[#22160F] hover:border-[#9C7138]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Language Selector */}
            <div className="space-y-1.5">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-[#66564B] font-semibold">
                Message Language / संदेश की भाषा
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "bilingual", label: "EN + हिन्दी" },
                    { id: "en", label: "English" },
                    { id: "hi", label: "हिन्दी" },
                  ] as const
                ).map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setLanguage(lang.id)}
                    className={`py-1.5 text-[11px] border transition ${
                      language === lang.id
                        ? "border-[#9C7138] bg-[#9C7138] text-white font-medium"
                        : "border-[#E4DBCD] bg-white text-[#66564B]"
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Fields */}
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Your Name / नाम"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full border border-[#E4DBCD] bg-white px-2.5 py-2 text-xs focus:border-[#9C7138] focus:outline-none"
              />
              <input
                type="text"
                placeholder="City / शहर"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-[#E4DBCD] bg-white px-2.5 py-2 text-xs focus:border-[#9C7138] focus:outline-none"
              />
            </div>

            <textarea
              rows={2}
              placeholder="Write your enquiry in Hindi or English... / हिंदी या अंग्रेजी में लिखें..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border border-[#E4DBCD] bg-white px-2.5 py-2 text-xs focus:border-[#9C7138] focus:outline-none"
            />

            {/* Primary WhatsApp Redirect Button */}
            <a
              href={primaryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#1F7A4D] hover:bg-[#18603C] text-white px-4 py-3 text-xs uppercase tracking-[0.14em] font-semibold transition shadow-sm"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Send on WhatsApp (+91 9819957018)</span>
              <Send className="h-3.5 w-3.5" />
            </a>

            <div className="flex items-center justify-between text-[11px] text-[#66564B] pt-1 border-t border-[#E4DBCD]">
              <span>Need support? / सहायता:</span>
              <a
                href={supportHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono underline text-[#5A3928] hover:text-[#9C7138]"
              >
                +91 7559315089
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Floating WhatsApp Enquiry Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open WhatsApp Enquiry Chat"
        aria-expanded={open}
        className="min-h-[48px] inline-flex items-center gap-2.5 rounded-full bg-[#22160F] text-[#FAF7F2] pl-2.5 pr-4 py-2 text-xs uppercase tracking-[0.14em] font-medium shadow-xl border border-[#9C7138]/40 hover:bg-[#332218] transition"
      >
        <span className="h-8 w-8 rounded-full bg-[#25D366] text-[#111B21] flex items-center justify-center shrink-0">
          <WhatsAppIcon className="h-4.5 w-4.5" />
        </span>
        <span className="flex flex-col items-start leading-tight text-left">
          <span className="text-[11px] font-semibold tracking-[0.14em]">Enquiry Chat</span>
          <span className="text-[10px] text-[#D4AC6E] normal-case tracking-normal">
            WhatsApp • हिंदी / EN
          </span>
        </span>
      </button>
    </div>
  );
}
