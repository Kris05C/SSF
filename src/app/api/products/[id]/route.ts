import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, isStaffRole } from "@/lib/auth/session";
import { updateProductRecord } from "@/lib/catalog";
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
      {
        error:
          "Forbidden: Managers can update stock status only; pricing and featured changes require Owner access",
      },
      { status: 403 },
    );
  }

  if (
    parsed.data.inStock === undefined &&
    parsed.data.isFeatured === undefined &&
    parsed.data.priceInr === undefined &&
    parsed.data.compareAtInr === undefined &&
    parsed.data.leadTimeWeeks === undefined
  ) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  const updated = await updateProductRecord(productId, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/collections");
  revalidatePath(`/products/${updated.slug}`);
  return NextResponse.json({ ok: true });
}
