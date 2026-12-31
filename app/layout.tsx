import type { Metadata } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/figtree";
import "@fontsource/caveat/500.css";
import "./design.css";
import "./globals.css";
import { ToastProvider } from "@/lib/toast";

export const metadata: Metadata = {
  title: { default: "Sacred Vitae", template: "%s · Sacred Vitae" },
  description: "Stories, gatherings and small steps towards a healthier, happier you.",
  robots: { index: false },
  icons: { icon: "/brand/logo.png" },
};

// Every page reads live data, so nothing is prerendered at build time.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="sv">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
