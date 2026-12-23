import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { CATEGORIES, CATEGORY_LABELS, STATUSES, STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { listInventory } from "@/lib/queries";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; status?: string }>;
}) {
  const user = await requireRole(["admin", "leader"]);
  const filters = await searchParams;
  const items = await listInventory(user, filters);

  return (
    <AppShell user={user} current="/inventario">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1>Inventario</h1>
          <p className="lead">Equipos, instrumentos y recursos de la iglesia.</p>
        </div>
        <Link href="/inventario/nuevo" className="btn">
          Registrar equipo
        </Link>
      </div>
      <form className="filters" method="get">
        <input name="q" placeholder="Buscar nombre, marca, serial o lugar" defaultValue={filters.q ?? ""} />
        <select name="category" defaultValue={filters.category ?? ""}>
          <option value="">Todas las categorías</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={filters.status ?? ""}>
          <option value="">Todos los estados</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <button className="btn secondary" type="submit">
          Filtrar
        </button>
      </form>
      <div className="stack">
        {items.map((item) => (
          <article key={item.id} className="card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <Link href={`/inventario/${item.id}`}>
                  <strong>{item.name}</strong>
                </Link>
                <div className="muted">{item.brand_model ?? "Sin marca / modelo"}</div>
              </div>
              <span className={`badge ${item.status}`}>{STATUS_LABELS[item.status]}</span>
            </div>
            <div className="muted" style={{ marginTop: "0.45rem" }}>
              {CATEGORY_LABELS[item.category]} · {item.location ?? "Sin ubicación"} · {item.responsible_name ?? "Sin responsable"} · {formatDate(item.registered_at)}
            </div>
          </article>
        ))}
        {items.length === 0 ? <div className="card muted">No hay equipos con esos filtros.</div> : null}
      </div>
    </AppShell>
  );
}
