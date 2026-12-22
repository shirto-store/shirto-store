import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/db";
import { adminSessions } from "@/db/schema";
import { ADMIN_COOKIE_NAME } from "@/lib/constants";
import { ensureDbReady, getSessionByHash } from "@/db/queries";

export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createAdminSession() {
  await ensureDbReady();
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000);
  await db.insert(adminSessions).values({
    tokenHash: hashSessionToken(token),
    expiresAt,
  });
  return token;
}

export async function isAdminAuthenticated() {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  const session = await getSessionByHash(hashSessionToken(token));
  return Boolean(session);
}
