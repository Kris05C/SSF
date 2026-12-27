import { getDb } from "./db";
import type { SessionUser } from "./auth/session";
import {
  clearSupabaseBackoff,
  markSupabaseUnavailableTemporarily,
} from "./supabase/config";
import {
  createSupabaseAdminClient,
  createSupabasePublicClient,
} from "./supabase/server";
import type {
  AuditLogRecord,
  BranchRecord,
  BranchVerificationStatus,
  BusinessSettingsRecord,
} from "./types";

function mapBranch(row: Record<string, unknown>): BranchRecord {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    branch_type: String(row.branch_type) as "primary" | "secondary",
    name: String(row.name),
    address: String(row.address ?? ""),
    city: String(row.city ?? ""),
    landmark: String(row.landmark ?? ""),
    phone: String(row.phone ?? ""),
    whatsapp_digits: String(row.whatsapp_digits ?? ""),
    business_hours: String(row.business_hours ?? ""),
    map_url: String(row.map_url ?? ""),
    latitude: String(row.latitude ?? ""),
    longitude: String(row.longitude ?? ""),
    manager_name: String(row.manager_name ?? ""),
    manager_phone: String(row.manager_phone ?? ""),
    verification_status: String(row.verification_status ?? "pending") as BranchVerificationStatus,
    verification_notes: String(row.verification_notes ?? ""),
    verified_by_user_id:
      row.verified_by_user_id !== null && row.verified_by_user_id !== undefined
        ? Number(row.verified_by_user_id)
        : null,
    verified_at: row.verified_at ? String(row.verified_at) : null,
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapAuditLog(row: Record<string, unknown>): AuditLogRecord {
  return {
    id: Number(row.id),
    actor_user_id:
      row.actor_user_id !== null && row.actor_user_id !== undefined
        ? Number(row.actor_user_id)
        : null,
    actor_name: String(row.actor_name),
    actor_role: String(row.actor_role),
    entity_type: String(row.entity_type),
    entity_id: String(row.entity_id),
    action: String(row.action),
    previous_value: row.previous_value ? String(row.previous_value) : null,
    new_value: row.new_value ? String(row.new_value) : null,
    reason: row.reason ? String(row.reason) : null,
    created_at: String(row.created_at ?? ""),
  };
}

export async function listBranches(): Promise<BranchRecord[]> {
  const supabase = createSupabaseAdminClient() ?? createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("branches")
      .select("*")
      .order("id", { ascending: true });
    if (!error && data && data.length > 0) {
      clearSupabaseBackoff();
      const mapped = data.map(mapBranch);
      return mapped.sort((a, b) =>
        a.branch_type === b.branch_type ? a.id - b.id : a.branch_type === "primary" ? -1 : 1,
      );
    }
    markSupabaseUnavailableTemporarily();
  }

  const db = getDb();
  const rows = db
    .prepare(
      "SELECT * FROM branches ORDER BY CASE WHEN branch_type = 'primary' THEN 0 ELSE 1 END, id ASC",
    )
    .all();
  return rows.map(mapBranch);
}

export async function getBranchBySlug(slug: string): Promise<BranchRecord | null> {
  const supabase = createSupabaseAdminClient() ?? createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("branches")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (!error && data) return mapBranch(data);
  }

  const db = getDb();
  const row = db.prepare("SELECT * FROM branches WHERE slug = ?").get(slug);
  return row ? mapBranch(row) : null;
}

export async function getBusinessSettings(): Promise<BusinessSettingsRecord> {
  const map = new Map<string, string>();
  const supabase = createSupabaseAdminClient() ?? createSupabasePublicClient();
  let loadedFromSupabase = false;

  if (supabase) {
    const { data, error } = await supabase.from("business_settings").select("key, value");
    if (!error && data && data.length > 0) {
      clearSupabaseBackoff();
      loadedFromSupabase = true;
      for (const r of data) {
        map.set(String(r.key), String(r.value));
      }
    } else {
      markSupabaseUnavailableTemporarily();
    }
  }
  if (!loadedFromSupabase) {
    const db = getDb();
    const rows = db.prepare("SELECT key, value FROM business_settings").all();
    for (const r of rows) {
      map.set(String(r.key), String(r.value));
    }
  }

  return {
    founder_name: map.get("founder_name") || "Chandrabhan Ramsamujh Chaurasiya",
    manager_name: map.get("manager_name") || "Chandrabhan Ramsamujh Chaurasiya",
    gstin: map.get("gstin") ?? "",
    support_email: map.get("support_email") ?? "concierge@shivsagarfurniture.com",
    payment_policy:
      map.get("payment_policy") ??
      "Full UPI, Full Card, or Cash on Delivery with 20% online advance and 80% balance payable at delivery.",
    warranty_policy:
      map.get("warranty_policy") ??
      "10-year structural joinery warranty on seasoned solid teak and sheesham frames; invoice-backed service across Malad, Kandivali & Mumbai.",
  };
}

