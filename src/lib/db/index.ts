import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "./schema";
import { seedIfEmpty } from "./seed";

const globalForDb = globalThis as unknown as {
  __ssfDb?: DatabaseSync;
};

export function getDb(): DatabaseSync {
  if (globalForDb.__ssfDb) {
    return globalForDb.__ssfDb;
  }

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
