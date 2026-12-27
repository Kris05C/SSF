import { connection, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  getSupabaseAnonKey,
  getSupabaseUrl,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET() {
  await connection();
  try {
    const supabaseAdmin = createSupabaseAdminClient();
    if (supabaseAdmin) {
      const [cats, prods, inqs, ords, brs, apts] = await Promise.all([
        supabaseAdmin.from("categories").select("*", { count: "exact", head: true }),
        supabaseAdmin.from("products").select("*", { count: "exact", head: true }),
        supabaseAdmin.from("inquiries").select("*", { count: "exact", head: true }),
        supabaseAdmin.from("orders").select("*", { count: "exact", head: true }),
        supabaseAdmin.from("branches").select("*", { count: "exact", head: true }),
        supabaseAdmin.from("appointments").select("*", { count: "exact", head: true }),
      ]);

      const schemaReady = !cats.error && !prods.error;
      if (schemaReady) {
        return NextResponse.json({
          ok: true,
          service: "shiv-sagar-furniture",
          database: "supabase",
          supabase_url_set: Boolean(getSupabaseUrl()),
          supabase_anon_key_set: Boolean(getSupabaseAnonKey()),
          supabase_service_key_set: true,
          supabase_schema_ready: true,
          supabase_connected: true,
          counts: {
            categories: cats.count ?? 0,
            products: prods.count ?? 0,
            inquiries: inqs.count ?? 0,
            orders: ords.count ?? 0,
            branches: brs.count ?? 0,
            appointments: apts.count ?? 0,
          },
          timestamp: new Date().toISOString(),
        });
      }
    }

    let schemaReady = false;
    const url = getSupabaseUrl();
    const anonKey = getSupabaseAnonKey();
    if (url && anonKey) {
      try {
        const res = await fetch(`${url}/rest/v1/categories?select=id&limit=1`, {
          headers: { apikey: anonKey },
          cache: "no-store",
        });
        schemaReady = res.ok;
      } catch {
        schemaReady = false;
      }
    }

    const db = getDb();
    const categories = Number(db.prepare("SELECT COUNT(*) AS count FROM categories").get()?.count ?? 0);
    const products = Number(db.prepare("SELECT COUNT(*) AS count FROM products").get()?.count ?? 0);
    const inquiries = Number(db.prepare("SELECT COUNT(*) AS count FROM inquiries").get()?.count ?? 0);
    const orders = Number(db.prepare("SELECT COUNT(*) AS count FROM orders").get()?.count ?? 0);
    const branches = Number(db.prepare("SELECT COUNT(*) AS count FROM branches").get()?.count ?? 0);
    const appointments = Number(
      db.prepare("SELECT COUNT(*) AS count FROM appointments").get()?.count ?? 0,
    );

    return NextResponse.json({
      ok: true,
      service: "shiv-sagar-furniture",
      database: "sqlite",
      supabase_url_set: Boolean(getSupabaseUrl()),
      supabase_anon_key_set: Boolean(getSupabaseAnonKey()),
      supabase_service_key_set: isSupabaseAdminConfigured(),
      supabase_configured: isSupabaseConfigured(),
      supabase_schema_ready: schemaReady,
      supabase_connected: false,
      counts: { categories, products, inquiries, orders, branches, appointments },
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, service: "shiv-sagar-furniture", error: "Database connectivity error" },
      { status: 503 },
    );
  }
}
