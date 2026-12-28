import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "BicoControl",
    short_name: "BicoControl",
    description: "Controle de diárias: dias trabalhados, a receber e recebido.",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#f2f4f1",
    theme_color: "#1f5fbf",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
