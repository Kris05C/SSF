import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Compass, Ruler, Trees } from "lucide-react";
import { getCategories, getCategoryBySlug, getProducts } from "@/lib/catalog";
import { CATEGORY_EDITORIAL_BRIEFS } from "@/lib/editorial/categoryGuides";
import { ProductCard } from "@/components/catalog/ProductCard";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Collection Not Found" };
  return {
    title: category.name,
    description: category.description,
  };
}

async function CategoryDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const products = await getProducts({ categorySlug: slug });
  const brief = CATEGORY_EDITORIAL_BRIEFS[slug];

  return (
    <div>
      <section className="relative bg-[#22160F] text-[#FAF7F2] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={category.image_url}
            alt={category.name}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A100A]/90 via-[#1A100A]/65 to-transparent" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-4">
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#D4AC6E] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Collections
          </Link>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold">{category.name}</h1>
          <p className="text-base text-[#E5DDD0] max-w-2xl leading-relaxed">
            {category.description}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex items-center justify-between border-b border-[#E4DBCD] pb-4 text-xs uppercase tracking-[0.16em] text-[#66564B]">
          <span>
            {products.length} {products.length === 1 ? "Piece" : "Pieces"} in {category.name}
          </span>
          <Link href="/custom-orders" className="text-[#9C7138] hover:underline">
            Need custom sizing? Request Bespoke Build
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {brief && (
          <div className="mt-12 bg-white border border-[#E4DBCD] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#9C7138] font-semibold flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5" /> {category.name} Planning Notes
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#22160F]">
                {brief.headline}
              </h2>
              <p className="text-sm text-[#4A3D34] leading-relaxed">{brief.roomClearanceTip}</p>
              <p className="text-xs text-[#55473D] leading-relaxed flex items-start gap-2 bg-[#FAF7F2] border border-[#F2ECE2] p-3.5">
                <Trees className="h-4 w-4 text-[#9C7138] shrink-0 mt-0.5" />
                <span>{brief.timberPairing}</span>
              </p>
            </div>
            <div className="lg:col-span-5 bg-[#FAF7F2] border border-[#E4DBCD] p-5 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#5A3928] font-semibold flex items-center gap-1.5 border-b border-[#E4DBCD] pb-2.5">
                <Ruler className="h-3.5 w-3.5 text-[#9C7138]" /> Key Reference Sizes
              </p>
              <dl className="divide-y divide-[#E4DBCD] text-xs">
                {brief.keyDimensions.map((d) => (
                  <div key={d.label} className="py-2.5 flex justify-between gap-3">
                    <dt className="text-[#66564B]">{d.label}</dt>
                    <dd className="font-mono font-semibold text-[#22160F]">{d.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-[11px] text-[#66564B]">{brief.careSummary}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-sm text-[#66564B]">
          Loading collection pieces...
        </div>
      }
    >
      <CategoryDetailContent params={params} />
    </Suspense>
  );
}
