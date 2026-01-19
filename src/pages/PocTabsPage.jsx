import { useState } from "react";
import { Box, Tab, Tabs, Typography } from "@mui/material";
import ErrorMessage from "../shared/components/ErrorMessage";
import SourcePanel from "../shared/components/SourcePanel";

const SOURCES = ["H&M", "Zara", "Nike", "Adidas", "Mango"];

export default function PocTabsPage() {
  const [tab, setTab] = useState(0);
  const [apiError, setApiError] = useState("");
  // Guardamos resultados por fuente (pestaña) para no perderlos al cambiar de tab.
  const [itemsBySource, setItemsBySource] = useState(() => ({})); // Ej: { "H&M": [...], "Zara": [...] }

  // Guardamos estado de carga por fuente para evitar doble ejecución por pestaña.
  const [loadingBySource, setLoadingBySource] = useState(() => ({})); // Ej: { "H&M": true/false, ... }

  const handleSearch = async (payload) => {
    console.log("SEARCH:", payload);

    const sourceName = payload?.sourceName;
    const query = payload?.query;

    try {
      setApiError("");
      setLoadingBySource((prev) => ({ ...prev, [sourceName]: true })); // Loading ON (esta pestaña)

      const res = await fetch("/api/scrape/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: sourceName, query }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      console.log("SCRAPE:", data);
      setItemsBySource((prev) => ({ ...prev, [sourceName]: data.items ?? [] })); // Guarda items por fuente
    } catch (e) {
      console.error(e);
      setApiError("No se pudo conectar al backend.");
    } finally {
      // Apagamos el loading de ESTA pestaña, siempre (éxito o error).
      setLoadingBySource((prev) => ({ ...prev, [sourceName]: false }));
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable">
        {SOURCES.map((name) => (
          <Tab key={name} label={name} />
        ))}
      </Tabs>

      <Box sx={{ p: 2 }}>
        <Typography variant="h6">Fuente seleccionada: {SOURCES[tab]}</Typography>
        <ErrorMessage title="Backend" message={apiError} />
        <SourcePanel
          sourceName={SOURCES[tab]}
          onSearch={handleSearch}
          items={itemsBySource[SOURCES[tab]] ?? []}
          loading={Boolean(loadingBySource[SOURCES[tab]])}
        />
      </Box>
    </Box>
  );
}