import { loginAction } from "@/app/actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; changed?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="login-wrap">
      <div className="card login-card">
        <p className="muted" style={{ marginTop: 0 }}>
          Iglesia Cristiana Cuadrangular Central
        </p>
        <h1>Ingreso al sistema</h1>
        <p className="lead">Use su correo institucional y contraseña. El acceso es personal.</p>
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
