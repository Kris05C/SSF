import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/lib/db";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { TestimonialRecord } from "./types";

function mapTestimonial(row: Record<string, unknown>): TestimonialRecord {
  return {
    id: Number(row.id),
    customer_name: String(row.customer_name),
    locality: String(row.locality),
    project_type: String(row.project_type),
    rating: Number(row.rating ?? 5),
    quote: String(row.quote),
    branch_slug: String(row.branch_slug ?? "primary"),
    is_featured: Boolean(Number(row.is_featured ?? 1)),
    created_at: String(row.created_at ?? ""),
  };
}

export async function listFeaturedTestimonials(): Promise<TestimonialRecord[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .eq("is_featured", true)
      .order("id", { ascending: true });
    if (!error && data) {
      return data.map(mapTestimonial);
    }
  }

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM testimonials WHERE is_featured = 1 ORDER BY id ASC")
    .all();
  return rows.map(mapTestimonial);
}
