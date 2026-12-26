import { getDb } from "@/lib/db";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { hashPassword, type UserRole } from "./session";

export interface AppUserRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: UserRole;
  branch_scope: string | null;
}

export async function findUserByEmail(email: string): Promise<AppUserRow | null> {
  const normalized = email.trim().toLowerCase();
  const supabase = createSupabaseAdminClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("users")
      .select("id, name, email, phone, password_hash, role, branch_scope")
      .ilike("email", normalized)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }
    if (!data) return null;

    return {
      id: Number(data.id),
      name: String(data.name),
      email: String(data.email),
      phone: String(data.phone ?? ""),
      password_hash: String(data.password_hash),
      role: String(data.role) as UserRole,
      branch_scope: data.branch_scope ? String(data.branch_scope) : null,
    };
  }

  const db = getDb();
  const row = db
    .prepare(
      "SELECT id, name, email, phone, password_hash, role, branch_scope FROM users WHERE LOWER(email) = LOWER(?)",
    )
    .get(normalized);

  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone ?? ""),
    password_hash: String(row.password_hash),
    role: String(row.role) as UserRole,
    branch_scope: row.branch_scope ? String(row.branch_scope) : null,
  };
}

export async function createCustomerUser(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<{ id: number; name: string; email: string; role: "customer" }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const passwordHash = hashPassword(input.password);
  const supabase = createSupabaseAdminClient();

  if (supabase) {
    let authUid: string | null = null;
    try {
      const { data: authData } = await supabase.auth.admin.createUser({
        email: normalizedEmail,
        password: input.password,
        email_confirm: true,
        user_metadata: { name: input.name.trim() },
      });
      authUid = authData?.user?.id ?? null;
    } catch {
      // Non-blocking: primary users table row still succeeds
    }

    const { data, error } = await supabase
      .from("users")
      .insert({
        auth_uid: authUid,
        name: input.name.trim(),
        email: normalizedEmail,
        phone: input.phone.trim(),
        password_hash: passwordHash,
        role: "customer",
        branch_scope: null,
      })
      .select("id, name, email, role")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to register user in Supabase");
    }

    return {
      id: Number(data.id),
      name: String(data.name),
      email: String(data.email),
      role: "customer",
    };
  }

  const db = getDb();
  const res = db
    .prepare(`
      INSERT INTO users (name, email, phone, password_hash, role, branch_scope)
      VALUES (?, ?, ?, ?, 'customer', NULL)
    `)
    .run(input.name.trim(), normalizedEmail, input.phone.trim(), passwordHash);

  return {
    id: Number(res.lastInsertRowid),
    name: input.name.trim(),
    email: normalizedEmail,
    role: "customer",
  };
}
