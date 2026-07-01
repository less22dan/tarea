import { useQuery } from "@tanstack/react-query";
import { CheckCircle, XCircle, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { getEstadoCuentaInquilino } from "../../api/estadoCuenta";
import Spinner from "../../components/common/Spinner";
import { formatMoney, formatMonth } from "../../utils/helpers";

function ConceptoFila({ label, monto, pagado, recargo }) {
  if (monto === 0) return null;
  return (
    <div className={`flex items-center justify-between py-2 px-3 rounded-lg text-sm
      ${pagado ? "bg-green-50" : "bg-red-50"}`}>
      <div className="flex items-center gap-2">
        {pagado
          ? <CheckCircle size={14} className="text-green-500 shrink-0" />
          : <XCircle size={14} className="text-red-400 shrink-0" />}
        <span className={pagado ? "text-green-700" : "text-red-700"}>{label}</span>
      </div>
      <div className="text-right">
        <span className={`font-medium ${pagado ? "text-green-700" : "text-red-700"}`}>
          {formatMoney(monto)}
        </span>
        {!pagado && recargo > 0 && (
          <p className="text-xs text-red-500 flex items-center gap-0.5 justify-end">
            <AlertTriangle size={10} /> +{formatMoney(recargo)} recargo
          </p>
        )}
      </div>
    </div>
  );
}

function MesCard({ concepto }) {
  const [open, setOpen] = useState(true);
  const tienePendiente = !concepto.rentaPagada || !concepto.aguaPagada || !concepto.luzPagada;

  return (
    <div className={`rounded-xl border overflow-hidden ${tienePendiente ? "border-red-200" : "border-green-200"}`}>
      <button onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center justify-between px-4 py-3 text-left
          ${tienePendiente ? "bg-red-50" : "bg-green-50"}`}>
        <div>
          <p className={`font-semibold capitalize ${tienePendiente ? "text-red-800" : "text-green-800"}`}>
            {formatMonth(concepto.periodo)}
          </p>
          <p className={`text-xs mt-0.5 ${tienePendiente ? "text-red-600" : "text-green-600"}`}>
            {tienePendiente ? `Pendiente: ${formatMoney(concepto.totalMes)}` : "Al corriente ✓"}
          </p>
        </div>
        {open ? <ChevronUp size={16} className="text-gray-400" />
               : <ChevronDown size={16} className="text-gray-400" />}
      </button>

      {open && (
        <div className="p-4 space-y-2 bg-white">
          <ConceptoFila label="Renta" monto={concepto.renta}
            pagado={concepto.rentaPagada} recargo={concepto.recargoRenta} />
          <ConceptoFila label="Agua" monto={concepto.agua}
            pagado={concepto.aguaPagada} recargo={concepto.recargoAgua} />
          <ConceptoFila label="Luz" monto={concepto.luz}
            pagado={concepto.luzPagada} recargo={concepto.recargoLuz} />
        </div>
      )}
    </div>
  );
}

export default function EstadoCuentaPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["estado-cuenta-inquilino"],
    queryFn: () => getEstadoCuentaInquilino().then(r => r.data.data),
  });

  if (isLoading) return <Spinner size="lg" />;

  if (error) return (
    <div className="text-center py-12">
      <p className="text-red-500">No tienes un contrato activo.</p>
    </div>
  );

  const hayDeuda = data.totalPendiente > 0;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Estado de cuenta</h1>
        <p className="text-gray-500 text-sm">{data.inmuebleNombre}</p>
      </div>

      {/* Resumen */}
      <div className={`rounded-2xl p-5 mb-6 ${hayDeuda
        ? "bg-gradient-to-br from-red-500 to-red-600"
        : "bg-gradient-to-br from-green-500 to-green-600"}`}>
        <p className="text-white/80 text-sm mb-1">Total pendiente</p>
        <p className="text-white text-4xl font-bold">{formatMoney(data.totalPendiente)}</p>
        <p className="text-white/70 text-sm mt-2">
          {hayDeuda ? "Tienes pagos pendientes" : "¡Estás al corriente en todos tus pagos!"}
        </p>
      </div>

      {/* Por mes */}
      <div className="space-y-3">
        {data.conceptosPorMes.length === 0 ? (
          <p className="text-center text-gray-400 py-8">Sin movimientos registrados</p>
        ) : (
          [...data.conceptosPorMes].reverse().map((concepto, i) => (
            <MesCard key={i} concepto={concepto} />
          ))
        )}
      </div>
    </div>
  );
}