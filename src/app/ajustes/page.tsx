import { restoreLogoAction, saveSettingsAction, uploadLogoAction } from "@/app/actions";
import { AccentPicker } from "@/components/AccentPicker";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { requireRole } from "@/lib/auth";
import { getChurchSettings, logoUrl } from "@/lib/settings";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireRole(["admin"]);
  const params = await searchParams;
  const settings = await getChurchSettings();
  const logo = logoUrl(settings);

  return (
    <AppShell user={user} current="/ajustes">
      <PageHeader
        title="Ajustes"
        lead="Nombre, lema, logo y colores de la iglesia. Los cambios se ven en toda la aplicación."
      />
      {params.ok === "datos" ? <p className="ok">Datos de la iglesia actualizados.</p> : null}
      {params.ok === "logo" ? <p className="ok">Logo actualizado.</p> : null}
      {params.ok === "restaurado" ? <p className="ok">Se restauró el logo oficial.</p> : null}
      {params.error === "datos" ? <p className="alert">Revise el nombre, el nombre corto y el color. Use un color hexadecimal de 6 dígitos.</p> : null}
      {params.error === "logo" ? <p className="alert">El logo debe ser PNG, JPG o WebP y pesar como máximo 1 MB.</p> : null}

      <form action={saveSettingsAction} className="form card" style={{ marginBottom: "1rem" }}>
        <h2>Identidad</h2>
        <label>
          Nombre completo
          <input name="full_name" defaultValue={settings.full_name} required maxLength={120} />
        </label>
        <div className="form-row">
          <label>
            Nombre corto
            <input name="short_name" defaultValue={settings.short_name} required maxLength={40} />
          </label>
          <label>
            Lema o subtítulo
            <input name="motto" defaultValue={settings.motto} maxLength={80} />
          </label>
        </div>
        <label>
          Mensaje de bienvenida
          <textarea name="welcome_message" defaultValue={settings.welcome_message ?? ""} rows={3} maxLength={240} />
        </label>
        <label>
          Sede o ciudad
          <input name="location" defaultValue={settings.location ?? ""} maxLength={80} placeholder="Opcional" />
        </label>
        <h2>Colores de marca</h2>
        <p className="muted">El color principal se aplica a botones, enlaces y acentos en tema claro y oscuro.</p>
        <AccentPicker value={settings.accent_color} />
        <button className="btn" type="submit">
          Guardar ajustes
        </button>
      </form>

      <div className="card form">
        <h2>Logo</h2>
        <div className="login-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo-preview" src={logo} alt="Logo actual" width={88} height={88} />
          <div>
            <strong>{settings.has_custom_logo ? "Logo personalizado" : "Logo oficial"}</strong>
            <div className="muted">Se muestra en el ingreso, la barra lateral, el encabezado y el favicon.</div>
          </div>
        </div>
        <form action={uploadLogoAction} className="form">
          <label>
            Subir logo nuevo
            <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" required />
          </label>
          <p className="muted">Formatos permitidos: PNG, JPG o WebP. Tamaño máximo: 1 MB.</p>
          <button className="btn" type="submit">
            Guardar logo
          </button>
        </form>
        {settings.has_custom_logo ? (
          <form action={restoreLogoAction}>
            <button className="btn secondary" type="submit">
              Restaurar logo oficial
            </button>
          </form>
        ) : null}
      </div>
    </AppShell>
  );
}
