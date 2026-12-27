import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "./db";
import { formatInr, safeJsonArray, slugify } from "./format";
import {
  clearSupabaseBackoff,
  markSupabaseUnavailableTemporarily,
} from "./supabase/config";
import {
  createSupabaseAdminClient,
  createSupabasePublicClient,
} from "./supabase/server";
import type { Category, Inquiry, InquiryStatus, InquiryType, Product } from "./types";

function mapCategory(row: Record<string, unknown>): Category {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline),
    description: String(row.description),
    image_url: String(row.image_url),
    sort_order: Number(row.sort_order ?? 0),
    product_count: row.product_count !== undefined ? Number(row.product_count) : undefined,
  };
}

function mapProduct(row: Record<string, unknown>): Product {
  const catRel = row.categories as Record<string, unknown> | undefined;
  return {
    id: Number(row.id),
    sku: String(row.sku),
    slug: String(row.slug),
    category_id: Number(row.category_id),
    category_name: row.category_name
      ? String(row.category_name)
      : catRel?.name
        ? String(catRel.name)
        : undefined,
    category_slug: row.category_slug
      ? String(row.category_slug)
      : catRel?.slug
        ? String(catRel.slug)
        : undefined,
    name: String(row.name),
    subtitle: String(row.subtitle),
    description: String(row.description),
    timber_species: String(row.timber_species),
    finish_options: safeJsonArray(row.finish_options, ["Natural Satin Oil"]),
    dimensions_cm: String(row.dimensions_cm),
    price_inr: Number(row.price_inr),
    compare_at_inr:
      row.compare_at_inr !== null && row.compare_at_inr !== undefined
        ? Number(row.compare_at_inr)
        : null,
    lead_time_weeks: Number(row.lead_time_weeks ?? 4),
    in_stock: Boolean(typeof row.in_stock === "boolean" ? row.in_stock : Number(row.in_stock ?? 1)),
    is_featured: Boolean(
      typeof row.is_featured === "boolean" ? row.is_featured : Number(row.is_featured ?? 0),
    ),
    is_customizable: Boolean(
      typeof row.is_customizable === "boolean"
        ? row.is_customizable
        : Number(row.is_customizable ?? 1),
    ),
    image_url: String(row.image_url),
    gallery_urls: safeJsonArray(row.gallery_urls, [String(row.image_url)]),
    care_notes: String(row.care_notes),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapInquiry(row: Record<string, unknown>): Inquiry {
  return {
    id: Number(row.id),
    reference_code: String(row.reference_code),
    inquiry_type: String(row.inquiry_type) as InquiryType,
    customer_name: String(row.customer_name),
    customer_email: String(row.customer_email),
    customer_phone: String(row.customer_phone),
    city: String(row.city),
    product_id:
      row.product_id !== null && row.product_id !== undefined ? Number(row.product_id) : null,
    product_name: row.product_name ? String(row.product_name) : null,
    preferred_timber: row.preferred_timber ? String(row.preferred_timber) : null,
    preferred_finish: row.preferred_finish ? String(row.preferred_finish) : null,
    dimensions_note: row.dimensions_note ? String(row.dimensions_note) : null,
    budget_band: row.budget_band ? String(row.budget_band) : null,
    quantity: Number(row.quantity ?? 1),
    message: String(row.message),
    status: String(row.status) as InquiryStatus,
    created_at: String(row.created_at ?? ""),
  };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const supabase = createSupabaseAdminClient() ?? createSupabasePublicClient();
  if (supabase) {
    const [{ data: cats, error: catErr }, { data: prods }] = await Promise.all([
      supabase.from("categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("products").select("category_id"),
    ]);
    if (!catErr && cats && cats.length > 0) {
      clearSupabaseBackoff();
      const counts = new Map<number, number>();
      for (const p of prods ?? []) {
        const cid = Number(p.category_id);
        counts.set(cid, (counts.get(cid) ?? 0) + 1);
      }
      return cats.map((c) =>
        mapCategory({ ...c, product_count: counts.get(Number(c.id)) ?? 0 }),
      );
    }
    markSupabaseUnavailableTemporarily();
  }

  const db = getDb();
  const rows = db
    .prepare(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.id ASC
    `)
    .all();

  return rows.map(mapCategory);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export interface ProductFilterOptions {
  categorySlug?: string;
  timber?: string;
  search?: string;
  inStockOnly?: boolean;
  sort?: "featured" | "price_asc" | "price_desc" | "newest";
}

export async function getProducts(filters: ProductFilterOptions = {}): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const supabase = createSupabaseAdminClient() ?? createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*, categories(name, slug)")
      .order("is_featured", { ascending: false })
      .order("id", { ascending: true });

    if (!error && data && data.length > 0) {
      clearSupabaseBackoff();
      let items = data.map(mapProduct);
      if (filters.categorySlug && filters.categorySlug !== "all") {
        items = items.filter((p) => p.category_slug === filters.categorySlug);
      }
      if (filters.timber && filters.timber !== "all") {
        const t = filters.timber.toLowerCase();
        items = items.filter((p) => p.timber_species.toLowerCase().includes(t));
      }
      if (filters.search && filters.search.trim()) {
        const q = filters.search.trim().toLowerCase();
        items = items.filter((p) =>
          `${p.name} ${p.subtitle} ${p.sku} ${p.timber_species}`.toLowerCase().includes(q),
        );
      }
      if (filters.inStockOnly) {
        items = items.filter((p) => p.in_stock);
      }
      if (filters.sort === "price_asc") items.sort((a, b) => a.price_inr - b.price_inr);
      if (filters.sort === "price_desc") items.sort((a, b) => b.price_inr - a.price_inr);
      if (filters.sort === "newest") items.sort((a, b) => b.id - a.id);
      return items;
    }
    markSupabaseUnavailableTemporarily();
  }

  const db = getDb();
  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (filters.categorySlug && filters.categorySlug !== "all") {
    conditions.push("c.slug = ?");
    params.push(filters.categorySlug);
  }
  if (filters.timber && filters.timber !== "all") {
    conditions.push("LOWER(p.timber_species) LIKE ?");
    params.push(`%${filters.timber.toLowerCase()}%`);
  }
  if (filters.search && filters.search.trim()) {
    const q = `%${filters.search.trim().toLowerCase()}%`;
    conditions.push(
      "(LOWER(p.name) LIKE ? OR LOWER(p.subtitle) LIKE ? OR LOWER(p.sku) LIKE ? OR LOWER(p.timber_species) LIKE ?)",
    );
    params.push(q, q, q, q);
  }
  if (filters.inStockOnly) {
    conditions.push("p.in_stock = 1");
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderClause = "ORDER BY p.is_featured DESC, p.id ASC";
  if (filters.sort === "price_asc") orderClause = "ORDER BY p.price_inr ASC";
  if (filters.sort === "price_desc") orderClause = "ORDER BY p.price_inr DESC";
  if (filters.sort === "newest") orderClause = "ORDER BY p.created_at DESC, p.id DESC";

  const rows = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${whereClause}
      ${orderClause}
    `)
    .all(...params);

  return rows.map(mapProduct);
}

export async function getFeaturedProducts(limit = 6): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const all = await getProducts();
  return all.filter((p) => p.is_featured).slice(0, limit);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const all = await getProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProducts(
  categoryId: number,
  excludeProductId: number,
  limit = 3,
): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const all = await getProducts();
  return all
    .filter((p) => p.category_id === categoryId && p.id !== excludeProductId)
    .slice(0, limit);
}

export async function listInquiriesUncached(): Promise<Inquiry[]> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("inquiries")
      .select("*")
      .order("id", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapInquiry);
  }

  const db = getDb();
  const rows = db.prepare("SELECT * FROM inquiries ORDER BY id DESC").all();
  return rows.map(mapInquiry);
}

