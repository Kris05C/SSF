import { connection, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getBusinessSettings, listAuditLogs, listBranches } from "@/lib/branches";

export async function GET() {
  await connection();
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (user.role !== "owner") {
    return NextResponse.json(
      { error: "Forbidden: Owner access required for branch & policy management" },
      { status: 403 },
    );
  }

  const [branches, settings, auditLogs] = await Promise.all([
    listBranches(),
    getBusinessSettings(),
    listAuditLogs(40),
  ]);

  return NextResponse.json({ branches, settings, auditLogs });
}
