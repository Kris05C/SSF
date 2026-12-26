import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, isStaffRole } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { parseJsonBody } from "@/lib/http";

const patchInquirySchema = z.object({
  status: z.enum(["new", "reviewed", "quoted", "archived"]),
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
  const inquiryId = Number(id);
  if (!Number.isInteger(inquiryId) || inquiryId <= 0) {
    return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });
  }

  const json = await parseJsonBody(request);
  if (!json.ok) return json.response;
  const parsed = patchInquirySchema.safeParse(json.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
  }

  const db = getDb();
  const res = db
    .prepare("UPDATE inquiries SET status = ? WHERE id = ?")
    .run(parsed.data.status, inquiryId);

  if (Number(res.changes) === 0) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
