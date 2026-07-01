import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Users, Droplets, Zap, Receipt, AlertCircle, ChevronRight } from "lucide-react";
import { getInmuebles } from "../../api/inmuebles";
import { getUsuarios } from "../../api/usuarios";
import { getGeneralesAgua, getGeneralesLuz } from "../../api/recibos";
import Spinner from "../../components/common/Spinner";
import { formatMoney, formatMonth } from "../../utils/helpers";

function StatCard({ icon: Icon, label, value, color, to }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    cyan: "bg-cyan-50 text-cyan-600",
    yellow: "bg-yellow-50 text-yellow-600",
    purple: "bg-purple-50 text-purple-600",
  };
  const card = (
    <div className="card flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors[color]}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
  return to ? <Link to={to}>{card}</Link> : card;
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalInmuebles: 0,
    inmueblesSinInquilino: 0,
    totalInquilinos: 0,
    ultimoReciboAgua: null,
    ultimoReciboLuz: null,
  });

  useEffect(() => {
    const cargar = async () => {
      try {
        const [inmueblesRes, usuariosRes, aguaRes, luzRes] = await Promise.all([
          getInmuebles(),
          getUsuarios(),
          getGeneralesAgua(),
          getGeneralesLuz(),
        ]);

        const inmuebles = inmueblesRes.data.data;
        const usuarios = usuariosRes.data.data;
        const aguaList = aguaRes.data.data;
        const luzList = luzRes.data.data;

        setStats({
          totalInmuebles: inmuebles.filter(i => i.activo).length,
          inmueblesSinInquilino: inmuebles.filter(i => i.activo && !i.inquilinoId).length,
          totalInquilinos: usuarios.filter(u => u.rol === "INQUILINO" && u.activo).length,
          ultimoReciboAgua: aguaList.length > 0 ? aguaList[aguaList.length - 1] : null,
          ultimoReciboLuz: luzList.length > 0 ? luzList[luzList.length - 1] : null,
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

  if (loading) return <Spinner size="lg" />;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Resumen general del sistema</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard icon={Building2} label="Inmuebles activos"
          value={stats.totalInmuebles} color="blue" to="/admin/inmuebles" />
        <StatCard icon={Users} label="Inquilinos activos"
          value={stats.totalInquilinos} color="green" to="/admin/usuarios" />
        <StatCard icon={AlertCircle} label="Sin inquilino"
          value={stats.inmueblesSinInquilino} color="yellow" to="/admin/inmuebles" />
      </div>

      {/* Últimos recibos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {/* Agua */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Droplets className="text-cyan-500" size={20} />
              <h2 className="font-semibold text-gray-800">Último recibo de agua</h2>
            </div>
            <Link to="/admin/recibos/agua"
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              Ver todos <ChevronRight size={14} />
            </Link>
          </div>
          {stats.ultimoReciboAgua ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Período</span>
                <span className="font-medium">
                  {formatMonth(stats.ultimoReciboAgua.periodo)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Consumo total</span>
                <span className="font-medium">{stats.ultimoReciboAgua.consumoM3} m³</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Precio por m³</span>
                <span className="font-medium">
                  {formatMoney(stats.ultimoReciboAgua.precioM3)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="text-gray-500">Departamentos</span>
                <span className="font-medium">{stats.ultimoReciboAgua.numDepas}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">
              Sin recibos generados
            </p>
          )}
        </div>

        {/* Luz */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="text-yellow-500" size={20} />
              <h2 className="font-semibold text-gray-800">Último recibo de luz</h2>
            </div>
            <Link to="/admin/recibos/luz"
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              Ver todos <ChevronRight size={14} />
            </Link>
          </div>
          {stats.ultimoReciboLuz ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Período</span>
                <span className="font-medium">
                  {formatMonth(stats.ultimoReciboLuz.periodo)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total kW</span>
                <span className="font-medium">{stats.ultimoReciboLuz.totalKw} kW</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Precio por kW</span>
                <span className="font-medium">
                  {formatMoney(stats.ultimoReciboLuz.precioKw)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="text-gray-500">Total recibo</span>
                <span className="font-medium">
                  {formatMoney(stats.ultimoReciboLuz.totalRecibo)}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">
              Sin recibos generados
            </p>
          )}
        </div>
      </div>

      {/* Accesos rápidos */}
      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-4">Accesos rápidos</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { to: "/admin/recibos/agua", icon: Droplets, label: "Nuevo recibo agua", color: "text-cyan-600 bg-cyan-50" },
            { to: "/admin/recibos/luz", icon: Zap, label: "Nuevo recibo luz", color: "text-yellow-600 bg-yellow-50" },
            { to: "/admin/usuarios", icon: Users, label: "Nuevo usuario", color: "text-green-600 bg-green-50" },
            { to: "/admin/inmuebles", icon: Building2, label: "Nuevo inmueble", color: "text-blue-600 bg-blue-50" },
          ].map(({ to, icon: Icon, label, color }) => (
            <Link key={to} to={to}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 
                         hover:border-primary-200 hover:bg-primary-50 transition-colors text-center">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
                <Icon size={18} />
              </div>
              <span className="text-xs font-medium text-gray-600">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}