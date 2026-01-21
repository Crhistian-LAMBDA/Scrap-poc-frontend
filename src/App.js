// scrap_ract/src/App.js

// Estilos globales de la app.
import "./App.css";

// Layout principal reutilizable (header + padding).
import AppLayout from "./layouts/AppLayout";

// Vista principal (tabs).
import HomePage from "./pages/HomePage";

function App() {
  // Renderizamos el layout global y dentro la vista principal.
  return (
    <AppLayout title="Seguros Bolívar - Radicados">
      <HomePage />
    </AppLayout>
  );
}

export default App;
