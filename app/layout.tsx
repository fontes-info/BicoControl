import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wght.css";
import "@fontsource-variable/public-sans/wght.css";
import "@/styles/tokens.css";
import "@/styles/base.css";

export const metadata: Metadata = {
  title: "BicoControl",
  description: "Marque os dias trabalhados, some suas diárias e controle o que já foi pago.",
  applicationName: "BicoControl",
  appleWebApp: { capable: true, title: "BicoControl", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f4f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1519" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
