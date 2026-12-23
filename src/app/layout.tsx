import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Geist } from "next/font/google";
import { getChurchSettings, isHexColor, logoUrl } from "@/lib/settings";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const themeScript = `(function(){try{var t=localStorage.getItem("icc-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})();`;

function accentInk(hex: string): string {
  const value = isHexColor(hex) ? hex : "#2563eb";
  const r = Number.parseInt(value.slice(1, 3), 16);
  const g = Number.parseInt(value.slice(3, 5), 16);
  const b = Number.parseInt(value.slice(5, 7), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.62 ? "#0f172a" : "#ffffff";
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getChurchSettings();
  const icon = logoUrl(settings);
  return {
    title: `Gestión ${settings.short_name}`,
    description: `Administración interna de inventario, mantenimiento y servicio de ${settings.full_name}.`,
    icons: {
      icon,
      shortcut: icon,
      apple: icon,
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getChurchSettings();
  const brand = isHexColor(settings.accent_color) ? settings.accent_color : "#2563eb";
  return (
    <html
      lang="es"
      className={`${geistSans.variable} h-full antialiased`}
      suppressHydrationWarning
      style={
        {
          "--brand": brand,
          "--accent-ink-light": accentInk(brand),
        } as CSSProperties
      }
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <meta property="og:title" content={`Gestión ${settings.short_name}`} />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
