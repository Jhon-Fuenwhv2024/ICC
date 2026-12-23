"use client";

import { Moon, Sun } from "lucide-react";

function applyTheme(theme: "light" | "dark") {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("icc-theme", theme);
}

export function ThemeToggle() {
  return (
    <div className="theme-toggle" role="group" aria-label="Tema de la interfaz">
      <button type="button" className="theme-option theme-light" onClick={() => applyTheme("light")}>
        <Sun size={15} />
        Claro
      </button>
      <button type="button" className="theme-option theme-dark" onClick={() => applyTheme("dark")}>
        <Moon size={15} />
        Oscuro
      </button>
    </div>
  );
}
