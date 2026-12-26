import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  loadEnvLocal();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local or environment.",
    );
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const devOwnerPass = process.env.DEV_OWNER_PASSWORD || "SsfOwner#2026";
  const devManagerPass = process.env.DEV_MANAGER_PASSWORD || "SsfManager#2026";
  const devCustomerPass = process.env.DEV_CUSTOMER_PASSWORD || "SsfCustomer#2026";

  const seedUsers = [
    {
      name: "Owner Account",
      email: "owner@shivsagarfurniture.local",
      phone: "+91 9819957018",
      password_hash: hashPassword(devOwnerPass),
      role: "owner",
      branch_scope: "all",
    },
    {
      name: "Branch Manager Account",
      email: "manager@shivsagarfurniture.local",
      phone: "+91 7559315089",
      password_hash: hashPassword(devManagerPass),
      role: "manager",
      branch_scope: "primary",
    },
    {
      name: "Aarav Customer",
      email: "customer@shivsagarfurniture.local",
      phone: "+91 98201 11111",
      password_hash: hashPassword(devCustomerPass),
      role: "customer",
      branch_scope: null,
    },
    {
      name: "Meera Customer",
      email: "customer2@shivsagarfurniture.local",
      phone: "+91 98201 22222",
      password_hash: hashPassword(devCustomerPass),
      role: "customer",
      branch_scope: null,
    },
  ];

  for (const u of seedUsers) {
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("email", u.email)
      .maybeSingle();

    if (!existing) {
      const { error } = await supabase.from("users").insert(u);
      if (error) {
        console.error(`Failed inserting ${u.email}:`, error.message);
      } else {
        console.log(`Seeded user: ${u.email} (${u.role})`);
      }
    } else {
      console.log(`Skipped existing user: ${u.email}`);
    }
  }

  console.log("Supabase user seeding complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
