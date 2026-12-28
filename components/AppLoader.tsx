"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";

// O app depende de localStorage e da data local, então só existe no navegador.
const App = dynamic(() => import("./App"), {
  ssr: false,
  loading: () => (
    <header className="header">
      <div className="column header-top">
        <h1>BicoControl</h1>
      </div>
    </header>
  ),
});

/** Registra o service worker e informa quais arquivos guardar para uso offline. */
const setupOffline = async () => {
  await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
  const { active } = await navigator.serviceWorker.ready;
  const urls = performance
    .getEntriesByType("resource")
    .map((entry) => entry.name)
    .filter((url) => url.startsWith(`${location.origin}/_next/static/`));
  active?.postMessage({ type: "cache", urls });
};

export function AppLoader() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const start = () => void setupOffline().catch(() => {});
    // Espera a página terminar de carregar, para a lista de arquivos estar completa.
    const timer = setTimeout(start, 2000);
    return () => clearTimeout(timer);
  }, []);
  return <App />;
}
