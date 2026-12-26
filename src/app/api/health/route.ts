import { connection, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET() {
  await connection();
  try {
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      const [cats, prods, inqs, ords, brs, apts] = await Promise.all([
        supabase.from("categories").select("*", { count: "exact", head: true }),
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("inquiries").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("*", { count: "exact", head: true }),
        supabase.from("branches").select("*", { count: "exact", head: true }),
        supabase.from("appointments").select("*", { count: "exact", head: true }),
      ]);

      return NextResponse.json({
        ok: true,
        service: "shiv-sagar-furniture",
        database: "supabase",
        supabase_configured: isSupabaseConfigured(),
        supabase_connected: !cats.error && !prods.error,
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
      supabase_configured: isSupabaseConfigured(),
      supabase_admin_configured: isSupabaseAdminConfigured(),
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