export async function listProductsUncached(): Promise<Product[]> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*, categories(name, slug)")
      .order("id", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapProduct);
  }

  const db = getDb();
  const rows = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ORDER BY p.id DESC
    `)
    .all();

  return rows.map(mapProduct);
}

export async function listCategoriesUncached(): Promise<Category[]> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const [{ data: cats, error }, { data: prods }] = await Promise.all([
      supabase.from("categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("products").select("category_id"),
    ]);
    if (error) throw new Error(error.message);
    const counts = new Map<number, number>();
    for (const p of prods ?? []) {
      const cid = Number(p.category_id);
      counts.set(cid, (counts.get(cid) ?? 0) + 1);
    }
    return (cats ?? []).map((c) =>
      mapCategory({ ...c, product_count: counts.get(Number(c.id)) ?? 0 }),
    );
  }

  const db = getDb();
  const rows = db
    .prepare(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.sort_order ASC
    `)
    .all();

  return rows.map(mapCategory);
}

export async function createInquiryRecord(input: {
  inquiryType: InquiryType;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  productId?: number | null;
  productName?: string | null;
  preferredTimber?: string | null;
  preferredFinish?: string | null;
  dimensionsNote?: string | null;
  budgetBand?: string | null;
  quantity: number;
  message: string;
}): Promise<{ id: number; referenceCode: string }> {
  const genCode = () =>
    `SSF-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  let referenceCode = genCode();
  const supabase = createSupabaseAdminClient();

  if (supabase) {
    for (let i = 0; i < 5; i++) {
      const { data: exists } = await supabase
        .from("inquiries")
        .select("id")
        .eq("reference_code", referenceCode)
        .maybeSingle();
      if (!exists) break;
      referenceCode = genCode();
    }

    const { data, error } = await supabase
      .from("inquiries")
      .insert({
        reference_code: referenceCode,
        inquiry_type: input.inquiryType,
        customer_name: input.customerName,
        customer_email: input.customerEmail,
        customer_phone: input.customerPhone,
        city: input.city,
        product_id: input.productId ?? null,
        product_name: input.productName ?? null,
        preferred_timber: input.preferredTimber ?? null,
        preferred_finish: input.preferredFinish ?? null,
        dimensions_note: input.dimensionsNote ?? null,
        budget_band: input.budgetBand ?? null,
        quantity: input.quantity,
        message: input.message,
        status: "new",
      })
      .select("id")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to submit inquiry");
    return { id: Number(data.id), referenceCode };
  }

  const db = getDb();
  while (db.prepare("SELECT id FROM inquiries WHERE reference_code = ?").get(referenceCode)) {
    referenceCode = genCode();
  }

  const res = db
    .prepare(`
      INSERT INTO inquiries (
        reference_code, inquiry_type, customer_name, customer_email, customer_phone,
        city, product_id, product_name, preferred_timber, preferred_finish,
        dimensions_note, budget_band, quantity, message, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')
    `)
    .run(
      referenceCode,
      input.inquiryType,
      input.customerName,
      input.customerEmail,
      input.customerPhone,
      input.city,
      input.productId ?? null,
      input.productName ?? null,
      input.preferredTimber ?? null,
      input.preferredFinish ?? null,
      input.dimensionsNote ?? null,
      input.budgetBand ?? null,
      input.quantity,
      input.message,
    );

  return { id: Number(res.lastInsertRowid), referenceCode };
}

export async function updateInquiryStatusRecord(
  id: number,
  status: InquiryStatus,
): Promise<boolean> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("inquiries")
      .update({ status })
      .eq("id", id)
      .select("id");
    if (error) throw new Error(error.message);
    return (data ?? []).length > 0;
  }

  const db = getDb();
  const res = db.prepare("UPDATE inquiries SET status = ? WHERE id = ?").run(status, id);
  return Number(res.changes) > 0;
}

export async function createProductRecord(input: {
  sku: string;
  name: string;
  categoryId: number;
  subtitle: string;
  description: string;
  timberSpecies: string;
  finishOptions: string[];
  dimensionsCm: string;
  priceInr: number;
  compareAtInr?: number | null;
  leadTimeWeeks: number;
  inStock: boolean;
  isFeatured: boolean;
  isCustomizable: boolean;
  imageUrl: string;
  careNotes: string;
}): Promise<{ id: number; slug: string }> {
  const normalizedSku = input.sku.toUpperCase();
  const baseSlug = slugify(input.name);
  const supabase = createSupabaseAdminClient();

  if (supabase) {
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("id", input.categoryId)
      .maybeSingle();
    if (!cat) throw new Error("CATEGORY_NOT_FOUND");

    const { data: dupSku } = await supabase
      .from("products")
      .select("id")
      .ilike("sku", normalizedSku)
      .maybeSingle();
    if (dupSku) throw new Error("DUPLICATE_SKU");

    const { data: dupSlug } = await supabase
      .from("products")
      .select("id")
      .eq("slug", baseSlug)
      .maybeSingle();
    const slug = dupSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const { data, error } = await supabase
      .from("products")
      .insert({
        sku: normalizedSku,
        slug,
        category_id: input.categoryId,
        name: input.name,
        subtitle: input.subtitle,
        description: input.description,
        timber_species: input.timberSpecies,
        finish_options: input.finishOptions,
        dimensions_cm: input.dimensionsCm,
        price_inr: input.priceInr,
        compare_at_inr: input.compareAtInr ?? null,
        lead_time_weeks: input.leadTimeWeeks,
        in_stock: input.inStock,
        is_featured: input.isFeatured,
        is_customizable: input.isCustomizable,
        image_url: input.imageUrl,
        gallery_urls: [input.imageUrl],
        care_notes: input.careNotes,
      })
      .select("id, slug")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to create product");
    return { id: Number(data.id), slug: String(data.slug) };
  }

  const db = getDb();
  const category = db.prepare("SELECT id FROM categories WHERE id = ?").get(input.categoryId);
  if (!category) throw new Error("CATEGORY_NOT_FOUND");

  const existingSku = db
    .prepare("SELECT id FROM products WHERE UPPER(sku) = ?")
    .get(normalizedSku);
  if (existingSku) throw new Error("DUPLICATE_SKU");

  const existingSlug = db.prepare("SELECT id FROM products WHERE slug = ?").get(baseSlug);
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const result = db
    .prepare(`
      INSERT INTO products (
        sku, slug, category_id, name, subtitle, description,
        timber_species, finish_options, dimensions_cm,
        price_inr, compare_at_inr, lead_time_weeks,
        in_stock, is_featured, is_customizable,
        image_url, gallery_urls, care_notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      normalizedSku,
      slug,
      input.categoryId,
      input.name,
      input.subtitle,
      input.description,
      input.timberSpecies,
      JSON.stringify(input.finishOptions),
      input.dimensionsCm,
      input.priceInr,
      input.compareAtInr ?? null,
      input.leadTimeWeeks,
      input.inStock ? 1 : 0,
      input.isFeatured ? 1 : 0,
      input.isCustomizable ? 1 : 0,
      input.imageUrl,
      JSON.stringify([input.imageUrl]),
      input.careNotes,
    );

  return { id: Number(result.lastInsertRowid), slug };
}

export async function updateProductRecord(
  productId: number,
  patch: {
    inStock?: boolean;
    isFeatured?: boolean;
    priceInr?: number;
    compareAtInr?: number | null;
    leadTimeWeeks?: number;
  },
): Promise<{ slug: string } | null> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data: existing } = await supabase
      .from("products")
      .select("id, slug")
      .eq("id", productId)
      .maybeSingle();
    if (!existing) return null;

    const updatePayload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.inStock !== undefined) updatePayload.in_stock = patch.inStock;
    if (patch.isFeatured !== undefined) updatePayload.is_featured = patch.isFeatured;
    if (patch.priceInr !== undefined) updatePayload.price_inr = patch.priceInr;
    if (patch.compareAtInr !== undefined) updatePayload.compare_at_inr = patch.compareAtInr;
    if (patch.leadTimeWeeks !== undefined) updatePayload.lead_time_weeks = patch.leadTimeWeeks;

    const { error } = await supabase.from("products").update(updatePayload).eq("id", productId);
    if (error) throw new Error(error.message);
    return { slug: String(existing.slug) };
  }

  const db = getDb();
  const existing = db.prepare("SELECT id, slug FROM products WHERE id = ?").get(productId) as
    | { id: number; slug: string }
    | undefined;
  if (!existing) return null;

  const updates: string[] = [];
  const values: Array<number | null> = [];

  if (patch.inStock !== undefined) {
    updates.push("in_stock = ?");
    values.push(patch.inStock ? 1 : 0);
  }
  if (patch.isFeatured !== undefined) {
    updates.push("is_featured = ?");
    values.push(patch.isFeatured ? 1 : 0);
  }
  if (patch.priceInr !== undefined) {
    updates.push("price_inr = ?");
    values.push(patch.priceInr);
  }
  if (patch.compareAtInr !== undefined) {
    updates.push("compare_at_inr = ?");
    values.push(patch.compareAtInr);
  }
  if (patch.leadTimeWeeks !== undefined) {
    updates.push("lead_time_weeks = ?");
    values.push(patch.leadTimeWeeks);
  }

  if (updates.length > 0) {
    updates.push("updated_at = datetime('now')");
    db.prepare(`UPDATE products SET ${updates.join(", ")} WHERE id = ?`).run(...values, productId);
  }

  return { slug: existing.slug };
}

export { formatInr };
