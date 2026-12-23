"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canManageInventory, canSchedule, createSession, destroySession, requireRole, requireUser } from "@/lib/auth";
import {
  CATEGORIES,
  EVENT_TYPES,
  MAINT_KINDS,
  ROLES,
  STATUSES,
  type Attendance,
  type Category,
  type EventType,
  type ItemStatus,
  type MaintKind,
  type Role,
} from "@/lib/constants";
import { sql } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { getInventoryItemById } from "@/lib/queries";
import { isHexColor } from "@/lib/brand";
import { detectImageMime } from "@/lib/settings";

function text(form: FormData, key: string): string {
  return String(form.get(key) ?? "").trim();
}

function optional(form: FormData, key: string): string | null {
  const value = text(form, key);
  return value === "" ? null : value;
}

function intOrNull(form: FormData, key: string): number | null {
  const value = text(form, key);
  if (!value) return null;
  const n = Number(value);
  return Number.isInteger(n) ? n : null;
}

function refresh(paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

export async function loginAction(form: FormData) {
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password) redirect("/login?error=1");

  const attempts = await sql<{ count: string }>(
    `select count(*)::text as count from login_attempts
     where email = $1 and success = false and attempted_at > now() - interval '15 minutes'`,
    [email],
  );
  if (Number(attempts[0]?.count ?? 0) >= 8) redirect("/login?error=locked");

  const users = await sql<{ id: number; password_hash: string; active: boolean }>(
    "select id, password_hash, active from users where email = $1",
    [email],
  );
  const user = users[0];
  const ok = user && user.active ? await verifyPassword(password, user.password_hash) : false;
  await sql("insert into login_attempts (email, success) values ($1, $2)", [email, Boolean(ok)]);
  if (!ok || !user) redirect("/login?error=1");
  await createSession(user.id);
  redirect("/");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function changePasswordAction(form: FormData) {
  const user = await requireUser();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (next.length < 8 || next !== confirm) redirect("/cuenta?error=password");
  const rows = await sql<{ password_hash: string }>("select password_hash from users where id = $1", [user.id]);
  const ok = rows[0] ? await verifyPassword(current, rows[0].password_hash) : false;
  if (!ok) redirect("/cuenta?error=actual");
  await sql("update users set password_hash = $1 where id = $2", [await hashPassword(next), user.id]);
  await sql("delete from sessions where user_id = $1", [user.id]);
  await destroySession();
  redirect("/login?changed=1");
}

export async function saveUserAction(form: FormData) {
  const actor = await requireRole(["admin"]);
  const id = intOrNull(form, "id");
  const email = text(form, "email").toLowerCase();
  const fullName = text(form, "full_name");
  const phone = optional(form, "phone");
  const role = text(form, "role") as Role;
  const ministryId = intOrNull(form, "ministry_id");
  const password = String(form.get("password") ?? "");
  const active = text(form, "active") !== "0";
  if (!email || !fullName || !ROLES.includes(role)) redirect("/usuarios?error=1");
  if (role !== "admin" && !ministryId) redirect("/usuarios?error=ministerio");

  if (id) {
    await sql(
      `update users set email = $1, full_name = $2, phone = $3, role = $4, ministry_id = $5, active = $6
       where id = $7`,
      [email, fullName, phone, role, role === "admin" ? ministryId : ministryId, active, id],
    );
    if (password.length >= 8) {
      await sql("update users set password_hash = $1 where id = $2", [await hashPassword(password), id]);
      await sql("delete from sessions where user_id = $1", [id]);
    }
  } else {
    if (password.length < 8) redirect("/usuarios?error=password");
    await sql(
      `insert into users (email, password_hash, full_name, phone, role, ministry_id, active)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [email, await hashPassword(password), fullName, phone, role, role === "admin" ? ministryId : ministryId, active],
    );
  }
  void actor;
  refresh(["/usuarios", "/"]);
  redirect("/usuarios");
}

export async function saveItemAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  const id = intOrNull(form, "id");
  const name = text(form, "name");
  const category = text(form, "category") as Category;
  const status = text(form, "status") as ItemStatus;
  const ministryId = user.role === "leader" ? user.ministry_id : intOrNull(form, "ministry_id");
  if (!name || !CATEGORIES.includes(category) || !STATUSES.includes(status) || !ministryId) {
    redirect(id ? `/inventario/${id}?error=1` : "/inventario/nuevo?error=1");
  }
  if (!canManageInventory(user, ministryId)) redirect("/inventario");

  const values = [
    name,
    category,
    optional(form, "brand_model"),
    optional(form, "serial_number"),
    optional(form, "location"),
    status,
    intOrNull(form, "responsible_user_id"),
    ministryId,
    optional(form, "notes"),
    text(form, "registered_at") || null,
  ];

  if (id) {
    const existing = await getInventoryItemById(id);
    if (!existing || !canManageInventory(user, existing.ministry_id)) redirect("/inventario");
    await sql(
      `update inventory_items set name=$1, category=$2, brand_model=$3, serial_number=$4, location=$5,
        status=$6, responsible_user_id=$7, ministry_id=$8, notes=$9, registered_at=coalesce($10::date, registered_at),
        updated_at=now()
       where id=$11`,
      [...values, id],
    );
    refresh(["/inventario", `/inventario/${id}`, "/"]);
    redirect(`/inventario/${id}`);
  }

  const inserted = await sql<{ id: number }>(
    `insert into inventory_items
      (name, category, brand_model, serial_number, location, status, responsible_user_id, ministry_id, notes, registered_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9, coalesce($10::date, current_date))
     returning id`,
    values,
  );
  refresh(["/inventario", "/"]);
  redirect(`/inventario/${inserted[0].id}`);
}

export async function deleteItemAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  const id = intOrNull(form, "id");
  if (!id) redirect("/inventario");
  const existing = await getInventoryItemById(id);
  if (!existing || !canManageInventory(user, existing.ministry_id)) redirect("/inventario");
  await sql("delete from inventory_items where id = $1", [id]);
  refresh(["/inventario", "/mantenimiento", "/"]);
  redirect("/inventario");
}

export async function saveLoanAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  const itemId = intOrNull(form, "item_id");
  if (!itemId) redirect("/inventario");
  const item = await getInventoryItemById(itemId);
  if (!item || !canManageInventory(user, item.ministry_id)) redirect("/inventario");
  const holderName = text(form, "holder_name");
  const checkout = text(form, "checkout_date");
  if (!holderName || !checkout) redirect(`/inventario/${itemId}?error=prestamo`);
  await sql(
    `insert into inventory_loans (item_id, holder_user_id, holder_name, checkout_date, return_date, notes, recorded_by)
     values ($1,$2,$3,$4,$5,$6,$7)`,
    [
      itemId,
      intOrNull(form, "holder_user_id"),
      holderName,
      checkout,
      optional(form, "return_date"),
      optional(form, "notes"),
      user.id,
    ],
  );
  if (!optional(form, "return_date")) {
    await sql("update inventory_items set status = 'prestado', updated_at = now() where id = $1", [itemId]);
  }
  refresh([`/inventario/${itemId}`, "/inventario"]);
  redirect(`/inventario/${itemId}`);
}

export async function returnLoanAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  const loanId = intOrNull(form, "loan_id");
  const itemId = intOrNull(form, "item_id");
  if (!loanId || !itemId) redirect("/inventario");
  const item = await getInventoryItemById(itemId);
  if (!item || !canManageInventory(user, item.ministry_id)) redirect("/inventario");
  await sql("update inventory_loans set return_date = current_date where id = $1 and item_id = $2 and return_date is null", [
    loanId,
    itemId,
  ]);
  const open = await sql<{ count: string }>(
    "select count(*)::text as count from inventory_loans where item_id = $1 and return_date is null",
    [itemId],
  );
  if (Number(open[0]?.count ?? 0) === 0 && item.status === "prestado") {
    await sql("update inventory_items set status = 'operativo', updated_at = now() where id = $1", [itemId]);
  }
  refresh([`/inventario/${itemId}`, "/inventario"]);
  redirect(`/inventario/${itemId}`);
}

export async function saveScheduleAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  const itemId = intOrNull(form, "item_id");
  if (!itemId) redirect("/mantenimiento");
  const item = await getInventoryItemById(itemId);
  if (!item || !canManageInventory(user, item.ministry_id)) redirect("/mantenimiento");
  const intervalValue = Number(text(form, "interval_value"));
  const intervalUnit = text(form, "interval_unit");
  const nextDue = optional(form, "next_due_date");
  if (!Number.isInteger(intervalValue) || intervalValue < 1 || (intervalUnit !== "days" && intervalUnit !== "months")) {
    redirect(`/inventario/${itemId}?error=plan`);
  }
  await sql(
    `insert into maintenance_schedules (item_id, interval_value, interval_unit, next_due_date)
     values ($1,$2,$3,$4)
     on conflict (item_id) do update set interval_value = excluded.interval_value,
       interval_unit = excluded.interval_unit, next_due_date = excluded.next_due_date`,
    [itemId, intervalValue, intervalUnit, nextDue],
  );
  refresh([`/inventario/${itemId}`, "/mantenimiento", "/"]);
  redirect(`/inventario/${itemId}`);
}

export async function saveMaintenanceAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  const itemId = intOrNull(form, "item_id");
  if (!itemId) redirect("/mantenimiento");
  const item = await getInventoryItemById(itemId);
  if (!item || !canManageInventory(user, item.ministry_id)) redirect("/mantenimiento");
  const kind = text(form, "kind") as MaintKind;
  const description = text(form, "description");
  const performed = text(form, "performed_on");
  if (!MAINT_KINDS.includes(kind) || !description || !performed) redirect(`/inventario/${itemId}?error=mant`);
  let nextDue = optional(form, "next_due_date");
  const schedule = await sql<{ interval_value: number; interval_unit: string }>(
    "select interval_value, interval_unit from maintenance_schedules where item_id = $1",
    [itemId],
  );
  if (!nextDue && schedule[0]) {
    const unit = schedule[0].interval_unit === "months" ? "months" : "days";
    const computed = await sql<{ next: string }>(
      `select ($1::date + ($2::text || ' ' || $3)::interval)::date::text as next`,
      [performed, String(schedule[0].interval_value), unit],
    );
    nextDue = computed[0]?.next ?? null;
  }
  await sql(
    `insert into maintenance_records
      (item_id, performed_on, kind, description, responsible_user_id, responsible_name, next_due_date)
     values ($1,$2,$3,$4,$5,$6,$7)`,
    [itemId, performed, kind, description, user.id, user.full_name, nextDue],
  );
  if (nextDue) {
    await sql(
      `insert into maintenance_schedules (item_id, interval_value, interval_unit, next_due_date)
       values ($1, coalesce((select interval_value from maintenance_schedules where item_id = $1), 90),
               coalesce((select interval_unit from maintenance_schedules where item_id = $1), 'days'), $2)
       on conflict (item_id) do update set next_due_date = excluded.next_due_date`,
      [itemId, nextDue],
    );
  }
  if (kind === "correctivo") {
    await sql("update inventory_items set status = 'operativo', updated_at = now() where id = $1 and status in ('danado','en_mantenimiento')", [itemId]);
  }
  refresh([`/inventario/${itemId}`, "/mantenimiento", "/"]);
  redirect(`/inventario/${itemId}`);
}

export async function deleteMaintenanceAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  const id = intOrNull(form, "id");
  const itemId = intOrNull(form, "item_id");
  if (!id || !itemId) redirect("/mantenimiento");
  const item = await getInventoryItemById(itemId);
  if (!item || !canManageInventory(user, item.ministry_id)) redirect("/mantenimiento");
  await sql("delete from maintenance_records where id = $1 and item_id = $2", [id, itemId]);
  refresh([`/inventario/${itemId}`, "/mantenimiento"]);
  redirect(`/inventario/${itemId}`);
}

export async function saveEventAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  if (!canSchedule(user)) redirect("/agenda");
  const id = intOrNull(form, "id");
  const title = text(form, "title");
  const eventType = text(form, "event_type") as EventType;
  const eventDate = text(form, "event_date");
  if (!title || !EVENT_TYPES.includes(eventType) || !eventDate) redirect("/agenda?error=1");
  const values = [
    title,
    eventType,
    eventDate,
    optional(form, "start_time"),
    optional(form, "end_time"),
    optional(form, "location"),
    optional(form, "description"),
  ];
  if (id) {
    if (user.role !== "admin") {
      const owned = await sql<{ created_by: number | null }>("select created_by from events where id = $1", [id]);
      if (owned[0]?.created_by !== user.id) redirect("/agenda");
    }
    await sql(
      `update events set title=$1, event_type=$2, event_date=$3, start_time=$4, end_time=$5, location=$6, description=$7
       where id=$8`,
      [...values, id],
    );
    refresh(["/agenda", `/agenda/${id}`, "/"]);
    redirect(`/agenda/${id}`);
  }
  const inserted = await sql<{ id: number }>(
    `insert into events (title, event_type, event_date, start_time, end_time, location, description, created_by)
     values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
    [...values, user.id],
  );
  refresh(["/agenda", "/"]);
  redirect(`/agenda/${inserted[0].id}`);
}

export async function deleteEventAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  const id = intOrNull(form, "id");
  if (!id) redirect("/agenda");
  if (user.role !== "admin") {
    const owned = await sql<{ created_by: number | null }>("select created_by from events where id = $1", [id]);
    if (owned[0]?.created_by !== user.id) redirect("/agenda");
  }
  await sql("delete from events where id = $1", [id]);
  refresh(["/agenda", "/mi-servicio", "/"]);
  redirect("/agenda");
}

export async function assignServerAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  const eventId = intOrNull(form, "event_id");
  const userId = intOrNull(form, "user_id");
  const functionName = text(form, "function_name");
  if (!eventId || !userId || !functionName) redirect(`/agenda/${eventId ?? ""}?error=asignar`);
  const target = await sql<{ ministry_id: number | null; role: Role }>(
    "select ministry_id, role from users where id = $1 and active = true",
    [userId],
  );
  if (!target[0]) redirect(`/agenda/${eventId}?error=asignar`);
  if (user.role === "leader" && target[0].ministry_id !== user.ministry_id) redirect(`/agenda/${eventId}`);
  await sql(
    `insert into event_assignments (event_id, user_id, ministry_id, function_name, assigned_by)
     values ($1,$2,$3,$4,$5)
     on conflict (event_id, user_id, function_name) do nothing`,
    [eventId, userId, target[0].ministry_id, functionName, user.id],
  );
  refresh([`/agenda/${eventId}`, "/mi-servicio", "/agenda"]);
  redirect(`/agenda/${eventId}`);
}

