import { loginAction } from "@/app/actions";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getChurchSettings, logoUrl } from "@/lib/settings";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; changed?: string }>;
}) {
  const params = await searchParams;
  const settings = await getChurchSettings();
  return (
    <div className="login-wrap">
      <div className="login-toolbar">
        <ThemeToggle />
      </div>
      <div className="card login-card">
        <div className="login-brand">
          <BrandLogo src={logoUrl(settings)} size={56} alt={settings.short_name} />
          <div>
            <strong>{settings.short_name}</strong>
            <div className="muted">{settings.full_name}</div>
            <div className="muted">{settings.motto}</div>
            {settings.location ? <div className="muted">{settings.location}</div> : null}
          </div>
        </div>
        <h1>Ingreso al sistema</h1>
        <p className="lead" style={{ marginBottom: "1rem" }}>
          {settings.welcome_message || "Use su correo institucional y contraseña. El acceso es personal."}
        </p>
        {params.error === "locked" ? (
          <p className="alert">Demasiados intentos. Espere 15 minutos e inténtelo de nuevo.</p>
        ) : null}
        {params.error === "1" ? <p className="alert">Correo o contraseña incorrectos.</p> : null}
        {params.changed === "1" ? <p className="ok">Contraseña actualizada. Ingrese de nuevo.</p> : null}
        <form action={loginAction} className="form">
          <label>
            Correo
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Contraseña
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <button className="btn" type="submit">
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}
