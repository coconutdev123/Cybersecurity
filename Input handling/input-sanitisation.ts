//bind value as parameters not as string concatenation to prevent SQL injection
//avoid manual sanitisation of input values, use parameterized queries instead

import {Pool} from "pg";

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function FindUserEmail(email: string, tenantId: string){
  const { rows } = await pool.query<{ id: string; email: string }>(
    'SELECT id, email FROM users WHERE email = $1 AND tenant_id = $2',
    [email, tenantId],
  );
  return rows[0] ?? null;
}

// ✅ MySQL (mysql2): generated placeholders, values still bound
export async function findUsersByIds(ids: number[]) {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => '?').join(', '); // only '?' characters, no data
  const [rows] = await mysql.execute(
    `SELECT id, email FROM users WHERE id IN (${placeholders})`,
    ids,
  );
  return rows;
}

