/** Shared administrator-session validation for content-management routes. */
import { TRPCError } from "@trpc/server";
import { jwtVerify } from "jose";

export async function verifyAdmin(ctx: any): Promise<void> {
  const token = ctx.req?.cookies?.admin_session;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Admin session required" });
  }
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
    if (payload.role !== "admin" || payload.username !== (process.env.ADMIN_USERNAME || "ynr@college.org")) {
      throw new Error("Administrator identity required");
    }
  } catch {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid or expired admin session" });
  }
}
