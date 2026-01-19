import { useState } from "react";
import { Box, Button, Stack, TextField, Typography } from "@mui/material";
import ErrorMessage from "./ErrorMessage";

export default function SourcePanel({ sourceName, onSearch, items = [], loading = false }) {

  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        {sourceName}
      </Typography>

      <ErrorMessage title="Validación" message={error} />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 2 }}>
        <TextField label="Búsqueda" placeholder="ej: vestido" fullWidth value={query} onChange={e => setQuery(e.target.value)} />
        <Button
          variant="contained"
          disabled={loading}
          onClick={() => {
            const trimmed = query.trim();
            if (!trimmed) {
              setError("Escribe una búsqueda antes de continuar.");
              return;
            }
            setError("");
            onSearch?.({ sourceName, query: trimmed });
          }}
        >
          {loading ? "Buscando..." : "Buscar"}
        </Button>
        <Button variant="outlined">Exportar</Button>
      </Stack>

      <Typography color="text.secondary">
        Resultados: {items.length} {loading ? "(cargando...)" : ""}
      </Typography>
    </Box>
  );
}