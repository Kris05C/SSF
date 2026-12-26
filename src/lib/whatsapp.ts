import { formatInr } from "@/lib/format";
import { getBusinessProfile, type ContactNumberConfig } from "@/lib/config/business";

export const ENQUIRY_WHATSAPP_DIGITS = "919819957018";
export const SUPPORT_WHATSAPP_DIGITS = "917559315089";

export type EnquiryLanguageMode = "bilingual" | "en" | "hi";

export function buildWhatsAppUrl(
  e164Digits: string | null | undefined,
  message: string,
): string | null {
  if (!e164Digits) return null;
  const digitsOnly = e164Digits.replace(/\D/g, "");
  if (digitsOnly.length < 10) return null;
  const normalized = digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildBilingualGeneralEnquiryMessage(params: {
  topic?: string;
  customerName?: string;
  city?: string;
  message?: string;
  language?: EnquiryLanguageMode;
} = {}): string {
  const mode = params.language ?? "bilingual";
  const lines: string[] = [];

  if (mode === "en") {
    lines.push("Namaste Shiv Sagar Furniture,");
    lines.push("I would like to enquire about your solid-wood furniture.");
    if (params.topic) lines.push(`Category / Topic: ${params.topic}`);
    if (params.customerName) lines.push(`Name: ${params.customerName}`);
    if (params.city) lines.push(`City: ${params.city}`);
    if (params.message) lines.push(`Enquiry: ${params.message}`);
    lines.push("Please share pricing, wood finish options, and delivery details.");
    return lines.join("\n");
  }

  if (mode === "hi") {
    lines.push("नमस्ते शिव सागर फर्नीचर,");
    lines.push("मुझे आपके सॉलिड-वुड फर्नीचर के बारे में जानकारी चाहिए।");
    if (params.topic) lines.push(`श्रेणी / विषय: ${params.topic}`);
    if (params.customerName) lines.push(`नाम: ${params.customerName}`);
    if (params.city) lines.push(`शहर: ${params.city}`);
    if (params.message) lines.push(`पूछताछ: ${params.message}`);
    lines.push("कृपया कीमत, वुड फिनिश और डिलीवरी की जानकारी साझा करें।");
    return lines.join("\n");
  }

  // Default: Bilingual English + Hindi in one message
  lines.push("Namaste Shiv Sagar Furniture | नमस्ते शिव सागर फर्नीचर");
  lines.push("");
  lines.push("I would like to enquire about your solid-wood furniture.");
  lines.push("मुझे आपके सॉलिड-वुड फर्नीचर के बारे में जानकारी चाहिए।");
  if (params.topic) {
    lines.push(`Topic / विषय: ${params.topic}`);
  }
  if (params.customerName) {
    lines.push(`Name / नाम: ${params.customerName}`);
  }
  if (params.city) {
    lines.push(`City / शहर: ${params.city}`);
  }
  if (params.message) {
    lines.push(`Message / संदेश: ${params.message}`);
  }
  lines.push("");
  lines.push(
    "Please share pricing, wood finish options & delivery details. / कृपया कीमत, वुड फिनिश और डिलीवरी की जानकारी दें।",
  );
  return lines.join("\n");
}

export function buildProductEnquiryMessage(params: {
  name: string;
  sku: string;
  priceInr: number;
  finish?: string;
  timber?: string;
  dimensionsCm?: string;
}): string {
  const lines = [
    "Namaste Shiv Sagar Furniture | नमस्ते शिव सागर फर्नीचर",
    "",
    `Product Enquiry / उत्पाद पूछताछ: ${params.name} (${params.sku})`,
    `Indicative Price / अनुमानित कीमत: ${formatInr(params.priceInr)}`,
  ];
  if (params.timber) lines.push(`Timber / लकड़ी: ${params.timber}`);
  if (params.finish) lines.push(`Preferred Finish / फिनिश: ${params.finish}`);
  if (params.dimensionsCm) lines.push(`Dimensions / साइज: ${params.dimensionsCm}`);
  lines.push("");
  lines.push(
    "Please share lead time, delivery details & custom sizing options. / कृपया डिलीवरी समय, शुल्क और कस्टम साइज की जानकारी दें।",
  );
  return lines.join("\n");
}

export function getWhatsAppContactsWithLinks(message: string): Array<
  ContactNumberConfig & { href: string }
> {
  const profile = getBusinessProfile();
  return profile.contacts.map((contact) => ({
    ...contact,
    href: buildWhatsAppUrl(contact.e164Digits, message)!,
  }));
}
