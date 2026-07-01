import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import useAuthStore from "./store/authStore";

import LoginPage from "./pages/LoginPage";
import AdminLayout from "./components/layout/AdminLayout";
import InquilinoLayout from "./components/layout/InquilinoLayout";

import DashboardPage from "./pages/admin/DashboardPage";
import UsuariosPage from "./pages/admin/UsuariosPage";
import InmueblesPage from "./pages/admin/InmueblesPage";
import RecibosAguaPage from "./pages/admin/RecibosAguaPage";
import RecibosLuzPage from "./pages/admin/RecibosLuzPage";
import RentasPage from "./pages/admin/RentasPage";
import ConfiguracionPage from "./pages/admin/ConfiguracionPage";
import EstadoCuentaAdminPage from "./pages/admin/EstadoCuentaAdminPage";

import EstadoCuentaPage from "./pages/inquilino/EstadoCuentaPage";

function PrivateRoute({ children, role }) {
  const { token, user } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  if (role && user?.rol !== role) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{
        duration: 3000,
        style: { borderRadius: "10px", fontSize: "14px" }
      }} />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Admin */}
        <Route path="/admin" element={
          <PrivateRoute role="ADMIN"><AdminLayout /></PrivateRoute>
        }>
          <Route index element={<DashboardPage />} />
          <Route path="usuarios" element={<UsuariosPage />} />
          <Route path="inmuebles" element={<InmueblesPage />} />
          <Route path="recibos/agua" element={<RecibosAguaPage />} />
          <Route path="recibos/luz" element={<RecibosLuzPage />} />
          <Route path="rentas" element={<RentasPage />} />
          <Route path="configuracion" element={<ConfiguracionPage />} />
          <Route path="estado-cuenta/:contratoId" element={<EstadoCuentaAdminPage />} />
        </Route>

        {/* Inquilino */}
        <Route path="/inquilino" element={
          <PrivateRoute role="INQUILINO"><InquilinoLayout /></PrivateRoute>
        }>
          <Route index element={<Navigate to="estado-cuenta" replace />} />
          <Route path="estado-cuenta" element={<EstadoCuentaPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}