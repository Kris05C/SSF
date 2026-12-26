import { connection, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";

export async function GET() {
  await connection();
  const user = await getSessionUser();
  return NextResponse.json({ user });
}
