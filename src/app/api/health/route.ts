import { connection, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const db = getDb();
    const categories = Number(db.prepare("SELECT COUNT(*) AS count FROM categories").get()?.count ?? 0);
    const products = Number(db.prepare("SELECT COUNT(*) AS count FROM products").get()?.count ?? 0);
    const inquiries = Number(db.prepare("SELECT COUNT(*) AS count FROM inquiries").get()?.count ?? 0);
    const orders = Number(db.prepare("SELECT COUNT(*) AS count FROM orders").get()?.count ?? 0);
    const branches = Number(db.prepare("SELECT COUNT(*) AS count FROM branches").get()?.count ?? 0);

    return NextResponse.json({
      ok: true,
      service: "shiv-sagar-furniture",
      database: "sqlite",
      counts: { categories, products, inquiries, orders, branches },
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, service: "shiv-sagar-furniture", error: "Database connectivity error" },
      { status: 503 },
    );
  }
}
