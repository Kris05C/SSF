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

  const primaryAddr = process.env.NEXT_PUBLIC_PRIMARY_BRANCH_ADDRESS?.trim();
  const primaryCity = process.env.NEXT_PUBLIC_PRIMARY_BRANCH_CITY?.trim();
  const secondaryAddr = process.env.NEXT_PUBLIC_SECONDARY_BRANCH_ADDRESS?.trim();
  const secondaryCity = process.env.NEXT_PUBLIC_SECONDARY_BRANCH_CITY?.trim();
  const secondaryVerified = process.env.NEXT_PUBLIC_SECONDARY_BRANCH_VERIFIED === "true";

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
    tagline: "11 Years of Trusted Solid-Wood Craftsmanship & Bespoke Joinery",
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
        label: "Primary Showroom & Workshop",
        name: "Shiv Sagar Furniture — Flagship Branch",
        address: primaryAddr || "Primary showroom street address pending owner confirmation",
        city: primaryCity || "City pending confirmation",
        hours: "Mon–Sun: 10:30 AM – 8:30 PM",
        isConfigured: Boolean(primaryAddr),
        addressVerified: Boolean(primaryAddr),
      },
      {
        id: "secondary",
        label: "Secondary Branch",
        name: "Shiv Sagar Furniture — Branch II",
        address: secondaryAddr || "Secondary branch address pending owner verification",
        city: secondaryCity || "City pending verification",
        hours: "Mon–Sun: 10:30 AM – 8:30 PM",
        isConfigured: Boolean(secondaryAddr),
        addressVerified: secondaryVerified,
        verificationNote: secondaryVerified
          ? undefined
          : "Marked for address verification before public launch",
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
