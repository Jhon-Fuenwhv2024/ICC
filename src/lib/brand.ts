export const ACCENT_PALETTES = [
  { id: "azul", label: "Azul", color: "#2563eb" },
  { id: "rojo", label: "Rojo", color: "#c41e3a" },
  { id: "morado", label: "Morado", color: "#6d28d9" },
  { id: "dorado", label: "Dorado", color: "#b45309" },
  { id: "verde", label: "Verde", color: "#047857" },
  { id: "marino", label: "Marino", color: "#0f2744" },
] as const;

export function isHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}
