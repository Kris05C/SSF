import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ShortlistProvider } from "@/components/shortlist/ShortlistProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BranchVisitBar } from "@/components/layout/BranchVisitBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { EnquiryChatWidget } from "@/components/whatsapp/EnquiryChatWidget";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#22160F",
};

export const metadata: Metadata = {
  title: {
    default: "Shiv Sagar Furniture | 15+ Years in Malad West & Kandivali West, Mumbai",
    template: "%s | Shiv Sagar Furniture",
  },
  description:
    "Shiv Sagar Furniture (Est. 2011) — 15+ years crafting solid teakwood & sheesham beds, sofas, sofa-cum-beds, dining tables, wardrobes, office chairs, and custom furniture in Malad West & Kandivali West, Mumbai.",
  keywords: [
    "Shiv Sagar Furniture",
    "Shiv Sagar Furniture Malad West",
    "Shiv Sagar Furniture Kandivali West",
    "Charkop furniture showroom",
    "solid teak furniture Mumbai",
    "sheesham wood furniture",
    "sofa cum bed Mumbai",
    "custom wooden furniture",
  ],
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Shiv Sagar Furniture",
  },
  openGraph: {
    title: "Shiv Sagar Furniture | Handcrafted Solid Teak & Bespoke Joinery",
    description:
      "Solid-wood furniture crafted to order in seasoned CP teak and North Indian sheesham.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-[#FAF7F2] text-[#22160F]">
        <ShortlistProvider>
          <Suspense fallback={<div className="h-28 border-b border-[#E4DBCD] bg-[#FAF7F2]" />}>
            <SiteHeader />
          </Suspense>
          <Suspense fallback={<div className="h-10 border-b border-[#E2D6C5] bg-[#F3ECE0]" />}>
            <BranchVisitBar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <EnquiryChatWidget />
        </ShortlistProvider>
      </body>
    </html>
  );
}
