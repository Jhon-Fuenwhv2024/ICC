import Link from "next/link";
import { saveEventAction } from "@/app/actions";
import { AppShell } from "@/components/AppShell";
import { canSchedule, requireUser } from "@/lib/auth";
import { EVENT_TYPE_LABELS, EVENT_TYPES } from "@/lib/constants";
import { asDate, formatDate, monthMatrix, todayIso } from "@/lib/format";
import { listEvents } from "@/lib/queries";

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string; mes?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const today = todayIso();
  const [year, month] = (params.mes ?? today.slice(0, 7)).split("-").map(Number);
  const view = params.vista === "calendario" ? "calendario" : "lista";
  const events = await listEvents();
  const weeks = monthMatrix(year, month - 1);
  const byDay = new Map<string, typeof events>();
  for (const event of events) {
    const key = asDate(event.event_date);
    byDay.set(key, [...(byDay.get(key) ?? []), event]);
  }
  const monthLabel = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("es-CO", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const prev = month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, "0")}`;
  const next = month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, "0")}`;

  return (
    <AppShell user={user} current="/agenda">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1>Agenda</h1>
          <p className="lead">Servicios, ensayos, actividades y eventos.</p>
        </div>
        <div className="row">
          <Link href="/agenda?vista=lista" className={`btn small ${view === "lista" ? "" : "secondary"}`}>
            Lista
          </Link>
          <Link href={`/agenda?vista=calendario&mes=${year}-${String(month).padStart(2, "0")}`} className={`btn small ${view === "calendario" ? "" : "secondary"}`}>
            Calendario
          </Link>
        </div>
      </div>

      {canSchedule(user) ? (
        <form action={saveEventAction} className="form card" style={{ marginBottom: "1rem" }}>
          <h2>Nuevo evento</h2>
          <div className="form-row">
            <label>
              Título
              <input name="title" required />
            </label>
            <label>
              Tipo
              <select name="event_type" defaultValue="servicio">
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {EVENT_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-row">
            <label>
              Fecha
              <input type="date" name="event_date" defaultValue={today} required />
            </label>
            <label>
              Lugar
              <input name="location" defaultValue="Santuario principal" />
            </label>
          </div>
          <div className="form-row">
            <label>
              Hora de inicio
              <input type="time" name="start_time" />
            </label>
            <label>
              Hora de fin
              <input type="time" name="end_time" />
            </label>
          </div>
          <label>
            Descripción
            <textarea name="description" />
          </label>
          <button className="btn" type="submit">
            Crear evento
          </button>
        </form>
      ) : null}

      {view === "lista" ? (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Evento</th>
                <th>Tipo</th>
                <th>Hora</th>
                <th>Lugar</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>{formatDate(event.event_date)}</td>
                  <td>
                    <Link href={`/agenda/${event.id}`}>{event.title}</Link>
                  </td>
                  <td>{EVENT_TYPE_LABELS[event.event_type]}</td>
                  <td>
                    {event.start_time?.slice(0, 5) ?? "—"}
                    {event.end_time ? ` – ${event.end_time.slice(0, 5)}` : ""}
                  </td>
                  <td>{event.location ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: "0.8rem" }}>
            <Link href={`/agenda?vista=calendario&mes=${prev}`} className="btn secondary small">
              Mes anterior
            </Link>
            <strong style={{ textTransform: "capitalize" }}>{monthLabel}</strong>
            <Link href={`/agenda?vista=calendario&mes=${next}`} className="btn secondary small">
              Mes siguiente
            </Link>
          </div>
          <div className="cal">
            {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((day) => (
              <div key={day} className="dow">
                {day}
              </div>
            ))}
            {weeks.flat().map((day, index) =>
              day ? (
                <div key={day} className="day">
                  <strong>{Number(day.slice(8))}</strong>
                  {(byDay.get(day) ?? []).map((event) => (
                    <Link key={event.id} href={`/agenda/${event.id}`}>
                      {event.title}
                    </Link>
                  ))}
                </div>
              ) : (
                <div key={`e-${index}`} className="day empty" />
              ),
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
