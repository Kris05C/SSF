import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import {
  createProductRecord,
  getProducts,
  listCategoriesUncached,
} from "@/lib/catalog";
import { parseJsonBody } from "@/lib/http";

const createProductSchema = z.object({
  sku: z.string().trim().min(3).max(40),
  name: z.string().trim().min(3).max(120),
  categoryId: z.number().int().positive(),
  subtitle: z.string().trim().min(5).max(200),
  description: z.string().trim().min(10).max(2000),
  timberSpecies: z.string().trim().min(2).max(100),
  finishOptions: z.array(z.string().trim().min(2)).min(1),
  dimensionsCm: z.string().trim().min(3).max(80),
  priceInr: z.number().int().positive().max(10_000_000),
  compareAtInr: z.number().int().positive().nullable().optional(),
  leadTimeWeeks: z.number().int().min(1).max(24).default(4),
  inStock: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isCustomizable: z.boolean().default(true),
  imageUrl: z.string().trim().min(1).default("/images/hero-living.jpg"),
  careNotes: z
    .string()
    .trim()
    .min(5)
    .max(500)
    .default("Wipe with a dry soft cloth; condition wood semi-annually."),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get("category") ?? undefined;
  const timber = searchParams.get("timber") ?? undefined;
  const search = searchParams.get("q") ?? undefined;
  const inStockOnly = searchParams.get("inStock") === "1";
  const sortParam = searchParams.get("sort");
  const sort =
    sortParam === "price_asc" || sortParam === "price_desc" || sortParam === "newest"
      ? sortParam
      : "featured";

  const [products, categories] = await Promise.all([
    getProducts({ categorySlug, timber, search, inStockOnly, sort }),
    listCategoriesUncached(),
  ]);

  return NextResponse.json({ products, categories });
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (user.role !== "owner") {
      return NextResponse.json(
        { error: "Forbidden: only the Owner can create catalog SKUs" },
        { status: 403 },
      );
    }
    const json = await parseJsonBody(request);
    if (!json.ok) return json.response;
    const parsed = createProductSchema.safeParse(json.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const created = await createProductRecord(parsed.data);

    revalidateTag("catalog", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/collections");

    return NextResponse.json({ ok: true, id: created.id, slug: created.slug }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create product";
    if (message === "CATEGORY_NOT_FOUND") {
      return NextResponse.json({ error: "Selected category does not exist" }, { status: 400 });
    }
    if (message === "DUPLICATE_SKU") {
      return NextResponse.json(
        { error: "A catalog product with this SKU already exists." },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
