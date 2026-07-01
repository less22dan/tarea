import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { getEstadoCuentaAdmin } from "../../api/estadoCuenta";
import Spinner from "../../components/common/Spinner";
import { formatMoney, formatMonth } from "../../utils/helpers";

export default function EstadoCuentaAdminPage() {
  const { contratoId } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ["estado-cuenta-admin", contratoId],
    queryFn: () => getEstadoCuentaAdmin(contratoId).then(r => r.data.data),
  });

  if (isLoading) return <Spinner size="lg" />;
  if (error) return (
    <div className="text-center py-12">
      <p className="text-red-500">Error al cargar el estado de cuenta</p>
      <Link to="/admin/inmuebles" className="text-primary-600 text-sm mt-2 inline-block">← Volver</Link>
    </div>
  );

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin/inmuebles" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Estado de cuenta</h1>
          <p className="text-gray-500 text-sm">{data.inquilinoNombre} · {data.inmuebleNombre}</p>
        </div>
      </div>

      {/* Total */}
      <div className={`rounded-2xl p-5 mb-6
        ${data.totalPendiente > 0
          ? "bg-gradient-to-br from-red-500 to-red-600"
          : "bg-gradient-to-br from-green-500 to-green-600"}`}>
        <p className="text-white/80 text-sm">Total pendiente</p>
        <p className="text-white text-4xl font-bold mt-1">{formatMoney(data.totalPendiente)}</p>
        <p className="text-white/70 text-sm mt-1">
          {data.totalPendiente > 0 ? "Tiene pagos pendientes" : "Al corriente en todos los pagos"}
        </p>
      </div>

      {/* Por mes */}
      <div className="space-y-3">
        {[...data.conceptosPorMes].reverse().map((mes, i) => {
          const hayDeuda = !mes.rentaPagada || !mes.aguaPagada || !mes.luzPagada;
          return (
            <div key={i} className={`card border ${hayDeuda ? "border-red-200" : "border-green-200"}`}>
              <div className="flex items-center justify-between mb-3">
                <p className="font-semibold capitalize text-gray-900">{formatMonth(mes.periodo)}</p>
                {hayDeuda
                  ? <span className="badge-red">{formatMoney(mes.totalMes)} pendiente</span>
                  : <span className="badge-green flex items-center gap-1"><CheckCircle size={10} /> Pagado</span>}
              </div>
              <div className="space-y-2">
                {[
                  { label: "Renta", monto: mes.renta, pagado: mes.rentaPagada, recargo: mes.recargoRenta },
                  { label: "Agua", monto: mes.agua, pagado: mes.aguaPagada, recargo: mes.recargoAgua },
                  { label: "Luz", monto: mes.luz, pagado: mes.luzPagada, recargo: mes.recargoLuz },
                ].filter(c => c.monto > 0).map(({ label, monto, pagado, recargo }) => (
                  <div key={label}
                    className={`flex items-center justify-between p-2.5 rounded-lg text-sm
                      ${pagado ? "bg-green-50" : "bg-red-50"}`}>
                    <div className="flex items-center gap-2">
                      {pagado
                        ? <CheckCircle size={13} className="text-green-500" />
                        : <XCircle size={13} className="text-red-400" />}
                      <span className={pagado ? "text-green-700" : "text-red-700"}>{label}</span>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium text-sm ${pagado ? "text-green-700" : "text-red-700"}`}>
                        {formatMoney(monto)}
                      </p>
                      {!pagado && recargo > 0 && (
                        <p className="text-xs text-red-500 flex items-center justify-end gap-0.5">
                          <AlertTriangle size={10} /> +{formatMoney(recargo)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}