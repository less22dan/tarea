import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Receipt, CheckCircle, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import { getContratos } from "../../api/inmuebles";
import { getRentasContrato, pagarRenta } from "../../api/recibos";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import { formatMoney, formatDate, formatMonth } from "../../utils/helpers";

function RentasContrato({ contrato }) {
  const qc = useQueryClient();

  const { data: rentas = [], isLoading } = useQuery({
    queryKey: ["rentas", contrato.id],
    queryFn: () => getRentasContrato(contrato.id).then(r => r.data.data),
  });

  const pagarMut = useMutation({
    mutationFn: pagarRenta,
    onSuccess: () => { qc.invalidateQueries(["rentas", contrato.id]); toast.success("Renta marcada como pagada"); },
    onError: () => toast.error("Error al registrar pago"),
  });

  if (isLoading) return <Spinner size="sm" />;

  const pendientes = rentas.filter(r => !r.pagado);
  const pagadas    = rentas.filter(r => r.pagado);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">{contrato.inmuebleNombre}</h3>
          <p className="text-sm text-gray-500">{contrato.inquilinoNombre} · {formatMoney(contrato.montoRenta)}/mes</p>
        </div>
        <div className="text-right">
          {pendientes.length > 0 ? (
            <span className="badge-red flex items-center gap-1">
              <AlertTriangle size={11} /> {pendientes.length} pendiente{pendientes.length > 1 ? "s" : ""}
            </span>
          ) : (
            <span className="badge-green flex items-center gap-1">
              <CheckCircle size={11} /> Al corriente
            </span>
          )}
        </div>
      </div>

      {rentas.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-3">Sin cargos de renta generados</p>
      ) : (
        <div className="space-y-2">
          {/* Pendientes primero */}
          {pendientes.map(r => (
            <div key={r.id}
              className="flex items-center justify-between p-3 bg-red-50 rounded-lg text-sm">
              <div>
                <p className="font-medium text-red-800 capitalize">{formatMonth(r.periodo)}</p>
                <p className="text-xs text-red-600">Vence: {formatDate(r.fechaVencimiento)}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className="font-bold text-red-700">{formatMoney(r.monto)}</p>
                <button onClick={() => pagarMut.mutate(r.id)}
                  disabled={pagarMut.isPending}
                  className="btn-primary text-xs py-1 px-3">
                  Registrar pago
                </button>
              </div>
            </div>
          ))}
          {/* Pagadas */}
          {pagadas.slice(-3).map(r => (
            <div key={r.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm">
              <div>
                <p className="font-medium text-gray-600 capitalize">{formatMonth(r.periodo)}</p>
                <p className="text-xs text-gray-400">Pagado: {formatDate(r.fechaPago)}</p>
              </div>
              <div className="flex items-center gap-2">
                <p className="font-medium text-gray-500">{formatMoney(r.monto)}</p>
                <span className="badge-green flex items-center gap-1">
                  <CheckCircle size={10} /> Pagado
                </span>
              </div>
            </div>
          ))}
          {pagadas.length > 3 && (
            <p className="text-xs text-gray-400 text-center pt-1">
              +{pagadas.length - 3} pagos anteriores
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function RentasPage() {
  const { data: contratos = [], isLoading } = useQuery({
    queryKey: ["contratos"],
    queryFn: () => getContratos().then(r => r.data.data),
  });

  const contratosActivos = contratos.filter(c => c.activo);

  if (isLoading) return <Spinner size="lg" />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Rentas</h1>
        <p className="text-gray-500 text-sm mt-1">
          {contratosActivos.length} contratos activos — Los cargos se generan automáticamente cada mes
        </p>
      </div>

      {!contratosActivos.length ? (
        <div className="card">
          <EmptyState icon={Receipt} title="Sin contratos activos"
            description="Asigna inquilinos a los inmuebles para comenzar a gestionar rentas" />
        </div>
      ) : (
        <div className="space-y-4">
          {contratosActivos.map(c => (
            <RentasContrato key={c.id} contrato={c} />
          ))}
        </div>
      )}
    </div>
  );
}