import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { listAuditLogs, setBranchVerificationStatus } from "@/lib/branches";
import { parseJsonBody } from "@/lib/http";

const verifyBranchSchema = z.object({
  decision: z.enum(["approved", "rejected", "pending"]),
  notes: z.string().trim().max(300).default(""),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (user.role !== "owner") {
    return NextResponse.json(
      { error: "Forbidden: only the Owner can approve or reject branch verification" },
      { status: 403 },
    );
  }

  const { slug } = await context.params;
  const json = await parseJsonBody(request);
  if (!json.ok) return json.response;
  const parsed = verifyBranchSchema.safeParse(json.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid verification decision" }, { status: 400 });
  }

  try {
    const branch = await setBranchVerificationStatus(
      slug,
      parsed.data.decision,
      parsed.data.notes,
      user,
    );
    const auditLogs = await listAuditLogs(40);
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/contact");
    return NextResponse.json({ ok: true, branch, auditLogs });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to verify branch";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
