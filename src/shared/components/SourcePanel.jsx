// scrap_ract/src/shared/components/SourcePanel.jsx

// Panel reutilizable por fuente: input + botones + contador.
import { useState } from "react";

// Componentes UI (Material UI).
import { Box, Button, Stack, TextField, Typography } from "@mui/material";

// Componente compartido para mensajes de error.
import ErrorMessage from "./ErrorMessage";

// Props:
// - sourceName: etiqueta visible (ej: "Posts")
// - sourceKey: clave fija (ej: "posts")
// - onSearch: callback para ejecutar scraping/búsqueda
// - items: resultados actuales
// - loading: estado de carga para deshabilitar el botón
export default function SourcePanel({
  sourceName,
  sourceKey,
  onSearch,
  items = [],
  loading = false,
}) {
  // Query escrita por el usuario.
  const [query, setQuery] = useState("");

  // Error de validación local (input vacío, etc.).
  const [error, setError] = useState("");

  return (
    <Box sx={{ p: 2 }}>
      {/* Título de la sección (consistente por fuente) */}
      <Typography variant="h6" sx={{ mb: 2 }}>
        {sourceName}
      </Typography>

      {/* Error de validación local (no backend) */}
      <ErrorMessage title="Validación" message={error} />

      {/* Controles: input + botones */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ mb: 2 }}
      >
        <TextField
          label="Búsqueda"
          placeholder="ej: vestido"
          fullWidth
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <Button
          variant="contained"
          disabled={loading}
          onClick={() => {
            // Limpiar espacios y validar.
            const trimmed = query.trim();
            if (!trimmed) {
              setError("Escribe una búsqueda antes de continuar.");
              return;
            }

            // Quitar error y disparar búsqueda.
            setError("");
            onSearch?.({ sourceKey, query: trimmed });
          }}
        >
          {loading ? "Buscando..." : "Buscar"}
        </Button>

        {/* Botón placeholder (export se implementa en HUs futuras) */}
        <Button variant="outlined" disabled={loading}>
          Exportar
        </Button>
      </Stack>

      {/* Resumen de resultados */}
      <Typography color="text.secondary">
        Resultados: {items.length} {loading ? "(cargando...)" : ""}
      </Typography>
    </Box>
  );
}