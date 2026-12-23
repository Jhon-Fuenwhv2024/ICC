import { saveUserAction } from "@/app/actions";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { requireRole } from "@/lib/auth";
import { ROLE_LABELS, ROLES } from "@/lib/constants";
import { listMinistries, listUsers } from "@/lib/queries";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireRole(["admin"]);
  const params = await searchParams;
  const [users, ministries] = await Promise.all([listUsers(), listMinistries()]);

  return (
    <AppShell user={user} current="/usuarios">
      <PageHeader title="Usuarios" lead="Cree cuentas, asigne roles y restablezca contraseñas." />
      {params.error ? <p className="alert">Revise los datos: correo, nombre, rol, ministerio y contraseña de al menos 8 caracteres.</p> : null}
      <form action={saveUserAction} className="form card" style={{ marginBottom: "1rem" }}>
        <h2>Nueva cuenta</h2>
        <div className="form-row">
          <label>
            Nombre
            <input name="full_name" required />
          </label>
          <label>
            Correo
            <input name="email" type="email" required />
          </label>
        </div>
        <div className="form-row">
          <label>
            Teléfono
            <input name="phone" />
          </label>
          <label>
            Rol
            <select name="role" defaultValue="server">
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>
            Ministerio
            <select name="ministry_id" defaultValue="">
              <option value="">Ninguno / administración</option>
              {ministries.map((ministry) => (
                <option key={ministry.id} value={ministry.id}>
                  {ministry.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Contraseña inicial
            <input name="password" type="password" minLength={8} required />
          </label>
        </div>
        <input type="hidden" name="active" value="1" />
        <button className="btn" type="submit">
          Crear usuario
        </button>
      </form>

      <div className="stack">
        {users.map((person) => (
          <form key={person.id} action={saveUserAction} className="form card">
            <input type="hidden" name="id" value={person.id} />
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>{person.full_name}</strong>
              <span className={`badge ${person.active ? "confirmado" : "no_puede"}`}>{person.active ? "Activo" : "Inactivo"}</span>
            </div>
            <div className="form-row">
              <label>
                Nombre
                <input name="full_name" defaultValue={person.full_name} required />
              </label>
              <label>
                Correo
                <input name="email" type="email" defaultValue={person.email} required />
              </label>
            </div>
            <div className="form-row">
              <label>
                Rol
                <select name="role" defaultValue={person.role}>
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Ministerio
                <select name="ministry_id" defaultValue={person.ministry_id ?? ""}>
                  <option value="">Ninguno</option>
                  {ministries.map((ministry) => (
                    <option key={ministry.id} value={ministry.id}>
                      {ministry.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-row">
              <label>
                Teléfono
                <input name="phone" defaultValue={person.phone ?? ""} />
              </label>
              <label>
                Estado
                <select name="active" defaultValue={person.active ? "1" : "0"}>
                  <option value="1">Activo</option>
                  <option value="0">Inactivo</option>
                </select>
              </label>
            </div>
            <label>
              Nueva contraseña (opcional)
              <input name="password" type="password" minLength={8} />
            </label>
            <button className="btn secondary" type="submit">
              Guardar cambios
            </button>
          </form>
        ))}
      </div>
    </AppShell>
  );
}
