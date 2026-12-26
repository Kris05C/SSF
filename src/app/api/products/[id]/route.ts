import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, isStaffRole } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { parseJsonBody } from "@/lib/http";

const patchProductSchema = z.object({
  inStock: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  priceInr: z.number().int().positive().max(10_000_000).optional(),
  compareAtInr: z.number().int().positive().max(10_000_000).nullable().optional(),
  leadTimeWeeks: z.number().int().min(1).max(24).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!isStaffRole(user.role)) {
    return NextResponse.json({ error: "Forbidden: staff access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  const json = await parseJsonBody(request);
  if (!json.ok) return json.response;
  const parsed = patchProductSchema.safeParse(json.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (
    user.role === "manager" &&
    (parsed.data.priceInr !== undefined ||
      parsed.data.isFeatured !== undefined ||
      parsed.data.compareAtInr !== undefined ||
      parsed.data.leadTimeWeeks !== undefined)
  ) {
    return NextResponse.json(
      { error: "Forbidden: Managers can update stock status only; pricing and featured changes require Owner access" },
      { status: 403 },
    );
  }

  const db = getDb();
  const existing = db.prepare("SELECT id, slug FROM products WHERE id = ?").get(productId) as
    | { id: number; slug: string }
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const updates: string[] = [];
  const values: Array<number | null> = [];

  if (parsed.data.inStock !== undefined) {
    updates.push("in_stock = ?");
    values.push(parsed.data.inStock ? 1 : 0);
  }
  if (parsed.data.isFeatured !== undefined) {
    updates.push("is_featured = ?");
    values.push(parsed.data.isFeatured ? 1 : 0);
  }
  if (parsed.data.priceInr !== undefined) {
    updates.push("price_inr = ?");
    values.push(parsed.data.priceInr);
  }
  if (parsed.data.compareAtInr !== undefined) {
    updates.push("compare_at_inr = ?");
    values.push(parsed.data.compareAtInr);
  }
  if (parsed.data.leadTimeWeeks !== undefined) {
    updates.push("lead_time_weeks = ?");
    values.push(parsed.data.leadTimeWeeks);
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  updates.push("updated_at = datetime('now')");
  db.prepare(`UPDATE products SET ${updates.join(", ")} WHERE id = ?`).run(...values, productId);

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/collections");
  revalidatePath(`/products/${existing.slug}`);
  return NextResponse.json({ ok: true });
}