export async function deleteAssignmentAction(form: FormData) {
  const user = await requireRole(["admin", "leader"]);
  const id = intOrNull(form, "id");
  const eventId = intOrNull(form, "event_id");
  if (!id || !eventId) redirect("/agenda");
  const rows = await sql<{ ministry_id: number | null }>("select ministry_id from event_assignments where id = $1", [id]);
  if (user.role === "leader" && rows[0]?.ministry_id !== user.ministry_id) redirect(`/agenda/${eventId}`);
  await sql("delete from event_assignments where id = $1", [id]);
  refresh([`/agenda/${eventId}`, "/mi-servicio"]);
  redirect(`/agenda/${eventId}`);
}

export async function respondAssignmentAction(form: FormData) {
  const user = await requireUser();
  const id = intOrNull(form, "id");
  const status = text(form, "attendance_status") as Attendance;
  const note = optional(form, "attendance_note");
  if (!id || (status !== "confirmado" && status !== "no_puede")) redirect("/mi-servicio");
  await sql(
    `update event_assignments set attendance_status = $1, attendance_note = $2
     where id = $3 and user_id = $4`,
    [status, note, id, user.id],
  );
  refresh(["/mi-servicio", "/agenda", "/"]);
  redirect("/mi-servicio");
}

const LOGO_MAX_BYTES = 1_048_576;

