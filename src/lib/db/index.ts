import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import { SCHEMA_SQL } from "./schema";
import { seedIfEmpty } from "./seed";

const globalForDb = globalThis as unknown as {
  __ssfDb?: DatabaseSyncType;
};

function loadDatabaseSync(): typeof import("node:sqlite").DatabaseSync {
  const getBuiltin = (
    process as unknown as { getBuiltinModule?: (id: string) => unknown }
  ).getBuiltinModule;
  const mod = getBuiltin?.("node:sqlite") as typeof import("node:sqlite") | undefined;
  if (mod?.DatabaseSync) {
    return mod.DatabaseSync;
  }
  throw new Error(
    "Local SQLite fallback requires Node 22.5+ (node:sqlite) or configured Supabase credentials.",
  );
}

export function getDb(): DatabaseSyncType {
  if (globalForDb.__ssfDb) {
    return globalForDb.__ssfDb;
  }

  const DatabaseSync = loadDatabaseSync();
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, "ssf.db");
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA_SQL);
  seedIfEmpty(db);

  globalForDb.__ssfDb = db;
  return db;
}
