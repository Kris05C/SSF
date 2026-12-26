"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Ruler } from "lucide-react";
import { formatInr } from "@/lib/format";
import { getFinishSwatch } from "@/lib/ui/swatches";
import type { Product } from "@/lib/types";
import { useShortlist } from "@/components/shortlist/ShortlistProvider";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useShortlist();
  const defaultFinish = product.finish_options[0] ?? "Natural Satin Oil";

  return (
    <article className="group flex flex-col bg-white border border-[#E4DBCD] overflow-hidden transition-all duration-300 hover:border-[#9C7138]/75 hover:shadow-[0_12px_32px_-12px_rgba(34,22,15,0.12)]">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE2]"
      >
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.is_featured && (
            <span className="bg-[#22160F]/90 text-[#FAF7F2] px-2.5 py-1 text-[10px] uppercase tracking-[0.16em]">
              Signature
            </span>
          )}
          {!product.in_stock && (
            <span className="bg-[#9C7138] text-[#FAF7F2] px-2.5 py-1 text-[10px] uppercase tracking-[0.16em]">
              Made to Order
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.15em] text-[#66564B]">
          <span>{product.category_name ?? "Collection"}</span>
          <span className="font-mono text-[10px] text-[#9C7138]">{product.sku}</span>
        </div>

        <div className="space-y-1">
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-serif text-xl font-semibold text-[#22160F] group-hover:text-[#9C7138] transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-[#66564B] line-clamp-2 leading-relaxed">
            {product.subtitle}
          </p>
        </div>

        <div className="pt-1 flex items-center gap-2 text-xs text-[#5A3928]">
          <Ruler className="h-3.5 w-3.5 text-[#9C7138] shrink-0" />
          <span className="font-mono text-[11px]">{product.dimensions_cm}</span>
          <span className="text-[#E4DBCD]">•</span>
          <span className="truncate">{product.timber_species}</span>
        </div>

        {/* Wood Finish Swatch Previews */}
        {product.finish_options.length > 0 && (
          <div className="flex items-center gap-2 pt-0.5">
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#66564B]">
              Finishes:
            </span>
            <div className="flex items-center gap-1.5">
              {product.finish_options.map((finish) => {
                const sw = getFinishSwatch(finish);
                return (
                  <span
                    key={finish}
                    title={finish}
                    className="h-3 w-3 rounded-full border border-black/15"
                    style={{
                      background: `linear-gradient(135deg, ${sw.hex} 0%, ${sw.grainHex} 100%)`,
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-auto pt-3 border-t border-[#F2ECE2] flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-lg font-semibold text-[#22160F]">
                {formatInr(product.price_inr)}
              </span>
              {product.compare_at_inr && product.compare_at_inr > product.price_inr && (
                <span className="text-xs text-[#9B8B7E] line-through">
                  {formatInr(product.compare_at_inr)}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#66564B]">
              Lead time: {product.lead_time_weeks} weeks
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              addItem({
                productId: product.id,
                sku: product.sku,
                slug: product.slug,
                name: product.name,
                priceInr: product.price_inr,
                timber: product.timber_species,
                finish: defaultFinish,
                quantity: 1,
                imageUrl: product.image_url,
              })
            }
            className="inline-flex items-center gap-1.5 border border-[#22160F] px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-[#22160F] hover:bg-[#22160F] hover:text-[#FAF7F2] transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
