export interface BranchConfig {
  id: "primary" | "secondary";
  label: string;
  name: string;
  address: string;
  city: string;
  hours: string;
  isConfigured: boolean;
  addressVerified: boolean;
  verificationNote?: string;
}

export interface ContactNumberConfig {
  id: "primary" | "secondary";
  label: string;
  role: string;
  rawNumber: string;
  displayNumber: string;
  e164Digits: string;
  whatsappEnabled: boolean;
}

const OFFICIAL_PRIMARY_NUMBER = "9819957018";
const OFFICIAL_SECONDARY_NUMBER = "7559315089";

function normalizeIndianDigits(raw: string | undefined, fallback: string): string {
  const source = (raw?.trim() || fallback).replace(/\D/g, "");
  if (source.length === 10) return `91${source}`;
  if (source.length === 12 && source.startsWith("91")) return source;
  return `91${fallback}`;
}

function formatDisplayNumber(e164Digits: string): string {
  const tenDigit = e164Digits.startsWith("91") ? e164Digits.slice(2) : e164Digits;
  return `+91 ${tenDigit}`;
}

export interface BusinessProfile {
  brandName: string;
  tagline: string;
  founderName: string;
  founderConfigured: boolean;
  managerName: string;
  managerConfigured: boolean;
  gstin: string;
  gstinConfigured: boolean;
  supportEmail: string;
  branches: BranchConfig[];
  contacts: ContactNumberConfig[];
}

export function getBusinessProfile(): BusinessProfile {
  const founder =
    process.env.NEXT_PUBLIC_FOUNDER_NAME?.trim() || "Chandrabhan Ramsamujh Chaurasiya";
  const manager =
    process.env.NEXT_PUBLIC_MANAGER_NAME?.trim() || "Chandrabhan Ramsamujh Chaurasiya";
  const gstin = process.env.NEXT_PUBLIC_BUSINESS_GSTIN?.trim();
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();

  const primaryAddr =
    process.env.NEXT_PUBLIC_PRIMARY_BRANCH_ADDRESS?.trim() ||
    "Opposite Tata Power House, Charkop Naka, Marve Road, Malad West";
  const primaryCity =
    process.env.NEXT_PUBLIC_PRIMARY_BRANCH_CITY?.trim() || "Mumbai, Maharashtra 400064";
  const secondaryAddr =
    process.env.NEXT_PUBLIC_SECONDARY_BRANCH_ADDRESS?.trim() ||
    "Ekta Nagar, Near Ganesh Nagar, Charkop, In Front of Abhyadaya Bank, Kandivali West";
  const secondaryCity =
    process.env.NEXT_PUBLIC_SECONDARY_BRANCH_CITY?.trim() || "Mumbai, Maharashtra 400067";
  const secondaryVerified =
    process.env.NEXT_PUBLIC_SECONDARY_BRANCH_VERIFIED?.trim() !== "false";

  const primaryE164 = normalizeIndianDigits(
    process.env.NEXT_PUBLIC_CONTACT_PRIMARY,
    OFFICIAL_PRIMARY_NUMBER,
  );
  const secondaryE164 = normalizeIndianDigits(
    process.env.NEXT_PUBLIC_CONTACT_SECONDARY_1,
    OFFICIAL_SECONDARY_NUMBER,
  );

  return {
    brandName: "Shiv Sagar Furniture",
    tagline: "15+ Years in Business (Est. 2011) • Malad West & Kandivali West, Mumbai",
    founderName: founder,
    founderConfigured: true,
    managerName: manager,
    managerConfigured: true,
    gstin: gstin || "Pending Business GSTIN",
    gstinConfigured: Boolean(gstin),
    supportEmail: supportEmail || "concierge@shivsagarfurniture.com",
    branches: [
      {
        id: "primary",
        label: "Primary Showroom & Workshop (Malad West)",
        name: "Shiv Sagar Furniture — Malad West (Charkop Naka)",
        address: primaryAddr,
        city: primaryCity,
        hours: "Mon–Sun: 10:00 AM – 9:00 PM",
        isConfigured: true,
        addressVerified: true,
      },
      {
        id: "secondary",
        label: "Secondary Showroom (Kandivali West)",
        name: "Shiv Sagar Furniture — Kandivali West (Charkop)",
        address: secondaryAddr,
        city: secondaryCity,
        hours: "Mon–Sun: 10:00 AM – 9:00 PM",
        isConfigured: true,
        addressVerified: secondaryVerified,
      },
    ],
    contacts: [
      {
        id: "primary",
        label: "Primary WhatsApp & Customer Enquiry",
        role: "Product Enquiries, General Enquiries & Orders",
        rawNumber: primaryE164.slice(2),
        displayNumber: formatDisplayNumber(primaryE164),
        e164Digits: primaryE164,
        whatsappEnabled: true,
      },
      {
        id: "secondary",
        label: "Secondary WhatsApp & Customer Support",
        role: "Alternative Support, Dispatch & Follow-ups",
        rawNumber: secondaryE164.slice(2),
        displayNumber: formatDisplayNumber(secondaryE164),
        e164Digits: secondaryE164,
        whatsappEnabled: true,
      },
    ],
  };
}
