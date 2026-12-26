import { getDb } from "@/lib/db";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type {
  AppointmentRecord,
  AppointmentServiceType,
  AppointmentStatus,
} from "./types";

function mapAppointment(row: Record<string, unknown>): AppointmentRecord {
  return {
    id: Number(row.id),
    reference_code: String(row.reference_code),
    branch_slug: String(row.branch_slug ?? "primary"),
    service_type: String(row.service_type) as AppointmentServiceType,
    customer_name: String(row.customer_name),
    customer_phone: String(row.customer_phone),
    customer_email: String(row.customer_email ?? ""),
    locality: String(row.locality ?? ""),
    preferred_date: String(row.preferred_date),
    preferred_slot: String(row.preferred_slot),
    notes: String(row.notes ?? ""),
    status: String(row.status ?? "pending") as AppointmentStatus,
    assigned_staff: String(row.assigned_staff ?? "Chandrabhan Ramsamujh Chaurasiya"),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function generateAppointmentCode(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SSF-APT-${new Date().getFullYear()}-${rand}`;
}

export interface CreateAppointmentInput {
  branchSlug: string;
  serviceType: AppointmentServiceType;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  locality?: string;
  preferredDate: string;
  preferredSlot: string;
  notes?: string;
}

export async function createAppointment(
  input: CreateAppointmentInput,
): Promise<AppointmentRecord> {
  const supabase = createSupabaseAdminClient();
  let refCode = generateAppointmentCode();

  if (supabase) {
    for (let i = 0; i < 5; i++) {
      const { data: existing } = await supabase
        .from("appointments")
        .select("id")
        .eq("reference_code", refCode)
        .maybeSingle();
      if (!existing) break;
      refCode = generateAppointmentCode();
    }

    const { data, error } = await supabase
      .from("appointments")
      .insert({
        reference_code: refCode,
        branch_slug: input.branchSlug,
        service_type: input.serviceType,
        customer_name: input.customerName.trim(),
        customer_phone: input.customerPhone.trim(),
        customer_email: input.customerEmail?.trim() ?? "",
        locality: input.locality?.trim() ?? "",
        preferred_date: input.preferredDate.trim(),
        preferred_slot: input.preferredSlot.trim(),
        notes: input.notes?.trim() ?? "",
        status: "pending",
        assigned_staff: "Chandrabhan Ramsamujh Chaurasiya",
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to book appointment");
    }
    return mapAppointment(data);
  }

  const db = getDb();
  while (db.prepare("SELECT id FROM appointments WHERE reference_code = ?").get(refCode)) {
    refCode = generateAppointmentCode();
  }

  const res = db
    .prepare(`
      INSERT INTO appointments (
        reference_code, branch_slug, service_type, customer_name, customer_phone,
        customer_email, locality, preferred_date, preferred_slot, notes, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `)
    .run(
      refCode,
      input.branchSlug,
      input.serviceType,
      input.customerName.trim(),
      input.customerPhone.trim(),
      input.customerEmail?.trim() ?? "",
      input.locality?.trim() ?? "",
      input.preferredDate.trim(),
      input.preferredSlot.trim(),
      input.notes?.trim() ?? "",
    );

  const created = db
    .prepare("SELECT * FROM appointments WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  if (!created) throw new Error("Failed to load appointment");
  return mapAppointment(created);
}

export async function listAppointments(): Promise<AppointmentRecord[]> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("appointments")
      .select("*")
      .order("id", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapAppointment);
  }

  const db = getDb();
  const rows = db.prepare("SELECT * FROM appointments ORDER BY id DESC").all();
  return rows.map(mapAppointment);
}

export async function updateAppointmentStatus(
  id: number,
  status: AppointmentStatus,
): Promise<AppointmentRecord | null> {
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("appointments")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapAppointment(data) : null;
  }

  const db = getDb();
  const res = db
    .prepare("UPDATE appointments SET status = ?, updated_at = datetime('now') WHERE id = ?")
    .run(status, id);
  if (Number(res.changes) === 0) return null;
  const updated = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id);
  return updated ? mapAppointment(updated) : null;
}
