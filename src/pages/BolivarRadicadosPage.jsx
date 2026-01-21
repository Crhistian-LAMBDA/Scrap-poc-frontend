import { useMemo, useState } from "react";
import {
  Box,
  Button,
  FormControlLabel,
  Grid,
  Switch,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import ErrorMessage from "../shared/components/ErrorMessage";
import DataTable from "../shared/components/DataTable";

function normalizeRadicados(text) {
  return (text || "")
    .replace(/\r/g, "\n")
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export default function BolivarRadicadosPage() {
  const [cookie, setCookie] = useState("");
  const [radicadosText, setRadicadosText] = useState("");
  const [useServerAuth, setUseServerAuth] = useState(false);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const columns = useMemo(
    () => [
      { field: "radicado", headerName: "Radicado", flex: 1, minWidth: 160 },
      { field: "ok", headerName: "OK", width: 90 },
      { field: "estado_normalizado", headerName: "Estado", flex: 2, minWidth: 220 },
      { field: "estado_raw", headerName: "Estado (portal)", flex: 1, minWidth: 160 },
      { field: "consulted_at", headerName: "Fecha", flex: 1, minWidth: 190 },
      { field: "error", headerName: "Error", flex: 2, minWidth: 260 },
    ],
    []
  );

  async function runQuery() {
    setError(null);

    const radicados = normalizeRadicados(radicadosText);

    if (!cookie.trim() && !useServerAuth) {
      setError(
        "Pega la cookie de sesión (header Cookie) o activa 'Usar login del servidor'. La cookie no se guarda en el sistema."
      );
      return;
    }
    if (radicados.length === 0) {
      setError("Ingresa al menos 1 radicado (uno por línea o separados por coma).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/bolivar/radicados/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cookie,
          radicados,
          use_server_auth: useServerAuth,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.detail || `Error (${res.status})`);
      }

      setRows(data.results || []);
    } catch (e) {
      setError(e?.message || "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  async function runExport(format) {
    setError(null);
    if (!rows || rows.length === 0) {
      setError("No hay resultados para exportar. Primero haz una consulta.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/bolivar/radicados/export/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format,
          results: rows,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.detail || `Export falló (${res.status})`);
      }

      const blob = await res.blob();
      const contentDisposition = res.headers.get("Content-Disposition") || "";
      const filenameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
      const filename =
        filenameMatch?.[1] || (format === "xlsx" ? "radicados.xlsx" : "radicados.pdf");

      downloadBlob(blob, filename);
    } catch (e) {
      setError(e?.message || "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="h6">Consulta de radicados (Seguros Bolívar)</Typography>
        <Typography variant="body2" color="text.secondary">
          Pega tu header <strong>Cookie</strong> de una sesión activa y consulta uno o varios radicados.
          La cookie solo se usa en memoria para esta ejecución.
        </Typography>
      </Box>

      <ErrorMessage title="Error" message={error} />

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Stack spacing={1}>
            <FormControlLabel
              control={
                <Switch
                  checked={useServerAuth}
                  onChange={(e) => setUseServerAuth(e.target.checked)}
                />
              }
              label="Usar login del servidor (credenciales en variables de entorno)"
            />
          <TextField
            label="Cookie (header)"
            placeholder='Ej: Cookie: JSESSIONID=...; ...'
            value={cookie}
            onChange={(e) => setCookie(e.target.value)}
            fullWidth
            multiline
            minRows={4}
            disabled={useServerAuth}
          />
          </Stack>
        </Grid>
        <Grid item xs={12} md={5}>
          <TextField
            label="Radicados"
            placeholder="Uno por línea (o separados por coma)"
            value={radicadosText}
            onChange={(e) => setRadicadosText(e.target.value)}
            fullWidth
            multiline
            minRows={4}
          />
        </Grid>
      </Grid>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
        <Button variant="contained" onClick={() => runQuery()} disabled={loading}>
          Consultar
        </Button>
        <Button
          variant="outlined"
          onClick={() => runExport("xlsx")}
          disabled={loading}
        >
          Exportar XLSX
        </Button>
        <Button
          variant="outlined"
          onClick={() => runExport("pdf")}
          disabled={loading}
        >
          Exportar PDF
        </Button>
      </Stack>

      <DataTable
        rows={rows}
        columns={columns}
        loading={loading}
        getRowId={(r) => r.radicado}
      />
    </Stack>
  );
}
