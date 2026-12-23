import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { URGENCY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { listAlerts } from "@/lib/queries";

export default async function MaintenancePage() {
  const user = await requireRole(["admin", "leader"]);
  const alerts = await listAlerts(user);
  const groups = {
    vencido: alerts.filter((a) => a.urgency === "vencido"),
    proximo: alerts.filter((a) => a.urgency === "proximo"),
    al_dia: alerts.filter((a) => a.urgency === "al_dia"),
  };

  return (
    <AppShell user={user} current="/mantenimiento">
      <h1>Mantenimiento</h1>
      <p className="lead">Alertas por urgencia y acceso al historial de cada equipo.</p>
      {(["vencido", "proximo", "al_dia"] as const).map((key) => (
        <section key={key} className="card" style={{ marginBottom: "1rem" }}>
          <h2>
            {URGENCY_LABELS[key]} ({groups[key].length})
          </h2>
          {groups[key].length === 0 ? <p className="muted">Sin equipos en este estado.</p> : null}
          <div className="stack">
            {groups[key].map((alert) => (
              <div key={alert.item_id} className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <Link href={`/inventario/${alert.item_id}`}>{alert.item_name}</Link>
                  <div className="muted">
                    {alert.ministry_name ?? "Sin ministerio"} · próximo {formatDate(alert.next_due_date)}
                  </div>
                </div>
                <span className={`badge ${alert.urgency}`}>{URGENCY_LABELS[alert.urgency]}</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </AppShell>
  );
}
