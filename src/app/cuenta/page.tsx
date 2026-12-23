import { changePasswordAction } from "@/app/actions";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/constants";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  return (
    <AppShell user={user} current="/cuenta">
      <PageHeader
        title="Mi cuenta"
        lead={`${user.full_name} · ${ROLE_LABELS[user.role]}${user.ministry_name ? ` · ${user.ministry_name}` : ""}`}
      />
      <div className="card" style={{ marginBottom: "1rem" }}>
        <p>
          Correo: <strong>{user.email}</strong>
        </p>
      </div>
      {params.error === "actual" ? <p className="alert">La contraseña actual no coincide.</p> : null}
      {params.error === "password" ? <p className="alert">La nueva contraseña debe tener al menos 8 caracteres y coincidir.</p> : null}
      <form action={changePasswordAction} className="form card">
        <h2>Cambiar contraseña</h2>
        <label>
          Contraseña actual
          <input name="current" type="password" required />
        </label>
        <label>
          Nueva contraseña
          <input name="next" type="password" minLength={8} required />
        </label>
        <label>
          Confirmar nueva contraseña
          <input name="confirm" type="password" minLength={8} required />
        </label>
        <button className="btn" type="submit">
          Actualizar contraseña
        </button>
      </form>
    </AppShell>
  );
}
