"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "@/components/catalog/ProductCard";

interface CatalogExplorerProps {
  categories: Category[];
  products: Product[];
  initialCategorySlug?: string;
}

export function CatalogExplorer({
  categories,
  products,
  initialCategorySlug = "all",
}: CatalogExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [selectedTimber, setSelectedTimber] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">("featured");

  const timberOptions = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.timber_species.toLowerCase().includes("teak")) set.add("Teak");
      if (p.timber_species.toLowerCase().includes("sheesham")) set.add("Sheesham");
      if (p.timber_species.toLowerCase().includes("cane")) set.add("Cane");
    });
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== "all" && p.category_slug !== selectedCategory) return false;
      if (
        selectedTimber !== "all" &&
        !p.timber_species.toLowerCase().includes(selectedTimber.toLowerCase())
      ) {
        return false;
      }
      if (inStockOnly && !p.in_stock) return false;
      if (
        q &&
        !`${p.name} ${p.subtitle} ${p.sku} ${p.timber_species} ${p.category_name ?? ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price_inr - b.price_inr);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price_inr - a.price_inr);
    }
    return [...list].sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
  }, [products, selectedCategory, selectedTimber, searchQuery, inStockOnly, sortBy]);

  const hasActiveFilters =
    selectedCategory !== "all" ||
    selectedTimber !== "all" ||
    searchQuery.trim() !== "" ||
    inStockOnly;

  return (
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="bg-white border border-[#E4DBCD] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-[#66564B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by piece, SKU, or timber (e.g. Teak, Sofa)..."
              className="w-full border border-[#E4DBCD] bg-[#FAF7F2]/60 pl-10 pr-4 py-2.5 text-sm focus:border-[#9C7138] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 text-xs text-[#66564B]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#9C7138]" />
              <span>Timber:</span>
              <select
                value={selectedTimber}
                onChange={(e) => setSelectedTimber(e.target.value)}
                className="border border-[#E4DBCD] bg-[#FAF7F2] px-3 py-2 text-xs text-[#22160F] focus:border-[#9C7138] focus:outline-none"
              >
                <option value="all">All Timbers</option>
                {timberOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "price_asc" | "price_desc")
              }
              aria-label="Sort products"
              className="border border-[#E4DBCD] bg-[#FAF7F2] px-3 py-2 text-xs text-[#22160F] focus:border-[#9C7138] focus:outline-none"
            >
              <option value="featured">Sort: Signature First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <label className="inline-flex items-center gap-2 text-xs text-[#22160F] cursor-pointer px-2">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#9C7138]"
              />
              Ready to Dispatch
            </label>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F2ECE2]">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] border transition ${
              selectedCategory === "all"
                ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                : "border-[#E4DBCD] bg-[#FAF7F2] text-[#66564B] hover:border-[#9C7138]"
            }`}
          >
            All Collections ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] border transition ${
                selectedCategory === cat.slug
                  ? "border-[#22160F] bg-[#22160F] text-[#FAF7F2]"
                  : "border-[#E4DBCD] bg-[#FAF7F2] text-[#66564B] hover:border-[#9C7138]"
              }`}
            >
              {cat.name}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedTimber("all");
                setSearchQuery("");
                setInStockOnly(false);
              }}
              className="ml-auto inline-flex items-center gap-1 text-xs text-[#9C7138] hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#66564B]">
        <span>
          Showing {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
        </span>
        <span>All prices indicative ex-workshop INR</span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E4DBCD] p-12 text-center space-y-3">
          <p className="font-serif text-2xl text-[#22160F]">No matching pieces found</p>
          <p className="text-sm text-[#66564B]">
            Try clearing a filter, or commission a custom piece built to your exact drawings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
