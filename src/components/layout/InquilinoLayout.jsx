import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Receipt, LogOut, Building2 } from "lucide-react";
import useAuthStore from "../../store/authStore";
import ThemeToggle from "../common/ThemeToggle";
import ConfirmDialog from "../common/ConfirmDialog";

export default function InquilinoLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="text-primary-600" size={20} />
            <span className="font-bold text-gray-900 dark:text-gray-100 text-sm">MiDepa</span>
          </div>
          <div className="flex items-center gap-3">
            <NavLink to="/inquilino/estado-cuenta"
              className={({ isActive }) =>
                `flex items-center gap-1.5 text-sm font-medium transition-colors
                ${isActive ? "text-primary-600" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"}`}>
              <Receipt size={16} />
              Estado de cuenta
            </NavLink>
            <ThemeToggle />
            <button onClick={() => setConfirmLogout(true)}
              className="text-gray-400 hover:text-red-500 transition-colors">
              <LogOut size={18} />
            </button>
          </div>
        </div>
        <div className="max-w-2xl mx-auto px-4 pb-2">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Hola, <span className="font-medium text-gray-700 dark:text-gray-300">{user?.nombre}</span>
          </p>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <Outlet />
      </main>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={() => { logout(); navigate("/login"); }}
        title="¿Cerrar sesión?"
        message="Tu sesión activa se cerrará."
        confirmLabel="Cerrar sesión"
      />
    </div>
  );
}