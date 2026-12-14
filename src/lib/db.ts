import fs from "fs";
import path from "path";
import { isMysqlEnabled, readAllFromMysql, writeAllToMysql } from "@/lib/mysql";
import type { ErpTableMap, ErpTableName } from "@/types/erp";

export type ErpDatabase = {
  [K in ErpTableName]: ErpTableMap[K][];
};

const DB_DIR = path.join(process.cwd(), "db");
const SEED_PATH = path.join(DB_DIR, "seed.json");
const RUNTIME_DB_PATH = path.join(DB_DIR, "runtime-db.json");

function ensureRuntimeDb(): void {
  if (!fs.existsSync(RUNTIME_DB_PATH)) {
    const seedRaw = fs.readFileSync(SEED_PATH, "utf-8");
    fs.writeFileSync(RUNTIME_DB_PATH, seedRaw, "utf-8");
  }
}

export async function readDb(): Promise<ErpDatabase> {
  if (isMysqlEnabled()) {
    return readAllFromMysql();
  }
  ensureRuntimeDb();
  const raw = fs.readFileSync(RUNTIME_DB_PATH, "utf-8");
  return JSON.parse(raw) as ErpDatabase;
}

export async function writeDb(data: ErpDatabase): Promise<void> {
  if (isMysqlEnabled()) {
    await writeAllToMysql(data);
    return;
  }
  fs.writeFileSync(RUNTIME_DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

export async function resetDbToSeed(): Promise<ErpDatabase> {
  const seedRaw = fs.readFileSync(SEED_PATH, "utf-8");
  const parsed = JSON.parse(seedRaw) as ErpDatabase;
  if (isMysqlEnabled()) {
    await writeAllToMysql(parsed);
    return parsed;
  }
  fs.writeFileSync(RUNTIME_DB_PATH, seedRaw, "utf-8");
  return parsed;
}
