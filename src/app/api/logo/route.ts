import { readFile } from "node:fs/promises";
import { sql } from "@/lib/db";
import { asBytes } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await sql<{ logo_bytes: unknown; logo_mime: string | null }>(
      "select logo_bytes, logo_mime from church_settings where id = 1",
    );
    const bytes = asBytes(rows[0]?.logo_bytes);
    const mime = rows[0]?.logo_mime;
    if (bytes && mime && ["image/png", "image/jpeg", "image/webp"].includes(mime)) {
      return new Response(Buffer.from(bytes), {
        headers: {
          "content-type": mime,
          "cache-control": "public, max-age=60",
          "x-content-type-options": "nosniff",
        },
      });
    }
  } catch {
    // Fall back to the official file when settings are not ready yet.
  }

  const file = await readFile("public/logo-icc.png");
  return new Response(file, {
    headers: {
      "content-type": "image/png",
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff",
    },
  });
}
