import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJsonBody, shouldUseSecureCookie } from "@/lib/http";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";
import { createCustomerUser, findUserByEmail } from "@/lib/auth/users";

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

    const existing = await findUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    // Strictly enforce customer role on public registration
    const sessionUser = await createCustomerUser(parsed.data);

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
