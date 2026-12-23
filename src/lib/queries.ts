import { sql } from "./db";
import type { Attendance, Category, EventType, ItemStatus, MaintKind, Role, Urgency } from "./constants";
import type { SessionUser } from "./auth";

export type Ministry = { id: number; name: string; slug: string; description: string | null };

export type UserRow = {
  id: number;
  email: string;
  full_name: string;
  phone: string | null;
  role: Role;
  ministry_id: number | null;
  ministry_name: string | null;
  active: boolean;
};

export type InventoryItem = {
  id: number;
  name: string;
  category: Category;
  brand_model: string | null;
  serial_number: string | null;
  location: string | null;
  status: ItemStatus;
  responsible_user_id: number | null;
  responsible_name: string | null;
  ministry_id: number | null;
  ministry_name: string | null;
  notes: string | null;
  registered_at: string;
};

export type LoanRow = {
  id: number;
  item_id: number;
  holder_user_id: number | null;
  holder_name: string;
  checkout_date: string;
  return_date: string | null;
  notes: string | null;
  recorded_by_name: string | null;
};

export type ScheduleRow = {
  id: number;
  item_id: number;
  interval_value: number;
  interval_unit: "days" | "months";
  next_due_date: string | null;
};

export type MaintenanceRecord = {
  id: number;
  item_id: number;
  item_name: string;
  performed_on: string;
  kind: MaintKind;
  description: string;
  responsible_name: string;
  next_due_date: string | null;
};

export type AlertRow = {
  item_id: number;
  item_name: string;
  ministry_name: string | null;
  next_due_date: string | null;
  urgency: Urgency;
};

export type EventRow = {
  id: number;
  title: string;
  event_type: EventType;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  description: string | null;
};

export type AssignmentRow = {
  id: number;
  event_id: number;
  user_id: number;
  user_name: string;
  ministry_id: number | null;
  ministry_name: string | null;
  function_name: string;
  attendance_status: Attendance;
  attendance_note: string | null;
  event_title: string;
  event_date: string;
  start_time: string | null;
  event_type: EventType;
  location: string | null;
};

export async function listMinistries(): Promise<Ministry[]> {
  return sql<Ministry>("select id, name, slug, description from ministries order by name");
}

export async function listUsers(): Promise<UserRow[]> {
  return sql<UserRow>(
    `select u.id, u.email, u.full_name, u.phone, u.role, u.ministry_id, m.name as ministry_name, u.active
     from users u left join ministries m on m.id = u.ministry_id
     order by u.full_name`,
  );
}

export async function listAssignableUsers(user: SessionUser): Promise<UserRow[]> {
  if (user.role === "admin") {
    return sql<UserRow>(
      `select u.id, u.email, u.full_name, u.phone, u.role, u.ministry_id, m.name as ministry_name, u.active
       from users u left join ministries m on m.id = u.ministry_id
       where u.active = true order by u.full_name`,
    );
  }
  return sql<UserRow>(
    `select u.id, u.email, u.full_name, u.phone, u.role, u.ministry_id, m.name as ministry_name, u.active
     from users u left join ministries m on m.id = u.ministry_id
     where u.active = true and u.ministry_id = $1 order by u.full_name`,
    [user.ministry_id],
  );
}

function inventoryScope(user: SessionUser): { clause: string; params: unknown[] } {
  if (user.role === "admin") return { clause: "", params: [] };
  if (user.role === "leader") return { clause: "where i.ministry_id = $1", params: [user.ministry_id] };
  return { clause: "where false", params: [] };
}

