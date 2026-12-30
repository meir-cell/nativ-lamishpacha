import bcrypt from "bcryptjs";
import { getDb } from "./db";

async function client() {
  const db = await getDb();
  if (!db) throw new Error("Administrator database unavailable");
  return (db as any).$client.promise();
}

export async function verifyAdminPassword(username: string, password: string): Promise<boolean> {
  const db = await client();
  const [rows] = await db.execute("SELECT passwordHash FROM admin_credentials WHERE username = ? LIMIT 1", [username]);
  if (rows.length) return bcrypt.compare(password, rows[0].passwordHash);
  const configured = process.env.ADMIN_PASSWORD;
  return Boolean(configured && password === configured);
}

/** Consume the reset token and save a one-way password hash in one transaction. */
export async function resetAdminPassword(token: string, username: string, password: string): Promise<boolean> {
  const passwordHash = await bcrypt.hash(password, 12);
  const db = await client();
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      "SELECT id FROM admin_password_reset_tokens WHERE token = ? AND usedAt IS NULL AND expiresAt > NOW() FOR UPDATE", [token]
    );
    if (!rows.length) { await connection.rollback(); return false; }
    await connection.execute(
      "INSERT INTO admin_credentials (username, passwordHash) VALUES (?, ?) ON DUPLICATE KEY UPDATE passwordHash = VALUES(passwordHash)", [username, passwordHash]
    );
    await connection.execute("UPDATE admin_password_reset_tokens SET usedAt = NOW() WHERE id = ?", [rows[0].id]);
    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally { connection.release(); }
}
