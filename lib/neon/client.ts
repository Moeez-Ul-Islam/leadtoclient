import { neon } from "@neondatabase/serverless";

export function getNeonSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is not configured");
  return neon(databaseUrl);
}

export async function checkNeonConnection() {
  const sql = getNeonSql();
  const rows = await sql`select 1 as ok`;
  return rows[0]?.ok === 1;
}
