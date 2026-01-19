import { Alert, Box } from "@mui/material";

export default function ErrorMessage({ title = "Error", message }) {
  if (!message) return null;

  return (
    <Box py={2}>
      <Alert severity="error">
        <strong>{title}:</strong> {message}
      </Alert>
    </Box>
  );
} 