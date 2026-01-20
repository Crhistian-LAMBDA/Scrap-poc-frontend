// scrap_ract/src/pages/PocTabsPage.jsx

// Página principal con pestañas para fuentes predefinidas (POC).
import { useMemo, useState } from "react";

// Componentes UI (Material UI).
import { Box, Tab, Tabs, Typography } from "@mui/material";

// Componentes compartidos.
import ErrorMessage from "../shared/components/ErrorMessage";
import SourcePanel from "../shared/components/SourcePanel";

// Fuentes predefinidas del POC (clave fija + etiqueta visible).
const SOURCES = [
  { key: "posts", label: "Posts" },
  { key: "users", label: "Users" },
  { key: "bitcoin", label: "Bitcoin" },
  { key: "quotes", label: "Quotes" },
  { key: "books", label: "Books" },
];

export default function PocTabsPage() {
  // Índice de pestaña activa.
  const [tab, setTab] = useState(0);

  // Error de backend (se muestra en un área consistente del layout).
  const [apiError, setApiError] = useState("");

  // Resultados por fuente (no se pierden al cambiar de pestaña).
  const [itemsBySource, setItemsBySource] = useState(() => ({}));

  // Carga por fuente (evita doble ejecución por pestaña).
  const [loadingBySource, setLoadingBySource] = useState(() => ({}));

  // Fuente actual (según tab seleccionado).
  const currentSource = useMemo(() => SOURCES[tab], [tab]);

  // Ejecuta la búsqueda (en el POC actual llama al endpoint de ejemplo).
  const handleSearch = async (payload) => {
    // Leer el contrato del payload (clave fija + query).
    const sourceKey = payload?.sourceKey;
    const query = payload?.query;

    try {
      // Reset visual de error y activar loading solo para esa fuente.
      setApiError("");
      setLoadingBySource((prev) => ({ ...prev, [sourceKey]: true }));

      // Llamada al backend (POC actual: endpoint general).
      const res = await fetch("/api/scrape/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Enviamos source como clave fija para alinear al contrato futuro.
        body: JSON.stringify({ source: sourceKey, query }),
      });

      // Validación HTTP mínima.
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Parseo de respuesta JSON.
      const data = await res.json();

      // Guardar items en el bucket de esa fuente.
      setItemsBySource((prev) => ({ ...prev, [sourceKey]: data.items ?? [] }));
    } catch (e) {
      // Log técnico y mensaje user-friendly.
      console.error(e);
      setApiError("No se pudo conectar al backend.");
    } finally {
      // Apagar loading SOLO para esa fuente (siempre).
      setLoadingBySource((prev) => ({ ...prev, [sourceKey]: false }));
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
      {/* Tabs visibles para navegar fuentes (POC) */}
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        variant="scrollable"
        allowScrollButtonsMobile
        aria-label="Fuentes de scraping"
      >
        {SOURCES.map((s) => (
          <Tab key={s.key} label={s.label} />
        ))}
      </Tabs>

      {/* Contenido debajo de tabs con padding consistente */}
      <Box sx={{ p: 2 }}>
        {/* Título de contexto: fuente seleccionada */}
        <Typography variant="h6" sx={{ mb: 1 }}>
          Fuente seleccionada: {currentSource.label}
        </Typography>

        {/* Área de error consistente (no rompe el layout) */}
        <ErrorMessage title="Backend" message={apiError} />

        {/* Panel de la fuente actual (reutilizable) */}
        <SourcePanel
          // Etiqueta visible
          sourceName={currentSource.label}
          // Clave fija (contract-friendly)
          sourceKey={currentSource.key}
          // Handler para ejecutar scraping/búsqueda
          onSearch={handleSearch}
          // Items y loading SOLO de esa fuente
          items={itemsBySource[currentSource.key] ?? []}
          loading={Boolean(loadingBySource[currentSource.key])}
        />
      </Box>
    </Box>
  );
}