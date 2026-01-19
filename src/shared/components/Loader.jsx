// Componente de carga reutilizable para toda la app.

import { Box, CircularProgress, Typography } from "@mui/material";

export default function Loader({ label = "Cargando..." }) {
    return (
        <Box
            // Contenedor centrado y con espacio
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap={1}
            py={4}
        >
            <CircularProgress /> {/* Spinner visual de carga */}
            <Typography variant="body2" color="text.secondary">
                {label} {/* Mensaje debajo del spinner */}
            </Typography>
        </Box>
        
    );
}