import { notFound } from "next/navigation";
import {
  deleteItemAction,
  deleteMaintenanceAction,
  returnLoanAction,
  saveLoanAction,
  saveMaintenanceAction,
  saveScheduleAction,
} from "@/app/actions";
import { AppShell } from "@/components/AppShell";
import { ItemForm } from "@/components/ItemForm";
import { PageHeader } from "@/components/PageHeader";
import { canManageInventory, requireRole } from "@/lib/auth";
import { MAINT_KIND_LABELS, MAINT_KINDS, STATUS_LABELS } from "@/lib/constants";
import { asDate, formatDate, todayIso } from "@/lib/format";
import {
  getInventoryItemById,
  getSchedule,
  listAssignableUsers,
  listLoans,
  listMaintenance,
  listMinistries,
} from "@/lib/queries";

export default async function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(["admin", "leader"]);
  const { id } = await params;
  const itemId = Number(id);
  const item = await getInventoryItemById(itemId);
  if (!item || !canManageInventory(user, item.ministry_id)) notFound();
  const [ministries, people, loans, schedule, history] = await Promise.all([
    listMinistries(),
    listAssignableUsers(user),
    listLoans(itemId),
    getSchedule(itemId),
    listMaintenance(itemId),
  ]);

  return (
    <AppShell user={user} current="/inventario">
      <PageHeader
        title={item.name}
        lead={item.ministry_name ?? "Sin ministerio"}
        action={<span className={`badge ${item.status}`}>{STATUS_LABELS[item.status]}</span>}
      />
      <ItemForm user={user} item={{ ...item, registered_at: asDate(item.registered_at) }} ministries={ministries} people={people} />

      <section className="card" style={{ marginTop: "1rem" }}>
        <h2>Préstamos y movimientos</h2>
        <form action={saveLoanAction} className="form">
          <input type="hidden" name="item_id" value={item.id} />
          <div className="form-row">
            <label>
              Quién lo tiene
              <input name="holder_name" required />
            </label>
            <label>
              Persona registrada
              <select name="holder_user_id" defaultValue="">
                <option value="">Opcional</option>
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.full_name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-row">
            <label>
              Fecha de salida
              <input type="date" name="checkout_date" defaultValue={todayIso()} required />
            </label>
            <label>
              Fecha de devolución
              <input type="date" name="return_date" />
            </label>
          </div>
          <label>
            Notas
            <input name="notes" />
          </label>
          <button className="btn" type="submit">
            Registrar movimiento
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Persona</th>
              <th>Salida</th>
              <th>Devolución</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => (
              <tr key={loan.id}>
                <td>
                  {loan.holder_name}
                  <div className="muted">{loan.notes}</div>
                </td>
                <td>{formatDate(loan.checkout_date)}</td>
                <td>{loan.return_date ? formatDate(loan.return_date) : "Pendiente"}</td>
                <td>
                  {!loan.return_date ? (
                    <form action={returnLoanAction}>
                      <input type="hidden" name="loan_id" value={loan.id} />
                      <input type="hidden" name="item_id" value={item.id} />
                      <button className="btn secondary small" type="submit">
                        Marcar devolución
                      </button>
                    </form>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card" style={{ marginTop: "1rem" }}>
        <h2>Plan preventivo</h2>
        <form action={saveScheduleAction} className="form">
          <input type="hidden" name="item_id" value={item.id} />
          <div className="form-row">
            <label>
              Cada
              <input type="number" min={1} name="interval_value" defaultValue={schedule?.interval_value ?? 90} required />
            </label>
            <label>
              Unidad
              <select name="interval_unit" defaultValue={schedule?.interval_unit ?? "days"}>
                <option value="days">Días</option>
                <option value="months">Meses</option>
              </select>
            </label>
          </div>
          <label>
            Próxima fecha
            <input type="date" name="next_due_date" defaultValue={schedule?.next_due_date ?? ""} />
          </label>
          <button className="btn" type="submit">
            Guardar plan
          </button>
        </form>
      </section>

      <section className="card" style={{ marginTop: "1rem" }}>
        <h2>Historial de mantenimiento</h2>
        <form action={saveMaintenanceAction} className="form">
          <input type="hidden" name="item_id" value={item.id} />
          <div className="form-row">
            <label>
              Fecha
              <input type="date" name="performed_on" defaultValue={todayIso()} required />
            </label>
            <label>
              Tipo
              <select name="kind" defaultValue="preventivo">
                {MAINT_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {MAINT_KIND_LABELS[kind]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Descripción del trabajo
            <textarea name="description" required />
          </label>
          <label>
            Próximo mantenimiento
            <input type="date" name="next_due_date" />
          </label>
          <button className="btn" type="submit">
            Registrar trabajo
          </button>
        </form>
        <div className="stack" style={{ marginTop: "1rem" }}>
          {history.map((record) => (
            <div key={record.id} className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <strong>
                  {formatDate(record.performed_on)} · {MAINT_KIND_LABELS[record.kind]}
                </strong>
                <div>{record.description}</div>
                <div className="muted">
                  {record.responsible_name}
                  {record.next_due_date ? ` · próximo ${formatDate(record.next_due_date)}` : ""}
                </div>
              </div>
              <form action={deleteMaintenanceAction}>
                <input type="hidden" name="id" value={record.id} />
                <input type="hidden" name="item_id" value={item.id} />
                <button className="btn danger small" type="submit">
                  Eliminar
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>

      <form action={deleteItemAction} style={{ marginTop: "1rem" }}>
        <input type="hidden" name="id" value={item.id} />
        <button className="btn danger" type="submit">
          Eliminar equipo
        </button>
      </form>
    </AppShell>
  );
}
