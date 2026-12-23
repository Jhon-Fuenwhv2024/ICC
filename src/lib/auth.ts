import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "./db";
import type { Role } from "./constants";

export const SESSION_COOKIE = "icc_session";
const SESSION_DAYS = 7;

export type SessionUser = {
  id: number;
  email: string;
  full_name: string;
  phone: string | null;
  role: Role;
  ministry_id: number | null;
  ministry_name: string | null;
  active: boolean;
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await sql("insert into sessions (user_id, token_hash, expires_at) values ($1, $2, $3)", [
    userId,
    hashToken(token),
    expires.toISOString(),
  ]);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await sql("delete from sessions where token_hash = $1", [hashToken(token)]);
  }
  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await sql<SessionUser>(
    `select u.id, u.email, u.full_name, u.phone, u.role, u.ministry_id, m.name as ministry_name, u.active
     from sessions s
     join users u on u.id = s.user_id
     left join ministries m on m.id = u.ministry_id
     where s.token_hash = $1 and s.expires_at > now() and u.active = true`,
    [hashToken(token)],
  );
  return rows[0] ?? null;
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(roles: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/");
  return user;
}

export function canManageInventory(user: SessionUser, ministryId: number | null): boolean {
  if (user.role === "admin") return true;
  if (user.role === "leader") return user.ministry_id != null && user.ministry_id === ministryId;
  return false;
}

export function canSchedule(user: SessionUser): boolean {
  return user.role === "admin" || user.role === "leader";
}
