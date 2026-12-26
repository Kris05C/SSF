import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Compass,
  Hammer,
  Layers,
  ShieldCheck,
  Sofa,
  Briefcase,
} from "lucide-react";
import { getCategories, getFeaturedProducts } from "@/lib/catalog";
import { listFeaturedTestimonials } from "@/lib/reviews";
import { ProductCard } from "@/components/catalog/ProductCard";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { BranchContactBand } from "@/components/whatsapp/BranchContactBand";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { WoodCraft3DShowcase } from "@/components/three/WoodCraft3DShowcase";
import { RoomProportionGuide } from "@/components/editorial/RoomProportionGuide";
import { ClientTestimonials } from "@/components/editorial/ClientTestimonials";
import { AppointmentBookingForm } from "@/components/booking/AppointmentBookingForm";

const PILLARS = [
  {
    icon: Layers,
    title: "Seasoned Solid Timber",
    detail: "Crafted from seasoned Central Provinces teak and North Indian sheesham.",
  },
  {
    icon: Hammer,
    title: "Mortise & Tenon Joinery",
    detail: "Traditional interlocking joinery built to handle everyday residential & office use.",
  },
  {
    icon: Compass,
    title: "Custom Carpets & Sizes",
    detail: "Custom lengths, hydraulic beds, wardrobes, and finishes tailored to your flat.",
  },
  {
    icon: ShieldCheck,
    title: "15+ Years Mumbai Trust",
    detail: "Serving Malad West, Kandivali West & Mumbai since ~2011 with invoice-backed terms.",
  },
];

const SPECIALTIES = [
  {
    icon: BedDouble,
    title: "Beds & Hydraulic Storage",
    desc: "King, queen & single solid-wood beds with optional soft-lift box storage.",
    href: "/collections/bedroom-sanctuary",
  },
  {
    icon: Sofa,
    title: "Sofas & Sofa-Cum-Beds",
    desc: "3-seaters, L-sectionals, and space-saving convertible sofa-cum-beds.",
    href: "/collections/living-room",
  },
  {
    icon: Briefcase,
    title: "Office Desks & Chairs",
    desc: "Executive teak desks, wooden chairs, steel & ergonomic office seating.",
    href: "/collections/study-office",
  },
  {
    icon: Layers,
    title: "Wardrobes, Dining & Custom",
    desc: "Cupboards, 6–8 seater dining tables, mandirs & made-to-measure woodwork.",
    href: "/collections/bespoke-storage",
  },
];

