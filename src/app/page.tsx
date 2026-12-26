import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Hammer, Layers, ShieldCheck } from "lucide-react";
import { getCategories, getFeaturedProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/catalog/ProductCard";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { BranchContactBand } from "@/components/whatsapp/BranchContactBand";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { WoodCraft3DShowcase } from "@/components/three/WoodCraft3DShowcase";
import { RoomProportionGuide } from "@/components/editorial/RoomProportionGuide";

const PILLARS = [
  {
    icon: Layers,
    title: "Seasoned Solid Timber",
    detail: "Crafted from seasoned Central Provinces teak and North Indian sheesham.",
  },
  {
    icon: Hammer,
    title: "Mortise & Tenon Joinery",
    detail: "Traditional interlocking joinery built to handle everyday residential use.",
  },
  {
    icon: Compass,
    title: "Made-to-Measure Proportions",
    detail: "Custom lengths, timber species, and finish options tailored to your room.",
  },
  {
    icon: ShieldCheck,
    title: "Workshop Craft Support",
    detail: "Clear lead times, transparent pricing, and invoice-backed warranty terms.",
  },
];

export default async function HomePage() {
  const [categories, featuredProducts] = await Promise.all([
    getCategories(),
    getFeaturedProducts(6),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    name: "Shiv Sagar Furniture",
    description:
      "Handcrafted solid teakwood and sheesham furniture—living, dining, bedroom, study, and bespoke architectural commissions.",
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
            className="object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1D1008]/92 via-[#1D1008]/68 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="ssf-hero-enter max-w-2xl space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 border border-[#E0B167]/40 bg-[#2A1A11]/75 backdrop-blur-xs px-3.5 py-1.5 rounded-full">
              <span className="h-2 w-2 rounded-full bg-[#E0B167]" aria-hidden="true" />
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#E0B167] font-medium">
                11 Years Serving Customers With Trust • Shiv Sagar Furniture
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] tracking-tight text-[#FBF8F3]">
              Architectural Solid Wood, Crafted to Outlast Trends.
            </h1>
            <p className="text-base sm:text-lg text-[#EAE0D2] leading-relaxed max-w-xl">
              Built on 11 years of customer trust and dependable craft—solid Central Provinces teak, North Indian sheesham, and hand-woven cane furniture tailored to your home.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/collections"
                className="inline-flex items-center gap-2.5 bg-[#A86A28] text-[#FBF8F3] px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#8E561D] transition shadow-sm"
              >
                Explore Collections <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/custom-orders"
                className="inline-flex items-center gap-2.5 border border-[#FBF8F3]/45 bg-[#2A1A11]/55 backdrop-blur-sm text-[#FBF8F3] px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:border-[#E0B167] hover:text-[#E0B167] transition"
              >
                Commission Custom Piece
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship Pillars */}
      <section className="border-b border-[#E2D6C5] bg-[#F3ECE0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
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

      {/* Signature Collections */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 space-y-10">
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
                  idx === 0 ? "aspect-[16/9] lg:aspect-[2/1]" : "aspect-[4/3]"
                }`}
              >
                <Image
                  src={category.image_url}
                  alt={category.name}
                  fill
                  sizes={idx === 0 ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 768px) 100vw, 33vw"}
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A100A]/85 via-[#1A100A]/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-[#FAF7F2] space-y-1.5">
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
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 space-y-10">
          <SectionHeading
            eyebrow="Workshop Highlights"
            title="Featured Solid-Wood Pieces"
            description="Select any piece below to inspect timber finish swatches, add to cart, or request custom room dimensions."
            actionHref="/collections"
            actionLabel="Full Catalog"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3D Joinery & Timber Studio */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 space-y-10">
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
      <section className="bg-[#EFE9DF]/70 border-y border-[#E4DBCD] py-20">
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
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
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
              11 Years of Service &amp; Trust
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2A1A11] leading-tight">
              Solid Timber, Traditional Joinery, Built to Order.
            </h2>
            <p className="text-base text-[#5E4B3E] leading-relaxed">
              Founded by <strong className="text-[#2A1A11]">Chandrabhan Ramsamujh Chaurasiya</strong>, Shiv Sagar Furniture has served customers for 11 years with dependable solid-wood craftsmanship, transparent pricing, and lasting trust. All online enquiries, custom consultations, and digital orders are personally overseen by our founder.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#E2D6C5]">
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1A11]">11+ Yrs</p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5E4B3E] mt-1">
                  Customer Service &amp; Trust
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1A11]">Teak &amp; Sheesham</p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5E4B3E] mt-1">
                  Primary Timber Species
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A1A11]">Custom Size</p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5E4B3E] mt-1">
                  Made-to-Order Joinery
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

      {/* Transparent Ordering Architecture */}
      <section className="bg-[#22160F] text-[#FAF7F2] py-16 border-y border-[#3E2A1E]">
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
              <span className="font-mono text-xs text-[#D4AC6E]">01 • SELECT &amp; CONFIGURE</span>
              <h3 className="font-serif text-2xl font-medium">Standard or Custom Size</h3>
              <p className="text-xs leading-relaxed text-[#D9CFC2]">
                Add standard pieces to your Cart, preview wood finish tones, or submit custom L × W × H proportions for bespoke joinery.
              </p>
            </div>
            <div className="border border-[#3E2A1E] bg-[#2B1C13] p-6 space-y-2.5">
              <span className="font-mono text-xs text-[#D4AC6E]">02 • FLEXIBLE PAYMENT</span>
              <h3 className="font-serif text-2xl font-medium">UPI, Card or 20% COD Advance</h3>
              <p className="text-xs leading-relaxed text-[#D9CFC2]">
                Pay 100% via UPI/Card, or pay 20% advance online and the remaining 80% balance upon delivery with transparent receipt tracking.
              </p>
            </div>
            <div className="border border-[#3E2A1E] bg-[#2B1C13] p-6 space-y-2.5">
              <span className="font-mono text-xs text-[#D4AC6E]">03 • DIRECT CONCIERGE</span>
              <h3 className="font-serif text-2xl font-medium">WhatsApp &amp; Order Portal</h3>
              <p className="text-xs leading-relaxed text-[#D9CFC2]">
                Track every order securely in My Orders, or chat directly on +91 9819957018 (Enquiry) and +91 7559315089 (Support).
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

      {/* Direct Commission & Trade Desk */}
      <section className="bg-[#EFE9DF] border-t border-[#E4DBCD] py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.26em] text-[#9C7138] font-medium">
              Direct Atelier Consultation
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#22160F]">
              Planning a Residence or Architectural Project?
            </h2>
          </div>
          <InquiryForm />
        </div>
      </section>
    </div>
  );
}