export async function listInventory(
  user: SessionUser,
  filters: { q?: string; category?: string; status?: string },
): Promise<InventoryItem[]> {
  const scope = inventoryScope(user);
  const params = [...scope.params];
  const clauses = scope.clause ? [scope.clause.replace(/^where /, "")] : [];
  if (filters.q) {
    params.push(`%${filters.q}%`);
    clauses.push(`(i.name ilike $${params.length} or coalesce(i.brand_model,'') ilike $${params.length} or coalesce(i.serial_number,'') ilike $${params.length} or coalesce(i.location,'') ilike $${params.length})`);
  }
  if (filters.category) {
    params.push(filters.category);
    clauses.push(`i.category = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status);
    clauses.push(`i.status = $${params.length}`);
  }
  const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
  return sql<InventoryItem>(
    `select i.id, i.name, i.category, i.brand_model, i.serial_number, i.location, i.status,
            i.responsible_user_id, ru.full_name as responsible_name, i.ministry_id, m.name as ministry_name,
            i.notes, i.registered_at::text as registered_at
     from inventory_items i
     left join users ru on ru.id = i.responsible_user_id
     left join ministries m on m.id = i.ministry_id
     ${where}
     order by i.name`,
    params,
  );
}

export async function getInventoryItem(user: SessionUser, id: number): Promise<InventoryItem | null> {
  const rows = await listInventory(user, {});
  return rows.find((item) => item.id === id) ?? null;
}

export async function getInventoryItemById(id: number): Promise<InventoryItem | null> {
  const rows = await sql<InventoryItem>(
    `select i.id, i.name, i.category, i.brand_model, i.serial_number, i.location, i.status,
            i.responsible_user_id, ru.full_name as responsible_name, i.ministry_id, m.name as ministry_name,
            i.notes, i.registered_at::text as registered_at
     from inventory_items i
     left join users ru on ru.id = i.responsible_user_id
     left join ministries m on m.id = i.ministry_id
     where i.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function listLoans(itemId: number): Promise<LoanRow[]> {
  return sql<LoanRow>(
    `select l.id, l.item_id, l.holder_user_id, l.holder_name, l.checkout_date::text as checkout_date,
            l.return_date::text as return_date, l.notes, u.full_name as recorded_by_name
     from inventory_loans l
     left join users u on u.id = l.recorded_by
     where l.item_id = $1
     order by l.checkout_date desc, l.id desc`,
    [itemId],
  );
}

export async function getSchedule(itemId: number): Promise<ScheduleRow | null> {
  const rows = await sql<ScheduleRow>(
    `select id, item_id, interval_value, interval_unit, next_due_date::text as next_due_date
     from maintenance_schedules where item_id = $1`,
    [itemId],
  );
  return rows[0] ?? null;
}

export async function listMaintenance(itemId: number): Promise<MaintenanceRecord[]> {
  return sql<MaintenanceRecord>(
    `select r.id, r.item_id, i.name as item_name, r.performed_on::text as performed_on, r.kind,
            r.description, r.responsible_name, r.next_due_date::text as next_due_date
     from maintenance_records r
     join inventory_items i on i.id = r.item_id
     where r.item_id = $1
     order by r.performed_on desc, r.id desc`,
    [itemId],
  );
}

export async function listAlerts(user: SessionUser): Promise<AlertRow[]> {
  const params: unknown[] = [];
  let ministryClause = "";
  if (user.role === "leader") {
    params.push(user.ministry_id);
    ministryClause = `and i.ministry_id = $1`;
  } else if (user.role === "server") {
    return [];
  }
  return sql<AlertRow>(
    `select i.id as item_id, i.name as item_name, m.name as ministry_name,
            coalesce(s.next_due_date, latest.next_due_date)::text as next_due_date,
            case
              when coalesce(s.next_due_date, latest.next_due_date) is null then 'al_dia'
              when coalesce(s.next_due_date, latest.next_due_date) < current_date then 'vencido'
              when coalesce(s.next_due_date, latest.next_due_date) <= current_date + 7 then 'proximo'
              else 'al_dia'
            end as urgency
     from inventory_items i
     left join ministries m on m.id = i.ministry_id
     left join maintenance_schedules s on s.item_id = i.id
     left join lateral (
       select next_due_date from maintenance_records r
       where r.item_id = i.id and r.next_due_date is not null
       order by r.performed_on desc, r.id desc limit 1
     ) latest on true
     where (s.id is not null or latest.next_due_date is not null)
     ${ministryClause}
     order by coalesce(s.next_due_date, latest.next_due_date) nulls last, i.name`,
    params,
  );
}

export async function listEvents(from?: string, to?: string): Promise<EventRow[]> {
  if (from && to) {
    return sql<EventRow>(
      `select id, title, event_type, event_date::text as event_date, start_time::text as start_time,
              end_time::text as end_time, location, description
       from events where event_date between $1 and $2
       order by event_date, start_time`,
      [from, to],
    );
  }
  return sql<EventRow>(
    `select id, title, event_type, event_date::text as event_date, start_time::text as start_time,
            end_time::text as end_time, location, description
     from events order by event_date, start_time`,
  );
}

export async function getEvent(id: number): Promise<EventRow | null> {
  const rows = await sql<EventRow>(
    `select id, title, event_type, event_date::text as event_date, start_time::text as start_time,
            end_time::text as end_time, location, description
     from events where id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function listAssignmentsForEvent(eventId: number): Promise<AssignmentRow[]> {
  return sql<AssignmentRow>(
    `select a.id, a.event_id, a.user_id, u.full_name as user_name, a.ministry_id, m.name as ministry_name,
            a.function_name, a.attendance_status, a.attendance_note, e.title as event_title,
            e.event_date::text as event_date, e.start_time::text as start_time, e.event_type, e.location
     from event_assignments a
     join users u on u.id = a.user_id
     join events e on e.id = a.event_id
     left join ministries m on m.id = a.ministry_id
     where a.event_id = $1
     order by m.name, u.full_name`,
    [eventId],
  );
}

export async function listMyAssignments(userId: number): Promise<AssignmentRow[]> {
  return sql<AssignmentRow>(
    `select a.id, a.event_id, a.user_id, u.full_name as user_name, a.ministry_id, m.name as ministry_name,
            a.function_name, a.attendance_status, a.attendance_note, e.title as event_title,
            e.event_date::text as event_date, e.start_time::text as start_time, e.event_type, e.location
     from event_assignments a
     join users u on u.id = a.user_id
     join events e on e.id = a.event_id
     left join ministries m on m.id = a.ministry_id
     where a.user_id = $1 and e.event_date >= current_date - 1
     order by e.event_date, e.start_time`,
    [userId],
  );
}

export async function dashboardCounts(user: SessionUser) {
  const alerts = await listAlerts(user);
  const overdue = alerts.filter((a) => a.urgency === "vencido").length;
  const soon = alerts.filter((a) => a.urgency === "proximo").length;
  const inventory = user.role === "server" ? [] : await listInventory(user, {});
  const upcoming = await sql<{ count: string }>(
    `select count(*)::text as count from events where event_date >= current_date`,
  );
  const pending = await sql<{ count: string }>(
    `select count(*)::text as count
     from event_assignments a join events e on e.id = a.event_id
     where a.user_id = $1 and a.attendance_status = 'pendiente' and e.event_date >= current_date`,
    [user.id],
  );
  return {
    overdue,
    soon,
    items: inventory.length,
    upcoming: Number(upcoming[0]?.count ?? 0),
    pending: Number(pending[0]?.count ?? 0),
  };
}
