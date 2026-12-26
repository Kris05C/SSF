import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Droplets, Sun, Wind } from "lucide-react";
import { WoodCraft3DShowcase } from "@/components/three/WoodCraft3DShowcase";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Timber & Joinery Craftsmanship",
  description:
    "Inside Shiv Sagar Furniture's material standards: kiln-seasoned Central Provinces teak, North Indian sheesham, hand-woven cane, and mortise-and-tenon joinery.",
};

const TIMBERS = [
  {
    name: "Central Provinces (CP) Teak",
    origin: "Seasoned Heartwood • Golden Honey to Deep Amber",
    notes:
      "Prized across India for its high natural silica and oleoresin content, CP Teak resists termites, monsoon warping, and surface checking across generations.",
    bestFor: "Dining tables, heirloom beds, executive desks, outdoor-facing veranda seating.",
  },
  {
    name: "North Indian Sheesham (Indian Rosewood)",
    origin: "Kiln-Dried Heartwood • Dramatic Swirling Grain",
    notes:
      "Dense, hard-wearing, and deeply characterful, Sheesham showcases striking chocolate-brown and amber grain ribbons that mature richly with hand-rubbed oil.",
    bestFor: "Sculpted coffee tables, sideboards, storage credenzas, bedroom frames.",
  },
  {
    name: "Natural Woven Rattan Cane",
    origin: "Hand-Caned Double-Strand • Breathable Texture",
    notes:
      "Traditional hand-caned inserts allow airflow in warm Indian summers while softening solid timber geometry with tactile warmth.",
    bestFor: "Bed headboards, dining chair backs, lounge armchairs, ventilated media doors.",
  },
];

const STANDARDS = [
  "Seasoned solid teak and North Indian sheesham selected before milling",
  "Mortise-and-tenon and dovetail joinery engineered for daily durability",
  "Smooth hand-sanded surfaces in satin oil or low-sheen matte lacquer",
  "Solid brass hardware and reliable soft-close cabinetry fittings",
  "Pre-dispatch workshop inspection for alignment and finish consistency",
  "Clear craftsmanship and warranty terms confirmed on your order invoice",
];

export default function CraftsmanshipPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs uppercase tracking-[0.26em] text-[#A86A28] font-semibold">
            15+ Years of Material Provenance (Est. 2011)
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#2A1A11] leading-tight">
            Crafted Slowly from Honest Timber.
          </h1>
          <p className="text-base text-[#5E4B3E] leading-relaxed">
            For over 15 years across Malad West and Kandivali West under founder{" "}
            <strong className="text-[#2A1A11]">Chandrabhan Ramsamujh Chaurasiya</strong>, Shiv Sagar Furniture has earned lasting customer trust through steady joinery, honest timber grading, and attentive support—both in our Mumbai showrooms and across all online enquiries.
          </p>
        </div>
        <div className="lg:col-span-6 relative aspect-[4/3] overflow-hidden border border-[#E4DBCD]">
          <Image
            src="/images/craftsmanship-studio.jpg"
            alt="Master woodworking bench with mortise and tenon joint and hand planes"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      <section id="3d-studio" className="space-y-8">
        <SectionHeading
          eyebrow="3D Construction Study"
          title="Explore Solid-Wood Joinery in 3D"
          description="Drag to inspect the mortise-and-tenon pocket, dining apron geometry, and cane bed frame, or switch wood tones."
        />
        <WoodCraft3DShowcase />
      </section>

      <section className="space-y-8">
        <div className="border-b border-[#E4DBCD] pb-4">
          <h2 className="font-serif text-3xl font-semibold text-[#22160F]">
            Our Timber &amp; Material Library
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {TIMBERS.map((t) => (
            <div key={t.name} className="bg-white border border-[#E4DBCD] p-7 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#9C7138] font-medium">
                {t.origin}
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#22160F]">{t.name}</h3>
              <p className="text-sm text-[#55473D] leading-relaxed">{t.notes}</p>
              <div className="pt-3 border-t border-[#F2ECE2] text-xs text-[#66564B]">
                <span className="font-semibold text-[#22160F]">Ideal for:</span> {t.bestFor}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-8">
        <SectionHeading
          eyebrow="Seasonal Care Guide"
          title="Living With Solid Wood in Indian Climates"
          description="Natural solid timber responds subtly to humidity changes across monsoon and air-conditioned seasons. Simple care preserves its grain and finish."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E4DBCD] p-6 space-y-3">
            <Droplets className="h-5 w-5 text-[#9C7138]" />
            <h3 className="font-serif text-xl font-semibold text-[#22160F]">
              Monsoon Humidity Care
            </h3>
            <p className="text-xs leading-relaxed text-[#55473D]">
              Keep rooms gently ventilated during coastal or heavy monsoon weeks. Avoid pushing solid-wood wardrobes or sideboards flush against damp exterior walls—leave a 2–3 cm airflow gap.
            </p>
          </div>
          <div className="bg-white border border-[#E4DBCD] p-6 space-y-3">
            <Sun className="h-5 w-5 text-[#9C7138]" />
            <h3 className="font-serif text-xl font-semibold text-[#22160F]">
              Sunlight &amp; Heat Protection
            </h3>
            <p className="text-xs leading-relaxed text-[#55473D]">
              Prolonged direct afternoon sunlight can gradually lighten exposed teak or sheesham on one side. Use sheer curtains on west-facing windows and place coasters under hot tea or serving vessels.
            </p>
          </div>
          <div className="bg-white border border-[#E4DBCD] p-6 space-y-3">
            <Wind className="h-5 w-5 text-[#9C7138]" />
            <h3 className="font-serif text-xl font-semibold text-[#22160F]">
              Oil &amp; Cane Conditioning
            </h3>
            <p className="text-xs leading-relaxed text-[#55473D]">
              Wipe dust weekly with a dry soft cloth. Avoid harsh ammonia or silicone sprays; refresh hand-rubbed oiled surfaces every 6–12 months with a light coat of natural wood balm or beeswax.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#22160F] text-[#FAF7F2] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs uppercase tracking-[0.24em] text-[#D4AC6E]">
            Workshop Pledge
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium leading-tight">
            Core Workshop Joinery Standards
          </h2>
          <p className="text-sm text-[#D9CFC2] leading-relaxed">
            Every finished piece is inspected for structural stability and surface finish before dispatch.
          </p>
          <div className="pt-2">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 bg-[#9C7138] text-[#FAF7F2] px-6 py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#B28345] transition"
            >
              Browse Collections <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {STANDARDS.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 border border-[#3E2A1E] bg-[#2D1E15] p-4 text-xs leading-relaxed text-[#E5DDD0]"
            >
              <Check className="h-4 w-4 text-[#D4AC6E] shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
