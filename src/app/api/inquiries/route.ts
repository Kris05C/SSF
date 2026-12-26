import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, isStaffRole } from "@/lib/auth/session";
import { listInquiriesUncached } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { parseJsonBody } from "@/lib/http";

const inquirySchema = z.object({
  inquiryType: z.enum(["quote", "custom", "showroom", "trade"]).default("quote"),
  customerName: z.string().trim().min(2, "Please enter your full name").max(120),
  customerEmail: z.string().trim().email("Please enter a valid email address").max(150),
  customerPhone: z.string().trim().min(7, "Please enter a valid phone or WhatsApp number").max(25),
  city: z.string().trim().min(2, "Please enter your city").max(80),
  productId: z.number().int().positive().nullable().optional(),
  productName: z.string().trim().max(250).nullable().optional(),
  preferredTimber: z.string().trim().max(100).nullable().optional(),
  preferredFinish: z.string().trim().max(100).nullable().optional(),
  dimensionsNote: z.string().trim().max(160).nullable().optional(),
  budgetBand: z.string().trim().max(80).nullable().optional(),
  quantity: z.number().int().min(1).max(500).default(1),
  message: z.string().trim().min(5, "Please include a short note about your requirement").max(2500),
});

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SSF-${year}-${rand}`;
}

export async function GET() {
  await connection();
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!isStaffRole(user.role)) {
    return NextResponse.json({ error: "Forbidden: staff access required" }, { status: 403 });
  }
  const inquiries = listInquiriesUncached();
  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  try {
    const json = await parseJsonBody(request);
    if (!json.ok) return json.response;
    const parsed = inquirySchema.safeParse(json.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the highlighted fields", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const db = getDb();
    let referenceCode = generateReferenceCode();

    while (db.prepare("SELECT id FROM inquiries WHERE reference_code = ?").get(referenceCode)) {
      referenceCode = generateReferenceCode();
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
        d.inquiryType,
        d.customerName,
        d.customerEmail,
        d.customerPhone,
        d.city,
        d.productId ?? null,
        d.productName ?? null,
        d.preferredTimber ?? null,
        d.preferredFinish ?? null,
        d.dimensionsNote ?? null,
        d.budgetBand ?? null,
        d.quantity,
        d.message,
      );

    return NextResponse.json(
      {
        ok: true,
        id: Number(res.lastInsertRowid),
        referenceCode,
      },
      { status: 201 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to submit inquiry";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
