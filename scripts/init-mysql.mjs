#!/usr/bin/env node
/**
 * One-click MySQL Schema & Seed Initializer
 * Reads db/schema.mysql.sql and db/seed.json and populates all 29 tables in MySQL.
 */
import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";

const ROOT = process.cwd();
const DDL_PATH = path.join(ROOT, "db", "schema.mysql.sql");
const SEED_PATH = path.join(ROOT, "db", "seed.json");
const CATALOG_PATH = path.join(
  ROOT,
  ".agents",
  "skills",
  "px-mart-erp-copilot",
  "references",
  "schema-catalog.json"
);

async function main() {
  const host = process.env.MYSQL_HOST || "127.0.0.1";
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || "root";
  const password = process.env.MYSQL_PASSWORD || "";
  const database = process.env.MYSQL_DATABASE || "px_mart_erp";

  console.log(`Connecting to MySQL at ${user}@${host}:${port}...`);
  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: true,
    charset: "utf8mb4",
  });

  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await conn.query(`USE \`${database}\`;`);

  const ddl = fs.readFileSync(DDL_PATH, "utf-8");
  await conn.query("SET FOREIGN_KEY_CHECKS = 0;");
  await conn.query(ddl);

  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, "utf-8"));
  const seed = JSON.parse(fs.readFileSync(SEED_PATH, "utf-8"));

  // Truncate in reverse order and insert in topological order
  for (const tname of [...catalog.ddl_creation_order].reverse()) {
    await conn.query(`TRUNCATE TABLE \`${tname}\`;`);
  }

  for (const tname of catalog.ddl_creation_order) {
    const rows = seed[tname] || [];
    if (rows.length === 0) continue;
    const cols = Object.keys(rows[0]);
    const placeholders = cols.map(() => "?").join(", ");
    const colList = cols.map((c) => `\`${c}\``).join(", ");
    const sql = `INSERT INTO \`${tname}\` (${colList}) VALUES (${placeholders})`;
    for (const row of rows) {
      await conn.execute(
        sql,
        cols.map((c) => (row[c] === undefined ? null : row[c]))
      );
    }
    console.log(`  Seeded ${tname}: ${rows.length} rows`);
  }

  await conn.query("SET FOREIGN_KEY_CHECKS = 1;");
  await conn.end();
  console.log(`Done! MySQL database '${database}' initialized with 29 tables.`);
}

main().catch((err) => {
  console.error("MySQL initialization failed:", err.message);
  process.exit(1);
});
