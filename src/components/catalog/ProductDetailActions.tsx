"use client";

import { useState } from "react";
import { Check, ClipboardList, Minus, Plus } from "lucide-react";
import type { ContactNumberConfig } from "@/lib/config/business";
import { getFinishSwatch } from "@/lib/ui/swatches";
import type { Product } from "@/lib/types";
import { useShortlist } from "@/components/shortlist/ShortlistProvider";
import { WhatsAppProductButton } from "@/components/whatsapp/WhatsAppProductButton";

export function ProductDetailActions({
  product,
  contacts,
}: {
  product: Product;
  contacts: ContactNumberConfig[];
}) {
  const { addItem } = useShortlist();
  const [selectedFinish, setSelectedFinish] = useState(
    product.finish_options[0] ?? "Natural Satin Oil",
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  function handleAdd() {
    addItem({
      productId: product.id,
      sku: product.sku,
      slug: product.slug,
      name: product.name,
      priceInr: product.price_inr,
      timber: product.timber_species,
      finish: selectedFinish,
      quantity,
      imageUrl: product.image_url,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  }

  const activeSwatch = getFinishSwatch(selectedFinish);

  return (
    <div className="space-y-5 border-y border-[#E4DBCD] py-6">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs uppercase tracking-[0.16em] text-[#66564B] font-medium">
            Select Wood Finish:{" "}
            <span className="text-[#22160F] font-semibold">{selectedFinish}</span>
          </p>
          <span className="text-[11px] text-[#66564B]">{activeSwatch.description}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {product.finish_options.map((finish) => {
            const sw = getFinishSwatch(finish);
            const active = selectedFinish === finish;
            return (
              <button
                key={finish}
                type="button"
                onClick={() => setSelectedFinish(finish)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs border transition ${
                  active
                    ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                    : "border-[#E4DBCD] bg-white text-[#22160F] hover:border-[#9C7138]"
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-white/40 shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${sw.hex} 0%, ${sw.grainHex} 100%)`,
                  }}
                  aria-hidden="true"
                />
                <span>{finish}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="inline-flex items-center border border-[#E4DBCD] bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3.5 py-3 text-[#66564B] hover:text-[#22160F]"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="px-4 font-mono text-sm">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            className="px-3.5 py-3 text-[#66564B] hover:text-[#22160F]"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 inline-flex items-center justify-center gap-2.5 bg-[#22160F] text-[#FAF7F2] px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#5A3928] transition"
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4 text-[#D4AC6E]" /> Added to Cart / Shortlist
            </>
          ) : (
            <>
              <ClipboardList className="h-4 w-4" /> Add to Cart / Shortlist
            </>
          )}
        </button>
      </div>

      <WhatsAppProductButton
        productName={product.name}
        sku={product.sku}
        priceInr={product.price_inr}
        timber={product.timber_species}
        finish={selectedFinish}
        dimensionsCm={product.dimensions_cm}
        contacts={contacts}
      />
    </div>
  );
}
