import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { listAuditLogs, updateBranchDetails } from "@/lib/branches";
import { parseJsonBody } from "@/lib/http";

function isValidIndianWhatsApp(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length === 10 || (digits.length === 12 && digits.startsWith("91"));
}

function isValidCoordinate(raw: string, min: number, max: number): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  const n = Number(trimmed);
  return Number.isFinite(n) && n >= min && n <= max;
}

const branchPatchSchema = z
  .object({
    name: z.string().trim().min(3).max(120),
    address: z.string().trim().max(300),
    city: z.string().trim().max(80),
    landmark: z.string().trim().max(160).default(""),
    phone: z.string().trim().min(7).max(25),
    whatsappDigits: z
      .string()
      .trim()
      .refine(isValidIndianWhatsApp, "Enter a valid 10-digit Indian number or 91XXXXXXXXXX"),
    businessHours: z.string().trim().min(3).max(120),
    mapUrl: z
      .string()
      .trim()
      .max(500)
      .refine(
        (v) => v === "" || v.startsWith("https://") || v.startsWith("http://"),
        "Map link must start with https:// or http://",
      )
      .default(""),
    latitude: z
      .string()
      .trim()
      .max(30)
      .refine((v) => isValidCoordinate(v, -90, 90), "Latitude must be between -90 and 90")
      .default(""),
    longitude: z
      .string()
      .trim()
      .max(30)
      .refine((v) => isValidCoordinate(v, -180, 180), "Longitude must be between -180 and 180")
      .default(""),
    managerName: z.string().trim().max(100).default(""),
    managerPhone: z.string().trim().max(25).default(""),
  })
  .refine(
    (d) => Boolean(d.latitude.trim()) === Boolean(d.longitude.trim()),
    { message: "Provide both latitude and longitude together, or leave both empty" },
  );

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (user.role !== "owner") {
    return NextResponse.json(
      { error: "Forbidden: only the Owner can modify branch details" },
      { status: 403 },
    );
  }

  const { slug } = await context.params;
  const json = await parseJsonBody(request);
  if (!json.ok) return json.response;
  const parsed = branchPatchSchema.safeParse(json.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid branch details", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const d = parsed.data;
  if (
    d.phone.replace(/\D/g, "").includes("7304286125") ||
    d.whatsappDigits.replace(/\D/g, "").includes("7304286125")
  ) {
    return NextResponse.json(
      { error: "Deprecated number 7304286125 cannot be configured." },
      { status: 400 },
    );
  }

  try {
    const branch = await updateBranchDetails(slug, d, user);
    const auditLogs = await listAuditLogs(40);
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/contact");
    return NextResponse.json({ ok: true, branch, auditLogs });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to update branch";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
