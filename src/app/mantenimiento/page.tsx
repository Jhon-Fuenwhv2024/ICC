import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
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
      <PageHeader title="Mantenimiento" lead="Alertas por urgencia y acceso al historial de cada equipo." />
      {(["vencido", "proximo", "al_dia"] as const).map((key) => (
        <section key={key} className="card" style={{ marginBottom: "1rem" }}>
          <div className="section-head">
            <h2>
              {URGENCY_LABELS[key]} ({groups[key].length})
            </h2>
            <span className={`badge ${key}`}>{URGENCY_LABELS[key]}</span>
          </div>
          {groups[key].length === 0 ? <p className="muted">Sin equipos en este estado.</p> : null}
          {groups[key].map((alert) => (
            <div key={alert.item_id} className="list-row">
              <div>
                <Link href={`/inventario/${alert.item_id}`} className="item-link">
                  {alert.item_name}
                </Link>
                <div className="muted">
                  {alert.ministry_name ?? "Sin ministerio"} · próximo {formatDate(alert.next_due_date)}
                </div>
              </div>
              <span className={`badge ${alert.urgency}`}>{URGENCY_LABELS[alert.urgency]}</span>
            </div>
          ))}
        </section>
      ))}
    </AppShell>
  );
}