export default async function HomePage() {
  const [categories, featuredProducts, testimonials] = await Promise.all([
    getCategories(),
    getFeaturedProducts(6),
    listFeaturedTestimonials(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    name: "Shiv Sagar Furniture",
    description:
      "15+ years in business across Malad West and Kandivali West, Mumbai. Solid teak & sheesham beds, sofas, sofa-cum-beds, dining tables, wardrobes, office chairs, and custom carpentry.",
    address: [
      {
        "@type": "PostalAddress",
        streetAddress: "Opposite Tata Power House, Charkop Naka, Marve Road, Malad West",
        addressLocality: "Mumbai",
        addressRegion: "MH",
        postalCode: "400064",
        addressCountry: "IN",
      },
      {
        "@type": "PostalAddress",
        streetAddress:
          "Ekta Nagar, Near Ganesh Nagar, Charkop, In Front of Abhyadaya Bank, Kandivali West",
        addressLocality: "Mumbai",
        addressRegion: "MH",
        postalCode: "400067",
        addressCountry: "IN",
      },
    ],
    telephone: "+91-9819957018",
    priceRange: "₹₹₹",
  };

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Editorial Hero */}
      <section className="relative overflow-hidden bg-[#2A1A11] text-[#FBF8F3]">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-living.jpg"
            alt="Shiv Sagar Furniture sunlit solid teak living room collection"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A0E07]/95 via-[#1D1008]/75 to-[#1D1008]/35" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
          <div className="ssf-hero-enter max-w-2xl space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 border border-[#E0B167]/45 bg-[#2A1A11]/80 backdrop-blur-xs px-3.5 py-1.5 rounded-full">
              <span className="h-2 w-2 rounded-full bg-[#E0B167]" aria-hidden="true" />
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#E0B167] font-medium">
                15+ Years in Business • Malad West &amp; Kandivali West, Mumbai
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] tracking-tight text-[#FBF8F3]">
              Architectural Solid Wood, Crafted for Mumbai Homes &amp; Offices.
            </h1>
            <p className="text-sm sm:text-lg text-[#EAE0D2] leading-relaxed max-w-xl">
              Over 15 years of neighbourhood craftsmanship and dependable joinery—solid CP teak beds, sofas, sofa-cum-beds, dining tables, wardrobes, office seating, and bespoke woodwork built to your exact room proportions.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-2">
              <Link
                href="/collections"
                className="inline-flex items-center justify-center gap-2.5 bg-[#A86A28] text-[#FBF8F3] px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#8E561D] transition shadow-sm"
              >
                Explore Collections <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/custom-orders#home-measurement"
                className="inline-flex items-center justify-center gap-2.5 border border-[#FBF8F3]/45 bg-[#2A1A11]/65 backdrop-blur-sm text-[#FBF8F3] px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:border-[#E0B167] hover:text-[#E0B167] transition"
              >
                <Calendar className="h-4 w-4 text-[#E0B167]" /> Book Home Measurement
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship Pillars */}
      <section className="border-b border-[#E2D6C5] bg-[#F3ECE0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-9 sm:py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex items-start gap-3.5">
                <div className="rounded border border-[#9C7138]/30 bg-white p-2.5 text-[#9C7138] shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-serif text-lg font-semibold text-[#22160F]">
                    {pillar.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#66564B]">{pillar.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Home & Commercial Specialty Strip */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16 pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SPECIALTIES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group bg-white border border-[#E2D6C5] p-5 flex items-start gap-3.5 hover:border-[#A86A28] transition shadow-xs"
              >
                <div className="rounded bg-[#F3ECE0] p-2.5 text-[#A86A28] shrink-0 group-hover:bg-[#2A1A11] group-hover:text-[#E0B167] transition">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h3 className="font-serif text-lg font-semibold text-[#2A1A11] group-hover:text-[#A86A28] transition">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5E4B3E] leading-relaxed">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Signature Collections */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
        <SectionHeading
          eyebrow="Curated Rooms"
          title="Signature Collections"
          actionHref="/collections"
          actionLabel="View All Pieces"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, idx) => (
            <Tilt3D
              key={category.id}
              maxTiltDeg={4}
              className={idx === 0 ? "md:col-span-2 lg:col-span-2" : ""}
            >
              <Link
                href={`/collections/${category.slug}`}
                className={`group relative block overflow-hidden border border-[#E4DBCD] bg-white h-full ${
                  idx === 0 ? "aspect-[16/10] sm:aspect-[16/9] lg:aspect-[2/1]" : "aspect-[4/3]"
                }`}
              >
                <Image
                  src={category.image_url}
                  alt={category.name}
                  fill
                  sizes={
                    idx === 0
                      ? "(max-width: 1024px) 100vw, 66vw"
                      : "(max-width: 768px) 100vw, 33vw"
                  }
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A100A]/85 via-[#1A100A]/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 text-[#FAF7F2] space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#D4AC6E]">
                    <span>{category.product_count ?? 0} Pieces</span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Explore <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-medium">
                    {category.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#E5DDD0] max-w-md line-clamp-2">
                    {category.tagline}
                  </p>
                </div>
              </Link>
            </Tilt3D>
          ))}
        </div>
      </section>

      {/* Featured Heirloom Pieces */}
      <section className="bg-[#F2ECE2]/60 border-y border-[#E4DBCD]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
          <SectionHeading
            eyebrow="Workshop Highlights"
            title="Featured Solid-Wood & Home Pieces"
            description="Inspect wood finish swatches, add directly to cart for UPI/Card or 20% COD Advance checkout, or request custom flat dimensions."
            actionHref="/collections"
            actionLabel="Full Catalog"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3D Joinery & Timber Studio */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
        <RevealOnScroll>
          <SectionHeading
            eyebrow="Interactive 3D Joinery Studio"
            title="Inspect Solid-Wood Structure in 3D"
            description="Drag to rotate our mortise-and-tenon joint, dining frame, and cane platform bed in 3D space—and explode the joinery to see how every piece locks together."
            actionHref="/craftsmanship"
            actionLabel="Material & Care Guide"
          />
        </RevealOnScroll>
        <RevealOnScroll delayMs={80}>
          <WoodCraft3DShowcase />
        </RevealOnScroll>
      </section>

      {/* Architectural Room Proportion Guide */}
      <section className="bg-[#EFE9DF]/70 border-y border-[#E4DBCD] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <RevealOnScroll>
            <SectionHeading
              eyebrow="Interior Planning Journal"
              title="Room-by-Room Proportions & Timber Guide"
              description="Practical clearance benchmarks, Indian mattress dimensions, and timber pairings across all five Shiv Sagar Furniture collections."
              actionHref="/custom-orders"
              actionLabel="Custom Size Brief"
            />
          </RevealOnScroll>
          <RevealOnScroll delayMs={80}>
            <RoomProportionGuide />
          </RevealOnScroll>
        </div>
      </section>

      {/* Workshop Heritage Split */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 relative aspect-[4/3] overflow-hidden border border-[#E4DBCD]">
            <Image
              src="/images/craftsmanship-studio.jpg"
              alt="Shiv Sagar Furniture master joinery workbench with seasoned teak mortise and tenon joint"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs uppercase tracking-[0.26em] text-[#A86A28] font-semibold">
              15+ Years in Business (Est. 2011)
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2A1A11] leading-tight">
              Solid Timber, Traditional Joinery, Built to Order in Mumbai.
            </h2>
            <p className="text-sm sm:text-base text-[#5E4B3E] leading-relaxed">
              Founded by <strong className="text-[#2A1A11]">Chandrabhan Ramsamujh Chaurasiya</strong>, Shiv Sagar Furniture has served Malad West, Kandivali West, and greater Mumbai for over 15 years with honest timber guidance, transparent pricing, and custom carpentry. Every online enquiry, home measurement, and digital order is overseen directly by our desk.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#E2D6C5]">
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1A11]">15+ Yrs</p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5E4B3E] mt-1">
                  Serving Mumbai (Est. 2011)
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1A11]">2 Branches</p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5E4B3E] mt-1">
                  Malad W &amp; Kandivali W
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1A11]">Custom Size</p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5E4B3E] mt-1">
                  Home &amp; Office Woodwork
                </p>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/craftsmanship"
                className="inline-flex items-center gap-2 border border-[#22160F] px-6 py-3 text-xs uppercase tracking-[0.18em] text-[#22160F] hover:bg-[#22160F] hover:text-[#FAF7F2] transition"
              >
                Explore Timber &amp; Joinery Guide <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Client Testimonials (Mumbai Western Suburbs) */}
      <section className="bg-[#F3ECE0] border-t border-[#E2D6C5] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Neighbourhood Trust"
            title="Stories from Malad & Kandivali Homes"
            description="Families, clinics, and studios across Mumbai's western suburbs who furnished their spaces with Shiv Sagar Furniture."
            actionHref="/contact#book-visit"
            actionLabel="Book Showroom Visit"
          />
          <ClientTestimonials testimonials={testimonials} />
        </div>
      </section>

      {/* Transparent Ordering Architecture */}
      <section className="bg-[#22160F] text-[#FAF7F2] py-14 sm:py-16 border-y border-[#3E2A1E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#3E2A1E] pb-6">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.24em] text-[#D4AC6E] font-medium">
                Seamless Ordering System
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium">
                Standard Checkout or Bespoke Quote—Your Choice
              </h2>
            </div>
            <Link
              href="/custom-orders"
              className="text-xs uppercase tracking-[0.18em] text-[#D4AC6E] hover:text-white inline-flex items-center gap-1.5"
            >
              Open Bespoke Studio <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-[#3E2A1E] bg-[#2B1C13] p-6 space-y-2.5">
              <span className="font-mono text-xs text-[#D4AC6E]">01 • SELECT &amp; MEASURE</span>
              <h3 className="font-serif text-2xl font-medium">Standard or Custom Size</h3>
              <p className="text-xs leading-relaxed text-[#D9CFC2]">
                Order directly from our catalog, preview finish tones in 3D, or book a craftsman home measurement visit in Malad, Kandivali &amp; Mumbai.
              </p>
            </div>
            <div className="border border-[#3E2A1E] bg-[#2B1C13] p-6 space-y-2.5">
              <span className="font-mono text-xs text-[#D4AC6E]">02 • FLEXIBLE PAYMENT</span>
              <h3 className="font-serif text-2xl font-medium">UPI, Card or 20% COD Advance</h3>
              <p className="text-xs leading-relaxed text-[#D9CFC2]">
                Pay 100% via UPI/Card, or pay 20% advance online and the remaining 80% balance upon delivery with transparent milestone tracking.
              </p>
            </div>
            <div className="border border-[#3E2A1E] bg-[#2B1C13] p-6 space-y-2.5">
              <span className="font-mono text-xs text-[#D4AC6E]">03 • DIRECT CONCIERGE</span>
              <h3 className="font-serif text-2xl font-medium">WhatsApp &amp; Client Portal</h3>
              <p className="text-xs leading-relaxed text-[#D9CFC2]">
                Track every workshop milestone in My Orders, or chat directly on +91 9819957018 (Enquiry) and +91 7559315089 (Support).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Branches & Official WhatsApp Desk */}
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#66564B]">
            Loading showrooms...
          </div>
        }
      >
        <BranchContactBand />
      </Suspense>

      {/* Client Appointment & Custom Brief */}
      <section className="bg-[#EFE9DF] border-t border-[#E4DBCD] py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
          <AppointmentBookingForm defaultService="showroom_visit" />

          <div className="space-y-6">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <p className="text-xs uppercase tracking-[0.26em] text-[#9C7138] font-medium">
                Direct Atelier Consultation
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#22160F]">
                Planning a Residence or Office Project?
              </h2>
            </div>
            <InquiryForm />
          </div>
        </div>
      </section>
    </div>
  );
}
