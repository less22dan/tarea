import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Settings, Save } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getConfiguracion, actualizarConfiguracion } from "../../api/estadoCuenta";
import Spinner from "../../components/common/Spinner";
import { formatDateTime } from "../../utils/helpers";

export default function ConfiguracionPage() {
  const { data: config, isLoading } = useQuery({
    queryKey: ["configuracion"],
    queryFn: () => getConfiguracion().then(r => r.data.data),
  });

  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    if (config) reset({
      tarifaRecargoDiario: config.tarifaRecargoDiario,
      diasToleranciaRenta: config.diasToleranciaRenta,
    });
  }, [config]);

  const mut = useMutation({
    mutationFn: ({ tarifaRecargoDiario, diasToleranciaRenta }) =>
      actualizarConfiguracion(tarifaRecargoDiario, diasToleranciaRenta),
    onSuccess: () => toast.success("Configuración actualizada"),
    onError: () => toast.error("Error al actualizar"),
  });

  if (isLoading) return <Spinner size="lg" />;

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="text-gray-500 text-sm mt-1">Parámetros del sistema de cobros</p>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-6">
          <Settings className="text-primary-500" size={20} />
          <h2 className="font-semibold text-gray-800">Tarifas de recargo</h2>
        </div>

        <form onSubmit={handleSubmit(data => mut.mutate(data))} className="space-y-6">
          <div>
            <label className="label">Tarifa de recargo diario (MXN)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
              <input type="number" step="0.01" min="0" className="input pl-7"
                {...register("tarifaRecargoDiario", { required: true })} />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Monto que se agrega por cada día de atraso en cualquier pago
            </p>
          </div>

          <div>
            <label className="label">Días de tolerancia para renta</label>
            <input type="number" min="0" max="10" className="input"
              {...register("diasToleranciaRenta", { required: true })} />
            <p className="text-xs text-gray-500 mt-1">
              Días después del día de pago antes de comenzar a generar recargos en renta.
              Los recibos de agua y luz no tienen tolerancia.
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-700">
            <strong>Ejemplo:</strong> Con tarifa de $50 diarios y 2 días de tolerancia en renta,
            si el día de pago es el 1 y no se paga, los recargos comienzan el día 4 ($50, $100, $150...).
            Para recibos, los recargos inician al día siguiente del vencimiento.
          </div>

          <div className="flex items-center justify-between pt-2">
            {config?.updatedAt && (
              <p className="text-xs text-gray-400">
                Última actualización: {formatDateTime(config.updatedAt)}
              </p>
            )}
            <button type="submit" disabled={mut.isPending}
              className="btn-primary flex items-center gap-2 ml-auto">
              <Save size={16} />
              {mut.isPending ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}