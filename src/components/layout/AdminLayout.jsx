import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, Building2, FileText,
  Settings, LogOut, Menu, X, ChevronRight,
  Droplets, Zap, Receipt
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import ThemeToggle from "../common/ThemeToggle";
import ConfirmDialog from "../common/ConfirmDialog";

const navItems = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true },
  { to: "/admin/usuarios", icon: Users, label: "Usuarios" },
  { to: "/admin/inmuebles", icon: Building2, label: "Inmuebles" },
  { to: "/admin/recibos/agua", icon: Droplets, label: "Recibos de agua" },
  { to: "/admin/recibos/luz", icon: Zap, label: "Recibos de luz" },
  { to: "/admin/rentas", icon: Receipt, label: "Rentas" },
  { to: "/admin/configuracion", icon: Settings, label: "Configuración" },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64
        bg-white dark:bg-gray-900
        border-r border-gray-200 dark:border-gray-700
        transform transition-transform duration-200 ease-in-out
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:inset-auto flex flex-col
      `}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Building2 className="text-primary-600" size={24} />
            <span className="font-bold text-gray-900 dark:text-gray-100">AdminDepa</span>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400">
              <X size={20} />
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                transition-colors group
                ${isActive
                  ? "bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100"}
              `}>
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive
                    ? "text-primary-600 dark:text-primary-400"
                    : "text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300"} />
                  {label}
                  {isActive && <ChevronRight size={14} className="ml-auto text-primary-400" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
              <span className="text-primary-700 dark:text-primary-400 text-sm font-bold">
                {user?.nombre?.[0]?.toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{user?.nombre}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Administrador</p>
            </div>
          </div>
          <button onClick={() => setConfirmLogout(true)}
            className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400
              hover:text-red-600 dark:hover:text-red-400 transition-colors w-full">
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)} />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center h-16 px-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-500 mr-3">
            <Menu size={22} />
          </button>
          <Building2 className="text-primary-600 mr-2" size={20} />
          <span className="font-bold text-gray-900 dark:text-gray-100">AdminDepa</span>
          <div className="ml-auto"><ThemeToggle /></div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="¿Cerrar sesión?"
        message="Tu sesión activa se cerrará y tendrás que iniciar sesión nuevamente."
        confirmLabel="Cerrar sesión"
      />
    </div>
  );
}