export async function listAuditLogs(limit = 30): Promise<AuditLogRecord[]> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*")
      .order("id", { ascending: false })
      .limit(limit);
    if (!error && data) {
      return data.map(mapAuditLog);
    }
  }

  const db = getDb();
  const rows = db.prepare("SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?").all(limit);
  return rows.map(mapAuditLog);
}

export interface UpdateBranchInput {
  name: string;
  address: string;
  city: string;
  landmark: string;
  phone: string;
  whatsappDigits: string;
  businessHours: string;
  mapUrl: string;
  latitude: string;
  longitude: string;
  managerName: string;
  managerPhone: string;
}

export async function updateBranchDetails(
  slug: string,
  input: UpdateBranchInput,
  actor: SessionUser,
): Promise<BranchRecord> {
  const existing = await getBranchBySlug(slug);
  if (!existing) {
    throw new Error("Branch not found");
  }

  const normalizedWa = input.whatsappDigits.replace(/\D/g, "");
  const e164Wa =
    normalizedWa.length === 10
      ? `91${normalizedWa}`
      : normalizedWa.length === 12 && normalizedWa.startsWith("91")
        ? normalizedWa
        : existing.whatsapp_digits;

  const addressChanged =
    existing.address !== input.address ||
    existing.city !== input.city ||
    existing.map_url !== input.mapUrl;

  const nextVerificationStatus: BranchVerificationStatus = addressChanged
    ? "pending"
    : existing.verification_status;

  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { error } = await supabase
      .from("branches")
      .update({
        name: input.name,
        address: input.address,
        city: input.city,
        landmark: input.landmark,
        phone: input.phone,
        whatsapp_digits: e164Wa,
        business_hours: input.businessHours,
        map_url: input.mapUrl,
        latitude: input.latitude,
        longitude: input.longitude,
        manager_name: input.managerName,
        manager_phone: input.managerPhone,
        verification_status: nextVerificationStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("slug", slug);

    if (error) throw new Error(error.message);

    await supabase.from("audit_logs").insert({
      actor_user_id: actor.id,
      actor_name: actor.name,
      actor_role: actor.role,
      entity_type: "branch",
      entity_id: slug,
      action: "update_branch",
      previous_value: JSON.stringify({
        name: existing.name,
        address: existing.address,
        city: existing.city,
        phone: existing.phone,
        verification_status: existing.verification_status,
      }),
      new_value: JSON.stringify({
        name: input.name,
        address: input.address,
        city: input.city,
        phone: input.phone,
        verification_status: nextVerificationStatus,
      }),
      reason: addressChanged
        ? "Location fields modified; verification set to pending"
        : "Branch details updated",
    });

    return (await getBranchBySlug(slug))!;
  }

  const db = getDb();
  db.exec("BEGIN");
  try {
    db.prepare(`
      UPDATE branches
      SET name = ?, address = ?, city = ?, landmark = ?,
          phone = ?, whatsapp_digits = ?, business_hours = ?,
          map_url = ?, latitude = ?, longitude = ?,
          manager_name = ?, manager_phone = ?,
          verification_status = ?,
          updated_at = datetime('now')
      WHERE slug = ?
    `).run(
      input.name,
      input.address,
      input.city,
      input.landmark,
      input.phone,
      e164Wa,
      input.businessHours,
      input.mapUrl,
      input.latitude,
      input.longitude,
      input.managerName,
      input.managerPhone,
      nextVerificationStatus,
      slug,
    );

    db.prepare(`
      INSERT INTO audit_logs (
        actor_user_id, actor_name, actor_role, entity_type, entity_id,
        action, previous_value, new_value, reason
      ) VALUES (?, ?, ?, 'branch', ?, 'update_branch', ?, ?, ?)
    `).run(
      actor.id,
      actor.name,
      actor.role,
      slug,
      JSON.stringify({
        name: existing.name,
        address: existing.address,
        city: existing.city,
        phone: existing.phone,
        verification_status: existing.verification_status,
      }),
      JSON.stringify({
        name: input.name,
        address: input.address,
        city: input.city,
        phone: input.phone,
        verification_status: nextVerificationStatus,
      }),
      addressChanged
        ? "Location fields modified; verification set to pending"
        : "Branch details updated",
    );

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  return (await getBranchBySlug(slug))!;
}

export async function setBranchVerificationStatus(
  slug: string,
  decision: BranchVerificationStatus,
  notes: string,
  actor: SessionUser,
): Promise<BranchRecord> {
  const existing = await getBranchBySlug(slug);
  if (!existing) {
    throw new Error("Branch not found");
  }

  if (decision === "approved" && (!existing.address.trim() || !existing.city.trim())) {
    throw new Error("Cannot approve verification without a non-empty street address and city.");
  }

  const action =
    decision === "approved"
      ? "approve_verification"
      : decision === "rejected"
        ? "reject_verification"
        : "reset_pending";

  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { error } = await supabase
      .from("branches")
      .update({
        verification_status: decision,
        verification_notes: notes,
        verified_by_user_id: actor.id,
        verified_at: decision === "approved" ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("slug", slug);

    if (error) throw new Error(error.message);

    await supabase.from("audit_logs").insert({
      actor_user_id: actor.id,
      actor_name: actor.name,
      actor_role: actor.role,
      entity_type: "branch",
      entity_id: slug,
      action,
      previous_value: existing.verification_status,
      new_value: decision,
      reason: notes || `Owner set status to ${decision}`,
    });

    return (await getBranchBySlug(slug))!;
  }

  const db = getDb();
  db.exec("BEGIN");
  try {
    db.prepare(`
      UPDATE branches
      SET verification_status = ?,
          verification_notes = ?,
          verified_by_user_id = ?,
          verified_at = CASE WHEN ? = 'approved' THEN datetime('now') ELSE NULL END,
          updated_at = datetime('now')
      WHERE slug = ?
    `).run(decision, notes, actor.id, decision, slug);

    db.prepare(`
      INSERT INTO audit_logs (
        actor_user_id, actor_name, actor_role, entity_type, entity_id,
        action, previous_value, new_value, reason
      ) VALUES (?, ?, ?, 'branch', ?, ?, ?, ?, ?)
    `).run(
      actor.id,
      actor.name,
      actor.role,
      slug,
      action,
      existing.verification_status,
      decision,
      notes || `Owner set status to ${decision}`,
    );

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  return (await getBranchBySlug(slug))!;
}

export async function updateBusinessSettings(
  input: Partial<BusinessSettingsRecord>,
  actor: SessionUser,
): Promise<BusinessSettingsRecord> {
  const previous = await getBusinessSettings();

  const entries: Array<[keyof BusinessSettingsRecord, string | undefined]> = [
    ["founder_name", input.founder_name],
    ["manager_name", input.manager_name],
    ["gstin", input.gstin],
    ["support_email", input.support_email],
    ["payment_policy", input.payment_policy],
    ["warranty_policy", input.warranty_policy],
  ];

  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const rows = entries
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => ({
        key: k,
        value: v!.trim(),
        updated_by_user_id: actor.id,
        updated_at: new Date().toISOString(),
      }));

    if (rows.length > 0) {
      const { error } = await supabase.from("business_settings").upsert(rows, {
        onConflict: "key",
      });
      if (error) throw new Error(error.message);
    }

    const updated = await getBusinessSettings();
    await supabase.from("audit_logs").insert({
      actor_user_id: actor.id,
      actor_name: actor.name,
      actor_role: actor.role,
      entity_type: "business_settings",
      entity_id: "global",
      action: "update_policies",
      previous_value: JSON.stringify(previous),
      new_value: JSON.stringify(updated),
      reason: "Owner updated leadership/policies",
    });
    return updated;
  }

  const db = getDb();
  db.exec("BEGIN");
  try {
    const upsert = db.prepare(`
      INSERT INTO business_settings (key, value, updated_by_user_id, updated_at)
      VALUES (?, ?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_by_user_id = excluded.updated_by_user_id,
        updated_at = datetime('now')
    `);

    for (const [k, v] of entries) {
      if (v !== undefined) {
        upsert.run(k, v.trim(), actor.id);
      }
    }

    const updated = await getBusinessSettings();
    db.prepare(`
      INSERT INTO audit_logs (
        actor_user_id, actor_name, actor_role, entity_type, entity_id,
        action, previous_value, new_value, reason
      ) VALUES (?, ?, ?, 'business_settings', 'global', 'update_policies', ?, ?, ?)
    `).run(
      actor.id,
      actor.name,
      actor.role,
      JSON.stringify(previous),
      JSON.stringify(updated),
      "Owner updated leadership/policies",
    );

    db.exec("COMMIT");
    return updated;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function resolveBranchMapUrl(branch: BranchRecord): string | null {
  const rawUrl = branch.map_url.trim();
  if (rawUrl.startsWith("https://") || rawUrl.startsWith("http://")) {
    return rawUrl;
  }
  const lat = branch.latitude.trim();
  const lng = branch.longitude.trim();
  if (lat && lng) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
  }
  return null;
}
