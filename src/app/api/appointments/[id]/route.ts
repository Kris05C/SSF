import { NextResponse } from "next/server";
import { z } from "zod";
import { updateAppointmentStatus } from "@/lib/appointments";
import { getSessionUser, isStaffRole } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/http";

const patchAppointmentSchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!isStaffRole(user.role)) {
    return NextResponse.json({ error: "Forbidden: staff access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const appointmentId = Number(id);
  if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
    return NextResponse.json({ error: "Invalid appointment ID" }, { status: 400 });
  }

  const json = await parseJsonBody(request);
  if (!json.ok) return json.response;
  const parsed = patchAppointmentSchema.safeParse(json.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid appointment status" }, { status: 400 });
  }

  const updated = await updateAppointmentStatus(appointmentId, parsed.data.status);
  if (!updated) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, appointment: updated });
}
