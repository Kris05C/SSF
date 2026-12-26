import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { listAuditLogs, updateBusinessSettings } from "@/lib/branches";
import { parseJsonBody } from "@/lib/http";

const settingsSchema = z.object({
  founder_name: z.string().trim().max(120).optional(),
  manager_name: z.string().trim().max(120).optional(),
  gstin: z.string().trim().max(30).optional(),
  support_email: z.string().trim().email().max(150).optional(),
  payment_policy: z.string().trim().min(5).max(800).optional(),
  warranty_policy: z.string().trim().min(5).max(800).optional(),
});

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (user.role !== "owner") {
    return NextResponse.json(
      { error: "Forbidden: only the Owner can update policies and leadership info" },
      { status: 403 },
    );
  }

  const json = await parseJsonBody(request);
  if (!json.ok) return json.response;
  const parsed = settingsSchema.safeParse(json.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid business settings payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const settings = await updateBusinessSettings(parsed.data, user);
  const auditLogs = await listAuditLogs(40);
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/contact");
  revalidatePath("/craftsmanship");
  return NextResponse.json({ ok: true, settings, auditLogs });
}
