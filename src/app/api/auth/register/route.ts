import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { parseJsonBody, shouldUseSecureCookie } from "@/lib/http";
import { hashPassword, SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().min(7).max(25),
  password: z.string().min(6).max(100),
});

export async function POST(request: Request) {
  try {
    const json = await parseJsonBody(request);
    if (!json.ok) return json.response;
    const parsed = registerSchema.safeParse(json.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid name, email, phone, and password (min 6 chars)." },
        { status: 400 },
      );
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE LOWER(email) = LOWER(?)")
      .get(parsed.data.email);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    // Strictly enforce customer role on public registration
    const res = db
      .prepare(`
        INSERT INTO users (name, email, phone, password_hash, role, branch_scope)
        VALUES (?, ?, ?, ?, 'customer', NULL)
      `)
      .run(
        parsed.data.name,
        parsed.data.email.toLowerCase(),
        parsed.data.phone,
        hashPassword(parsed.data.password),
      );

    const sessionUser = {
      id: Number(res.lastInsertRowid),
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      role: "customer" as const,
    };

    const token = signSessionToken(sessionUser);
    const response = NextResponse.json({ ok: true, user: sessionUser }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: shouldUseSecureCookie(request),
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
