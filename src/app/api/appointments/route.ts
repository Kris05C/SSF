import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { createAppointment, listAppointments } from "@/lib/appointments";
import { getSessionUser, isStaffRole } from "@/lib/auth/session";
import { parseJsonBody } from "@/lib/http";

const appointmentSchema = z.object({
  branchSlug: z.enum(["primary", "secondary"]).default("primary"),
  serviceType: z.enum(["showroom_visit", "home_measurement", "video_consultation"]),
  customerName: z.string().trim().min(2, "Please enter your full name").max(120),
  customerPhone: z.string().trim().min(7, "Please enter a valid phone or WhatsApp number").max(25),
  customerEmail: z.string().trim().email().max(150).optional().or(z.literal("")),
  locality: z.string().trim().max(120).optional().default(""),
  preferredDate: z.string().trim().min(4, "Select a preferred date").max(30),
  preferredSlot: z.string().trim().min(3, "Select a preferred time slot").max(60),
  notes: z.string().trim().max(1200).optional().default(""),
});

export async function GET() {
  await connection();
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!isStaffRole(user.role)) {
    return NextResponse.json({ error: "Forbidden: staff access required" }, { status: 403 });
  }

  const appointments = await listAppointments();
  return NextResponse.json({ appointments });
}

export async function POST(request: Request) {
  try {
    const json = await parseJsonBody(request);
    if (!json.ok) return json.response;
    const parsed = appointmentSchema.safeParse(json.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your booking details", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const appointment = await createAppointment(parsed.data);
    return NextResponse.json(
      { ok: true, appointment, referenceCode: appointment.reference_code },
      { status: 201 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to book appointment";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
