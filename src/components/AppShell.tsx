import Link from "next/link";
import { logoutAction } from "@/app/actions";
import type { SessionUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/constants";

const LINKS = [
  { href: "/", label: "Inicio", roles: ["admin", "leader", "server"] },
  { href: "/inventario", label: "Inventario", roles: ["admin", "leader"] },
  { href: "/mantenimiento", label: "Mantenimiento", roles: ["admin", "leader"] },
  { href: "/agenda", label: "Agenda", roles: ["admin", "leader", "server"] },
  { href: "/mi-servicio", label: "Mi servicio", roles: ["admin", "leader", "server"] },
  { href: "/usuarios", label: "Usuarios", roles: ["admin"] },
  { href: "/cuenta", label: "Mi cuenta", roles: ["admin", "leader", "server"] },
] as const;

export function AppShell({
  user,
  current,
  children,
}: {
  user: SessionUser;
  current: string;
  children: React.ReactNode;
}) {
  const links = LINKS.filter((link) => (link.roles as readonly string[]).includes(user.role));
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <strong>ICC Central</strong>
          <span>Gestión interna</span>
        </div>
        <nav className="nav">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={current === link.href ? "active" : ""}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div style={{ marginTop: "auto" }} className="stack">
          <div>
            <div>{user.full_name}</div>
            <div className="muted" style={{ color: "#d6c391", fontSize: "0.8rem" }}>
              {ROLE_LABELS[user.role]}
              {user.ministry_name ? ` · ${user.ministry_name}` : ""}
            </div>
          </div>
          <form action={logoutAction}>
            <button className="btn secondary" type="submit">
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
      <div>
        <header className="topbar">
          <strong>ICC Central</strong>
          <form action={logoutAction}>
            <button className="btn gold small" type="submit">
              Salir
            </button>
          </form>
        </header>
        <main className="main">{children}</main>
        <nav className="mobile-nav">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={current === link.href ? "active" : ""}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
