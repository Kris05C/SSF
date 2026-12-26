import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChevronRight, Clock, Ruler, ShieldCheck, Trees } from "lucide-react";
import { getProductBySlug, getProducts, getRelatedProducts } from "@/lib/catalog";
import { getBusinessProfile } from "@/lib/config/business";
import { formatInr } from "@/lib/format";
import { ProductDetailActions } from "@/components/catalog/ProductDetailActions";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { ProductCard } from "@/components/catalog/ProductCard";
import { InquiryForm } from "@/components/forms/InquiryForm";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Piece Not Found" };
  return {
    title: product.name,
    description: `${product.subtitle}. Handcrafted in ${product.timber_species} (${product.dimensions_cm}).`,
  };
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product.category_id, product.id, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-20">
      <div className="space-y-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#66564B]">
          <Link href="/" className="hover:text-[#9C7138]">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/collections" className="hover:text-[#9C7138]">Collections</Link>
          {product.category_slug && (
            <>
              <ChevronRight className="h-3 w-3" />
              <Link href={`/collections/${product.category_slug}`} className="hover:text-[#9C7138]">
                {product.category_name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3 w-3" />
          <span className="text-[#22160F] font-medium">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Interactive Gallery */}
          <div className="lg:col-span-7">
            <ProductGallery
              name={product.name}
              images={[product.image_url, ...product.gallery_urls]}
            />
          </div>

          {/* Product Specification & Actions */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-[#9C7138]">
                <span>{product.category_name}</span>
                <span className="font-mono text-[#66564B]">{product.sku}</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#22160F]">
                {product.name}
              </h1>
              <p className="text-sm text-[#66564B] leading-relaxed">{product.subtitle}</p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-serif text-3xl font-semibold text-[#22160F]">
                {formatInr(product.price_inr)}
              </span>
              {product.compare_at_inr && product.compare_at_inr > product.price_inr && (
                <span className="text-base text-[#9B8B7E] line-through">
                  {formatInr(product.compare_at_inr)}
                </span>
              )}
              <span className="text-xs text-[#66564B]">(Indicative ex-workshop)</span>
            </div>

            <ProductDetailActions product={product} contacts={getBusinessProfile().contacts} />

            <p className="text-sm leading-relaxed text-[#4A3D34]">{product.description}</p>

            {/* Technical Specifications */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F2ECE2]/70 border border-[#E4DBCD] p-5 text-xs">
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 uppercase tracking-[0.14em] text-[#66564B]">
                  <Trees className="h-3.5 w-3.5 text-[#9C7138]" /> Timber Species
                </dt>
                <dd className="font-medium text-[#22160F]">{product.timber_species}</dd>
              </div>
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 uppercase tracking-[0.14em] text-[#66564B]">
                  <Ruler className="h-3.5 w-3.5 text-[#9C7138]" /> Dimensions (L × W × H)
                </dt>
                <dd className="font-mono font-medium text-[#22160F]">{product.dimensions_cm}</dd>
              </div>
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 uppercase tracking-[0.14em] text-[#66564B]">
                  <Clock className="h-3.5 w-3.5 text-[#9C7138]" /> Workshop Lead Time
                </dt>
                <dd className="font-medium text-[#22160F]">
                  {product.lead_time_weeks} weeks from confirmation
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="flex items-center gap-1.5 uppercase tracking-[0.14em] text-[#66564B]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#9C7138]" /> Custom Sizing
                </dt>
                <dd className="font-medium text-[#22160F] flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#385040]" />
                  {product.is_customizable ? "Available to order" : "Standard proportions"}
                </dd>
              </div>
            </dl>

            <div className="border border-[#E4DBCD] bg-white p-4 space-y-1.5">
              <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#5A3928]">
                Timber Care &amp; Maintenance
              </h2>
              <p className="text-xs leading-relaxed text-[#66564B]">{product.care_notes}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Product-specific Inquiry */}
      <section className="bg-[#EFE9DF] border border-[#E4DBCD] p-6 sm:p-10">
        <InquiryForm
          defaultType="quote"
          productId={product.id}
          productName={`${product.name} (${product.sku})`}
          defaultTimber={product.timber_species}
          defaultFinish={product.finish_options[0] ?? "Natural Satin Oil"}
          heading={`Inquire About ${product.name}`}
          subheading="Request custom dimensions, upholstery fabric options, trade pricing, or delivery estimates for your city."
        />
      </section>

      {related.length > 0 && (
        <section className="space-y-8">
          <div className="border-b border-[#E4DBCD] pb-4">
            <h2 className="font-serif text-3xl font-semibold text-[#22160F]">
              Companion Pieces from {product.category_name}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-sm text-[#66564B]">
          Loading furniture specifications...
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
