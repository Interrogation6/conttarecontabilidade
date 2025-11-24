import "dotenv/config";
import fs from "fs";
import path from "path";
import pool from "../config/database.js";

async function run() {
  const sqlPath = path.resolve(path.dirname(new URL(import.meta.url).pathname), "./createAuthTables.sql");
  const sql = fs.readFileSync(sqlPath, "utf-8");
  await pool.query(sql);
  console.log("Tabelas de autenticação criadas/garantidas.");
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});


