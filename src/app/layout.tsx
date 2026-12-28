import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import SiteHeader from "./_myComponents/SiteHeader";
import "./globals.css";

// Archivo cut down to the weights (400 to 800) and widths (100% to 125%) this site uses.
const archivo = localFont({
  src: "../fonts/archivo-latin.woff2",
  variable: "--font-archivo",
  weight: "400 800",
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
});

export const metadata: Metadata = {
  title: { default: "Gym: weekly training plans", template: "%s | Gym" },
  description:
    "Weekly muscle, stamina and strength plans with a set-by-set workout tracker and rest timer.",
};

export const viewport: Viewport = { themeColor: "#f7f7f5" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${archivo.variable} flex min-h-dvh flex-col font-sans antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-background focus:p-3"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
