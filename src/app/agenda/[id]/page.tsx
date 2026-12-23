import { notFound } from "next/navigation";
import { assignServerAction, deleteAssignmentAction, deleteEventAction, saveEventAction } from "@/app/actions";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { canSchedule, requireUser } from "@/lib/auth";
import { ATTENDANCE_LABELS, EVENT_TYPE_LABELS, EVENT_TYPES } from "@/lib/constants";
import { asDate, asTime, formatLongDate } from "@/lib/format";
import { getEvent, listAssignableUsers, listAssignmentsForEvent } from "@/lib/queries";

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const event = await getEvent(Number(id));
  if (!event) notFound();
  const assignments = await listAssignmentsForEvent(event.id);
  const people = canSchedule(user) ? await listAssignableUsers(user) : [];
  const visibleAssignments =
    user.role === "leader"
      ? assignments.filter((row) => row.ministry_id === user.ministry_id || row.user_id === user.id)
      : user.role === "server"
        ? assignments.filter((row) => row.user_id === user.id)
        : assignments;

  return (
    <AppShell user={user} current="/agenda">
      <PageHeader
        title={event.title}
        lead={`${EVENT_TYPE_LABELS[event.event_type]} · ${formatLongDate(event.event_date)} · ${asTime(event.start_time) || "hora por confirmar"}${event.location ? ` · ${event.location}` : ""}`}
      />
      {event.description ? <p>{event.description}</p> : null}

      {user.role === "admin" ? (
        <form action={saveEventAction} className="form card" style={{ margin: "1rem 0" }}>
          <h2>Editar evento</h2>
          <input type="hidden" name="id" value={event.id} />
          <label>
            Título
            <input name="title" defaultValue={event.title} required />
          </label>
          <div className="form-row">
            <label>
              Tipo
              <select name="event_type" defaultValue={event.event_type}>
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {EVENT_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Fecha
              <input type="date" name="event_date" defaultValue={asDate(event.event_date)} required />
            </label>
          </div>
          <div className="form-row">
            <label>
              Inicio
              <input type="time" name="start_time" defaultValue={asTime(event.start_time)} />
            </label>
            <label>
              Fin
              <input type="time" name="end_time" defaultValue={asTime(event.end_time)} />
            </label>
          </div>
          <label>
            Lugar
            <input name="location" defaultValue={event.location ?? ""} />
          </label>
          <label>
            Descripción
            <textarea name="description" defaultValue={event.description ?? ""} />
          </label>
          <button className="btn" type="submit">
            Guardar cambios
          </button>
        </form>
      ) : null}

      {canSchedule(user) ? (
        <form action={assignServerAction} className="form card" style={{ marginBottom: "1rem" }}>
          <h2>Asignar servidor</h2>
          <input type="hidden" name="event_id" value={event.id} />
          <div className="form-row">
            <label>
              Persona
              <select name="user_id" required>
                <option value="">Seleccione</option>
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.full_name}
                    {person.ministry_name ? ` · ${person.ministry_name}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Función
              <input name="function_name" placeholder="Sonido, alabanza, multimedia..." required />
            </label>
          </div>
          <button className="btn" type="submit">
            Asignar
          </button>
        </form>
      ) : null}

      <section className="card">
        <h2>Servidores asignados</h2>
        {visibleAssignments.length === 0 ? <p className="muted">No hay asignaciones visibles para su rol.</p> : null}
        <div className="stack">
          {visibleAssignments.map((row) => (
            <div key={row.id} className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <strong>{row.user_name}</strong>
                <div className="muted">
                  {row.ministry_name ?? "Sin ministerio"} · {row.function_name}
                </div>
                {row.attendance_note ? <div>{row.attendance_note}</div> : null}
              </div>
              <div className="row">
                <span className={`badge ${row.attendance_status}`}>{ATTENDANCE_LABELS[row.attendance_status]}</span>
                {canSchedule(user) && (user.role === "admin" || row.ministry_id === user.ministry_id) ? (
                  <form action={deleteAssignmentAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="event_id" value={event.id} />
                    <button className="btn danger small" type="submit">
                      Quitar
                    </button>
                  </form>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      {user.role === "admin" ? (
        <form action={deleteEventAction} style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={event.id} />
          <button className="btn danger" type="submit">
            Eliminar evento
          </button>
        </form>
      ) : null}
    </AppShell>
  );
}
