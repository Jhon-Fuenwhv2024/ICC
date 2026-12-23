import { respondAssignmentAction } from "@/app/actions";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { ATTENDANCE_LABELS, EVENT_TYPE_LABELS } from "@/lib/constants";
import { asTime, formatLongDate } from "@/lib/format";
import { listMyAssignments } from "@/lib/queries";

export default async function MyServicePage() {
  const user = await requireUser();
  const assignments = await listMyAssignments(user.id);

  return (
    <AppShell user={user} current="/mi-servicio">
      <PageHeader
        title="Mi servicio"
        lead={`${user.ministry_name ? `Ministerio: ${user.ministry_name}. ` : ""}Confirme su asistencia o deje una nota si necesita un cambio.`}
      />
      <div className="stack">
        {assignments.length === 0 ? <div className="card">No tiene actividades asignadas por ahora.</div> : null}
        {assignments.map((item) => (
          <article key={item.id} className="card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <h2 style={{ marginBottom: 0 }}>{item.event_title}</h2>
                <div className="muted">
                  {EVENT_TYPE_LABELS[item.event_type]} · {formatLongDate(item.event_date)} · {asTime(item.start_time) || "hora por confirmar"}
                </div>
                <div>
                  Función: <strong>{item.function_name}</strong>
                  {item.ministry_name ? ` · ${item.ministry_name}` : ""}
                </div>
                {item.location ? <div className="muted">{item.location}</div> : null}
              </div>
              <span className={`badge ${item.attendance_status}`}>{ATTENDANCE_LABELS[item.attendance_status]}</span>
            </div>
            {item.attendance_note ? <p>{item.attendance_note}</p> : null}
            <form action={respondAssignmentAction} className="form" style={{ marginTop: "0.8rem" }}>
              <input type="hidden" name="id" value={item.id} />
              <label>
                Nota o solicitud de cambio
                <textarea name="attendance_note" defaultValue={item.attendance_note ?? ""} />
              </label>
              <div className="row">
                <button className="btn" name="attendance_status" value="confirmado" type="submit">
                  Confirmar asistencia
                </button>
                <button className="btn secondary" name="attendance_status" value="no_puede" type="submit">
                  No puedo asistir
                </button>
              </div>
            </form>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
