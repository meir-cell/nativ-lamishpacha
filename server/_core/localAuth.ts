import type { Request } from "express";
import type { User } from "../../drizzle/schema";
import { registrations } from "../../drizzle/schema";
import { jwtVerify } from "jose";
import { parse } from "cookie";
import { eq } from "drizzle-orm";
import { getDb, getUserByOpenId } from "../db";
import { COOKIE_NAME } from "../../shared/const";
import { ENV } from "./env";

export async function authenticateLocalRequest(req: Request): Promise<User | null> {
  if (!process.env.JWT_SECRET) return null;
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  const cookies = parse(req.headers.cookie || "");
  if (cookies.admin_session) {
    try {
      const { payload } = await jwtVerify(cookies.admin_session, secret, { algorithms: ["HS256"] });
      if (payload.role === "admin" && typeof payload.username === "string" && payload.username === (process.env.ADMIN_USERNAME || "ynr@college.org")) {
        const now = new Date();
        return { id: -1, openId: "local-admin", name: payload.username, email: ENV.ownerEmail || null, loginMethod: "local", role: "admin", createdAt: now, updatedAt: now, lastSignedIn: now };
      }
    } catch { /* Try a regular course session next. */ }
  }
  const token = req.headers["x-course-token"];
  if (typeof token === "string") {
    try {
      const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
      if (typeof payload.id === "number" && typeof payload.email === "string") {
        const db = await getDb();
        if (db) {
          const [registration] = await db.select().from(registrations).where(eq(registrations.id, payload.id)).limit(1);
          if (registration && registration.email === payload.email) {
            const now = new Date();
            return { id: registration.id, openId: `course:${registration.id}`, name: registration.fullName, email: registration.email, loginMethod: "local", role: "user", createdAt: registration.createdAt, updatedAt: now, lastSignedIn: now };
          }
        }
      }
    } catch { /* Invalid course credentials do not authenticate. */ }
  }
  // Previously issued signed sessions can use existing local records. Never
  // synchronize identity or send credentials to an external OAuth provider.
  if (cookies[COOKIE_NAME]) {
    try {
      const { payload } = await jwtVerify(cookies[COOKIE_NAME]!, secret, { algorithms: ["HS256"] });
      if (typeof payload.openId === "string" && !payload.openId.startsWith("cron_")) return await getUserByOpenId(payload.openId) || null;
    } catch { /* Invalid legacy session. */ }
  }
  return null;
}
