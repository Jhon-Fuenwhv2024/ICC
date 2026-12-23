import Link from "next/link";
import {
  CalendarDays,
  ClipboardList,
  Home,
  LogOut,
  Package,
  Settings,
  UserRound,
  Users,
  Wrench,
} from "lucide-react";
import { logoutAction } from "@/app/actions";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { SessionUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/constants";
import { getChurchSettings, logoUrl } from "@/lib/settings";

const LINKS = [
  { href: "/", label: "Inicio", roles: ["admin", "leader", "server"], icon: Home },
  { href: "/inventario", label: "Inventario", roles: ["admin", "leader"], icon: Package },
  { href: "/mantenimiento", label: "Mantenimiento", roles: ["admin", "leader"], icon: Wrench },
  { href: "/agenda", label: "Agenda", roles: ["admin", "leader", "server"], icon: CalendarDays },
  { href: "/mi-servicio", label: "Mi servicio", roles: ["admin", "leader", "server"], icon: ClipboardList },
  { href: "/usuarios", label: "Usuarios", roles: ["admin"], icon: Users },
  { href: "/ajustes", label: "Ajustes", roles: ["admin"], icon: Settings },
  { href: "/cuenta", label: "Mi cuenta", roles: ["admin", "leader", "server"], icon: UserRound },
] as const;

export async function AppShell({
  user,
  current,
  children,
}: {
  user: SessionUser;
  current: string;
  children: React.ReactNode;
}) {
  const settings = await getChurchSettings();
  const logo = logoUrl(settings);
  const links = LINKS.filter((link) => (link.roles as readonly string[]).includes(user.role));
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <BrandLogo src={logo} alt={settings.short_name} />
          <div>
            <strong>{settings.short_name}</strong>
            <span>{settings.motto}</span>
          </div>
        </div>
        <nav className="nav">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href} className={current === link.href ? "active" : ""}>
                <Icon size={18} />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <ThemeToggle />
          <div className="user-chip">
            <div className="avatar">{user.full_name.slice(0, 1)}</div>
            <div>
              <div>{user.full_name}</div>
              <div className="muted">
                {ROLE_LABELS[user.role]}
                {user.ministry_name ? ` · ${user.ministry_name}` : ""}
              </div>
            </div>
          </div>
          <form action={logoutAction}>
            <button className="btn secondary full" type="submit">
              <LogOut size={16} />
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
      <div className="shell-main">
        <header className="topbar">
          <div className="brand compact">
            <BrandLogo src={logo} size={32} alt={settings.short_name} />
            <strong>{settings.short_name}</strong>
          </div>
          <div className="topbar-actions">
            <ThemeToggle />
            <form action={logoutAction}>
              <button className="btn secondary small" type="submit">
                Salir
              </button>
            </form>
          </div>
        </header>
        <main className="main">{children}</main>
        <nav className="mobile-nav">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href} className={current === link.href ? "active" : ""}>
                <Icon size={18} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
