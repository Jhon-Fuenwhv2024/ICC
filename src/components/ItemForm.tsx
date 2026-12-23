import { saveItemAction } from "@/app/actions";
import { CATEGORIES, CATEGORY_LABELS, STATUSES, STATUS_LABELS } from "@/lib/constants";
import type { InventoryItem, Ministry, UserRow } from "@/lib/queries";
import type { SessionUser } from "@/lib/auth";

export function ItemForm({
  user,
  item,
  ministries,
  people,
}: {
  user: SessionUser;
  item?: InventoryItem;
  ministries: Ministry[];
  people: UserRow[];
}) {
  return (
    <form action={saveItemAction} className="form card">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <div className="form-row">
        <label>
          Nombre
          <input name="name" required defaultValue={item?.name ?? ""} />
        </label>
        <label>
          Categoría
          <select name="category" defaultValue={item?.category ?? "sonido"}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-row">
        <label>
          Marca / modelo
          <input name="brand_model" defaultValue={item?.brand_model ?? ""} />
        </label>
        <label>
          Serial
          <input name="serial_number" defaultValue={item?.serial_number ?? ""} />
        </label>
      </div>
      <div className="form-row">
        <label>
          Ubicación
          <input name="location" defaultValue={item?.location ?? ""} />
        </label>
        <label>
          Estado
          <select name="status" defaultValue={item?.status ?? "operativo"}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-row">
        <label>
          Responsable
          <select name="responsible_user_id" defaultValue={item?.responsible_user_id ?? ""}>
            <option value="">Sin asignar</option>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.full_name}
              </option>
            ))}
          </select>
        </label>
        {user.role === "admin" ? (
          <label>
            Ministerio
            <select name="ministry_id" defaultValue={item?.ministry_id ?? ""} required>
              <option value="">Seleccione</option>
              {ministries.map((ministry) => (
                <option key={ministry.id} value={ministry.id}>
                  {ministry.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            Ministerio
            <input value={user.ministry_name ?? ""} disabled />
          </label>
        )}
      </div>
      <label>
        Fecha de registro
        <input type="date" name="registered_at" defaultValue={item?.registered_at ?? ""} />
      </label>
      <label>
        Notas
        <textarea name="notes" defaultValue={item?.notes ?? ""} />
      </label>
      <button className="btn" type="submit">
        Guardar
      </button>
    </form>
  );
}
