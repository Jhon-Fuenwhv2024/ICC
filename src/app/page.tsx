import Link from "next/link";
import { CalendarDays, Package, TriangleAlert, Wrench } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { EVENT_TYPE_LABELS, URGENCY_LABELS } from "@/lib/constants";
import { asDate, asTime, formatDate } from "@/lib/format";
import { dashboardCounts, listAlerts, listEvents, listMyAssignments } from "@/lib/queries";
import { getChurchSettings } from "@/lib/settings";

export default async function HomePage() {
  const user = await requireUser();
  const settings = await getChurchSettings();
  const counts = await dashboardCounts(user);
  const alerts = (await listAlerts(user)).filter((a) => a.urgency !== "al_dia").slice(0, 6);
  const mine = (await listMyAssignments(user.id)).slice(0, 5);
  const upcoming = (await listEvents())
    .filter((event) => asDate(event.event_date) >= new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" }))
    .slice(0, 5);
  const place = settings.location ? ` · ${settings.location}` : "";

  return (
    <AppShell user={user} current="/">
      <PageHeader
        title={`Hola, ${user.full_name.split(" ")[0]}`}
        lead={
          settings.welcome_message
            ? `${settings.welcome_message}${place}`
            : `Resumen de la gestión interna de ${settings.short_name}${place}.`
        }
        action={
          user.role !== "server" ? (
            <Link href="/inventario/nuevo" className="btn">
              Nuevo equipo
            </Link>
          ) : (
            <Link href="/mi-servicio" className="btn">
              Mi servicio
            </Link>
          )
        }
      />
      <p className="muted" style={{ marginTop: "-0.4rem", marginBottom: "1rem" }}>
        Los registros de ejemplo se pueden editar o eliminar desde cada módulo.
      </p>

      <div className="grid grid-4" style={{ marginBottom: "1rem" }}>
        {user.role !== "server" ? (
          <>
            <div className="card stat-card">
              <div className="stat-icon danger">
                <Wrench size={20} />
              </div>
              <div>
                <div className="muted">Mantenimiento vencido</div>
                <div className="stat-value">{counts.overdue}</div>
                <div className="stat-hint">Requiere atención inmediata</div>
              </div>
            </div>
            <div className="card stat-card">
              <div className="stat-icon warn">
                <TriangleAlert size={20} />
              </div>
              <div>
                <div className="muted">Próximo a vencer</div>
                <div className="stat-value">{counts.soon}</div>
                <div className="stat-hint">En los próximos 7 días</div>
              </div>
            </div>
            <div className="card stat-card">
              <div className="stat-icon info">
                <Package size={20} />
              </div>
              <div>
                <div className="muted">Equipos a cargo</div>
                <div className="stat-value">{counts.items}</div>
                <div className="stat-hint">Asignados a su equipo</div>
              </div>
            </div>
          </>
        ) : null}
        <div className="card stat-card">
          <div className="stat-icon violet">
            <CalendarDays size={20} />
          </div>
          <div>
            <div className="muted">Eventos próximos</div>
            <div className="stat-value">{counts.upcoming}</div>
            <div className="stat-hint">Servicios y actividades</div>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon info">
            <CalendarDays size={20} />
          </div>
          <div>
            <div className="muted">Asignaciones pendientes</div>
            <div className="stat-value">{counts.pending}</div>
            <div className="stat-hint">Por confirmar</div>
          </div>
        </div>
      </div>

      <div className="dash-split">
        {user.role !== "server" ? (
          <section className="card">
            <div className="section-head">
              <h2>Alertas de mantenimiento</h2>
              <Link href="/mantenimiento" className="btn secondary small">
                Ver todas
              </Link>
            </div>
            {alerts.length === 0 ? <p className="muted">No hay alertas urgentes.</p> : null}
            {alerts.map((alert) => (
              <div key={alert.item_id} className="list-row">
                <div>
                  <Link href={`/inventario/${alert.item_id}`} className="item-link">
                    {alert.item_name}
                  </Link>
                  <div className="muted">
                    {alert.ministry_name ?? "Sin ministerio"} · {formatDate(alert.next_due_date)}
                  </div>
                </div>
                <span className={`badge ${alert.urgency}`}>{URGENCY_LABELS[alert.urgency]}</span>
              </div>
            ))}
          </section>
        ) : (
          <section className="card">
            <div className="section-head">
              <h2>Mis próximos servicios</h2>
              <Link href="/mi-servicio" className="btn secondary small">
                Abrir portal
              </Link>
            </div>
            {mine.length === 0 ? <p className="muted">No tiene asignaciones próximas.</p> : null}
            {mine.map((item) => (
              <div key={item.id} className="list-row">
                <div>
                  <strong>{item.event_title}</strong>
                  <div className="muted">
                    {formatDate(item.event_date)} · {item.function_name}
                  </div>
                </div>
                <span className={`badge ${item.attendance_status}`}>{item.attendance_status === "confirmado" ? "Confirmado" : item.attendance_status === "no_puede" ? "No puede" : "Pendiente"}</span>
              </div>
            ))}
          </section>
        )}

        <section className="card">
          <div className="section-head">
            <h2>Próximos servicios</h2>
            <Link href="/agenda" className="btn secondary small">
              Ver agenda
            </Link>
          </div>
          {upcoming.length === 0 ? <p className="muted">No hay eventos próximos.</p> : null}
          {upcoming.map((event) => (
            <div key={event.id} className="list-row">
              <div>
                <Link href={`/agenda/${event.id}`} className="item-link">
                  {event.title}
                </Link>
                <div className="muted">
                  {formatDate(event.event_date)} · {asTime(event.start_time) || "hora por confirmar"}
                  {event.location ? ` · ${event.location}` : ""}
                </div>
              </div>
              <span className="badge prestado">{EVENT_TYPE_LABELS[event.event_type]}</span>
            </div>
          ))}
        </section>
      </div>
    </AppShell>
  );
}
