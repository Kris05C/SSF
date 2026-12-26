import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { parseJsonBody } from "@/lib/http";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(150),
  source: z.string().trim().max(40).default("footer"),
});

export async function POST(request: Request) {
  try {
    const json = await parseJsonBody(request);
    if (!json.ok) return json.response;
    const parsed = newsletterSchema.safeParse(json.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const supabase = createSupabaseAdminClient();
    if (supabase) {
      const { error } = await supabase
        .from("newsletter_subscribers")
        .upsert({ email, source: parsed.data.source }, { onConflict: "email", ignoreDuplicates: true });
      if (error) {
        return NextResponse.json({ error: "Unable to subscribe right now" }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    const db = getDb();
    db.prepare(`
      INSERT INTO newsletter_subscribers (email, source)
      VALUES (?, ?)
      ON CONFLICT(email) DO NOTHING
    `).run(email, parsed.data.source);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to subscribe right now" }, { status: 500 });
  }
}
