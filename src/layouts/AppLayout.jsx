// scrap_ract/src/layouts/AppLayout.jsx

// Layout principal: mantiene header y padding consistentes.
import { Container, Box, Typography } from "@mui/material";

export default function AppLayout({ title = "Scraping POC", children }) {
  // Contenedor general con ancho máximo y padding uniforme.
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Header simple y consistente para todo el proyecto */}
      <Box sx={{ py: 3 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" component="h1">
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {/* Subtítulo informativo; se puede ajustar en siguientes HUs */}
            Plataforma Web de Scraping y Análisis (POC)
          </Typography>
        </Container>
      </Box>

      {/* Contenido principal con padding consistente */}
      <Container maxWidth="lg">
        <Box sx={{ pb: 4 }}>{children}</Box>
      </Container>
    </Box>
  );
} 