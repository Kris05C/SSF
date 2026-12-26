import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/catalog";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";

export const metadata: Metadata = {
  title: "Collections Catalog",
  description:
    "Browse Shiv Sagar Furniture's solid teakwood and sheesham collections across living, dining, bedroom, study, and bespoke storage.",
};

export default async function CollectionsPage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-3 border-b border-[#E4DBCD] pb-8">
        <p className="text-xs uppercase tracking-[0.26em] text-[#9C7138] font-medium">
          Shiv Sagar Catalog
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#22160F]">
          Solid-Wood Collections
        </h1>
        <p className="text-base text-[#66564B] max-w-2xl leading-relaxed">
          Explore our standard heirloom silhouettes. Every piece can be tailored in length, depth, timber species, or polish tone to harmonize with your architecture.
        </p>
      </div>

      <CatalogExplorer categories={categories} products={products} />
    </div>
  );
}
