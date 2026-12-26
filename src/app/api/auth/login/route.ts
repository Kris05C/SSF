import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { parseJsonBody, shouldUseSecureCookie } from "@/lib/http";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
  type UserRole,
} from "@/lib/auth/session";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(4),
});

export async function POST(request: Request) {
  try {
    const json = await parseJsonBody(request);
    if (!json.ok) return json.response;
    const parsed = loginSchema.safeParse(json.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email and password are required" }, { status: 400 });
    }

    const db = getDb();
    const user = db
      .prepare("SELECT id, name, email, password_hash, role FROM users WHERE LOWER(email) = LOWER(?)")
      .get(parsed.data.email);

    if (!user || !verifyPassword(parsed.data.password, String(user.password_hash))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const sessionUser = {
      id: Number(user.id),
      name: String(user.name),
      email: String(user.email),
      role: String(user.role) as UserRole,
    };

    const token = signSessionToken(sessionUser);
    const response = NextResponse.json({ ok: true, user: sessionUser });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: shouldUseSecureCookie(request),
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to sign in right now" }, { status: 500 });
  }
}