export async function saveSettingsAction(form: FormData) {
  await requireRole(["admin"]);
  const fullName = text(form, "full_name");
  const shortName = text(form, "short_name");
  const motto = text(form, "motto") || "Gestión interna";
  const welcome = optional(form, "welcome_message");
  const location = optional(form, "location");
  const accent = text(form, "accent_color").toLowerCase();
  if (!fullName || fullName.length > 120 || !shortName || shortName.length > 40 || motto.length > 80 || !isHexColor(accent)) {
    redirect("/ajustes?error=datos");
  }
  if ((welcome && welcome.length > 240) || (location && location.length > 80)) {
    redirect("/ajustes?error=datos");
  }
  await sql(
    `update church_settings
     set full_name = $1, short_name = $2, motto = $3, welcome_message = $4, location = $5,
         accent_color = $6, updated_at = now()
     where id = 1`,
    [fullName, shortName, motto, welcome, location, accent],
  );
  revalidatePath("/", "layout");
  redirect("/ajustes?ok=datos");
}

export async function uploadLogoAction(form: FormData) {
  await requireRole(["admin"]);
  const file = form.get("logo");
  if (!(file instanceof File) || file.size <= 0 || file.size > LOGO_MAX_BYTES) {
    redirect("/ajustes?error=logo");
  }
  const declared = file.type;
  if (declared && !["image/png", "image/jpeg", "image/webp"].includes(declared)) {
    redirect("/ajustes?error=logo");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectImageMime(bytes);
  if (!mime || (declared && declared !== mime)) {
    redirect("/ajustes?error=logo");
  }
  await sql(
    `update church_settings
     set logo_bytes = $1, logo_mime = $2, logo_updated_at = now(), updated_at = now()
     where id = 1`,
    [Buffer.from(bytes), mime],
  );
  revalidatePath("/", "layout");
  redirect("/ajustes?ok=logo");
}

export async function restoreLogoAction() {
  await requireRole(["admin"]);
  await sql(
    `update church_settings
     set logo_bytes = null, logo_mime = null, logo_updated_at = now(), updated_at = now()
     where id = 1`,
  );
  revalidatePath("/", "layout");
  redirect("/ajustes?ok=restaurado");
}
