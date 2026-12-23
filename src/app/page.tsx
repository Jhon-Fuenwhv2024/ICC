import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireUser } from "@/lib/auth";
import { URGENCY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { dashboardCounts, listAlerts, listMyAssignments } from "@/lib/queries";

export default async function HomePage() {
  const user = await requireUser();
  const counts = await dashboardCounts(user);
  const alerts = (await listAlerts(user)).filter((a) => a.urgency !== "al_dia").slice(0, 8);
  const mine = (await listMyAssignments(user.id)).slice(0, 5);

  return (
    <AppShell user={user} current="/">
      <h1>Hola, {user.full_name.split(" ")[0]}</h1>
      <p className="lead">Panel interno de la Iglesia Cristiana Cuadrangular Central.</p>
      <p className="muted">Los registros de ejemplo se pueden editar o eliminar desde cada módulo.</p>
      <div className="grid grid-4" style={{ margin: "1rem 0" }}>
        {user.role !== "server" ? (
          <>
            <div className="card">
              <div className="muted">Mantenimiento vencido</div>
              <strong style={{ fontSize: "1.8rem" }}>{counts.overdue}</strong>
            </div>
            <div className="card">
              <div className="muted">Próximo a vencer</div>
              <strong style={{ fontSize: "1.8rem" }}>{counts.soon}</strong>
            </div>
            <div className="card">
              <div className="muted">Equipos a cargo</div>
              <strong style={{ fontSize: "1.8rem" }}>{counts.items}</strong>
            </div>
          </>
        ) : null}
        <div className="card">
          <div className="muted">Eventos próximos</div>
          <strong style={{ fontSize: "1.8rem" }}>{counts.upcoming}</strong>
        </div>
        <div className="card">
          <div className="muted">Asignaciones pendientes</div>
          <strong style={{ fontSize: "1.8rem" }}>{counts.pending}</strong>
        </div>
      </div>

      {user.role !== "server" ? (
        <section className="card" style={{ marginBottom: "1rem" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2>Alertas de mantenimiento</h2>
            <Link href="/mantenimiento" className="btn secondary small">
              Ver todas
            </Link>
          </div>
          {alerts.length === 0 ? <p className="muted">No hay alertas urgentes.</p> : null}
          <div className="stack">
            {alerts.map((alert) => (
              <div key={alert.item_id} className="stack" style={{ gap: "0.25rem" }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <Link href={`/inventario/${alert.item_id}`}>{alert.item_name}</Link>
                  <span className={`badge ${alert.urgency}`}>{URGENCY_LABELS[alert.urgency]}</span>
                </div>
                <div className="muted">
                  {alert.ministry_name ?? "Sin ministerio"} · {formatDate(alert.next_due_date)}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2>Mis próximos servicios</h2>
          <Link href="/mi-servicio" className="btn secondary small">
            Abrir portal
          </Link>
        </div>
        {mine.length === 0 ? <p className="muted">No tiene asignaciones próximas.</p> : null}
        <div className="stack">
          {mine.map((item) => (
            <div key={item.id}>
              <strong>{item.event_title}</strong>
              <div className="muted">
                {formatDate(item.event_date)} · {item.function_name} · {item.attendance_status}
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
