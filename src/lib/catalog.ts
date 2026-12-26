import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "./db";
import { safeJsonArray } from "./format";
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
  return {
    id: Number(row.id),
    sku: String(row.sku),
    slug: String(row.slug),
    category_id: Number(row.category_id),
    category_name: row.category_name ? String(row.category_name) : undefined,
    category_slug: row.category_slug ? String(row.category_slug) : undefined,
    name: String(row.name),
    subtitle: String(row.subtitle),
    description: String(row.description),
    timber_species: String(row.timber_species),
    finish_options: safeJsonArray(row.finish_options, ["Natural Satin Oil"]),
    dimensions_cm: String(row.dimensions_cm),
    price_inr: Number(row.price_inr),
    compare_at_inr: row.compare_at_inr !== null && row.compare_at_inr !== undefined ? Number(row.compare_at_inr) : null,
    lead_time_weeks: Number(row.lead_time_weeks ?? 4),
    in_stock: Boolean(Number(row.in_stock ?? 1)),
    is_featured: Boolean(Number(row.is_featured ?? 0)),
    is_customizable: Boolean(Number(row.is_customizable ?? 1)),
    image_url: String(row.image_url),
    gallery_urls: safeJsonArray(row.gallery_urls, [String(row.image_url)]),
    care_notes: String(row.care_notes),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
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
    product_id: row.product_id !== null && row.product_id !== undefined ? Number(row.product_id) : null,
    product_name: row.product_name ? String(row.product_name) : null,
    preferred_timber: row.preferred_timber ? String(row.preferred_timber) : null,
    preferred_finish: row.preferred_finish ? String(row.preferred_finish) : null,
    dimensions_note: row.dimensions_note ? String(row.dimensions_note) : null,
    budget_band: row.budget_band ? String(row.budget_band) : null,
    quantity: Number(row.quantity ?? 1),
    message: String(row.message),
    status: String(row.status) as InquiryStatus,
    created_at: String(row.created_at),
  };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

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

  const db = getDb();
  const row = db
    .prepare(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      WHERE c.slug = ?
      GROUP BY c.id
    `)
    .get(slug);

  return row ? mapCategory(row) : null;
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
    conditions.push("(LOWER(p.name) LIKE ? OR LOWER(p.subtitle) LIKE ? OR LOWER(p.sku) LIKE ? OR LOWER(p.timber_species) LIKE ?)");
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

  const db = getDb();
  const rows = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.is_featured = 1
      ORDER BY p.id ASC
      LIMIT ?
    `)
    .all(limit);

  return rows.map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const db = getDb();
  const row = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ?
    `)
    .get(slug);

  return row ? mapProduct(row) : null;
}

export async function getRelatedProducts(categoryId: number, excludeProductId: number, limit = 3): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const db = getDb();
  const rows = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.category_id = ? AND p.id != ?
      ORDER BY p.is_featured DESC, p.id ASC
      LIMIT ?
    `)
    .all(categoryId, excludeProductId, limit);

  return rows.map(mapProduct);
}

export function listInquiriesUncached(): Inquiry[] {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT *
      FROM inquiries
      ORDER BY id DESC
    `)
    .all();

  return rows.map(mapInquiry);
}

export function listProductsUncached(): Product[] {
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

export function listCategoriesUncached(): Category[] {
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
