import { sql } from "./db";
import { isHexColor } from "./brand";

export { ACCENT_PALETTES, isHexColor } from "./brand";

export const DEFAULT_SETTINGS = {
  full_name: "Iglesia Cristiana Cuadrangular Central",
  short_name: "ICC Central",
  motto: "Gestión interna",
  welcome_message: "Bienvenidos al sistema interno de la iglesia.",
  location: null as string | null,
  accent_color: "#2563eb",
};

export type ChurchSettings = {
  full_name: string;
  short_name: string;
  motto: string;
  welcome_message: string | null;
  location: string | null;
  accent_color: string;
  has_custom_logo: boolean;
  logo_version: string;
};

type SettingsRow = {
  full_name: string;
  short_name: string;
  motto: string;
  welcome_message: string | null;
  location: string | null;
  accent_color: string;
  has_custom_logo: boolean;
  logo_updated_at: string | Date | null;
};

export function logoUrl(settings: Pick<ChurchSettings, "logo_version">): string {
  return `/api/logo?v=${encodeURIComponent(settings.logo_version)}`;
}

function logoVersion(value: string | Date | null): string {
  if (!value) return "custom";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "custom" : date.toISOString();
}

export async function getChurchSettings(): Promise<ChurchSettings> {
  try {
    const rows = await sql<SettingsRow>(
      `select full_name, short_name, motto, welcome_message, location, accent_color,
              (logo_bytes is not null) as has_custom_logo,
              logo_updated_at
       from church_settings where id = 1`,
    );
    const row = rows[0];
    if (!row) {
      return { ...DEFAULT_SETTINGS, has_custom_logo: false, logo_version: "oficial" };
    }
    const version = row.has_custom_logo ? logoVersion(row.logo_updated_at) : "oficial";
    return {
      full_name: row.full_name,
      short_name: row.short_name,
      motto: row.motto,
      welcome_message: row.welcome_message,
      location: row.location,
      accent_color: isHexColor(row.accent_color) ? row.accent_color : DEFAULT_SETTINGS.accent_color,
      has_custom_logo: Boolean(row.has_custom_logo),
      logo_version: version,
    };
  } catch {
    return { ...DEFAULT_SETTINGS, has_custom_logo: false, logo_version: "oficial" };
  }
}

export function detectImageMime(bytes: Uint8Array): "image/png" | "image/jpeg" | "image/webp" | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export function asBytes(value: unknown): Uint8Array | null {
  if (!value) return null;
  if (value instanceof Uint8Array) return value;
  if (Buffer.isBuffer(value)) return new Uint8Array(value);
  if (typeof value === "string") {
    if (value.startsWith("\\x")) return Uint8Array.from(Buffer.from(value.slice(2), "hex"));
    return Uint8Array.from(Buffer.from(value, "base64"));
  }
  return null;
}
