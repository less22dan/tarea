import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Plus, Zap, Download, CheckCircle, Eye, Pencil, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  getGeneralesLuz, crearGeneralLuz, editarGeneralLuz, eliminarGeneralLuz,
  generarRecibosLuz, getRecibosLuzContrato,
  pagarLuz, descargarPdfLuz, eliminarReciboLuz
} from "../../api/recibos";
import { getContratos } from "../../api/inmuebles";
import Modal from "../../components/common/Modal";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import MonthInput from "../../components/common/MonthInput";
import { formatMoney, formatMonth, formatDate, downloadBlob } from "../../utils/helpers";

// ── Formulario recibo general ─────────────────────────────────────────────────
function FormGeneralLuz({ onSubmit, loading, defaultValues }) {
  const { register, handleSubmit, watch, control, formState: { errors }, reset } = useForm({
    defaultValues: defaultValues || {},
    mode: "onBlur",
  });

  useEffect(() => { if (defaultValues) reset(defaultValues); }, [defaultValues]);

  const totalRecibo = parseFloat(watch("totalRecibo") || 0);
  const totalKw     = parseFloat(watch("totalKw")     || 0);
  const precioKw    = totalKw > 0 ? (totalRecibo / totalKw).toFixed(6) : "—";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {!defaultValues?.id && (
        <div>
          <label className="label">Período</label>
          <Controller name="periodo" control={control}
            rules={{ required: "Selecciona el período" }}
            render={({ field }) => (
              <MonthInput
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                error={errors.periodo?.message}
              />
            )} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Total del recibo CFE ($)</label>
          <input type="number" step="0.01" min="0"
            className={`input ${errors.totalRecibo ? "border-red-400" : ""}`}
            placeholder="0.00"
            {...register("totalRecibo", {
              required: "Requerido",
              min: { value: 0.01, message: "Debe ser mayor a 0" }
            })} />
          {errors.totalRecibo && <p className="text-red-500 text-xs mt-1">{errors.totalRecibo.message}</p>}
        </div>
        <div>
          <label className="label">Total kW consumidos</label>
          <input type="number" step="0.001" min="0"
            className={`input ${errors.totalKw ? "border-red-400" : ""}`}
            placeholder="0.000"
            {...register("totalKw", {
              required: "Requerido",
              min: { value: 0.001, message: "Debe ser mayor a 0" }
            })} />
          {errors.totalKw && <p className="text-red-500 text-xs mt-1">{errors.totalKw.message}</p>}
        </div>
      </div>

      {/* Previsualización */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3 text-sm space-y-1">
        <p className="font-medium text-yellow-800 dark:text-yellow-300 mb-2">Cálculo automático</p>
        <div className="flex justify-between text-yellow-700 dark:text-yellow-400">
          <span>Precio por kW</span>
          <span className="font-medium">${precioKw}</span>
        </div>
        <div className="flex justify-between text-yellow-700 dark:text-yellow-400">
          <span>Total recibo</span>
          <span className="font-medium">{formatMoney(totalRecibo)}</span>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </form>
  );
}

// ── Formulario lecturas individuales ─────────────────────────────────────────
function FormLecturasLuz({ reciboGeneral, contratos, onSubmit, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ mode: "onBlur" });
  const contratosActivos = contratos.filter(c => c.activo);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3 text-sm mb-2">
        <p className="font-medium text-yellow-800 dark:text-yellow-300">
          {formatMonth(reciboGeneral.periodo)}
        </p>
        <p className="text-yellow-700 dark:text-yellow-400">
          Precio kW: {formatMoney(reciboGeneral.precioKw)} ·
          Total CFE: {formatMoney(reciboGeneral.totalRecibo)}
        </p>
      </div>

      <div>
        <label className="label">Fecha de vencimiento</label>
        <input type="date"
          className={`input ${errors.fechaVencimiento ? "border-red-400" : ""}`}
          {...register("fechaVencimiento", { required: "Requerido" })} />
        {errors.fechaVencimiento && (
          <p className="text-red-500 text-xs mt-1">{errors.fechaVencimiento.message}</p>
        )}
      </div>

      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Lecturas actuales</p>
        {contratosActivos.map((contrato, i) => (
          <div key={contrato.id}
            className="border border-gray-200 dark:border-gray-700 rounded-lg p-3">
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-2">
              {contrato.inmuebleNombre} — {contrato.inquilinoNombre}
            </p>
            <input type="hidden" value={contrato.id}
              {...register(`lecturas.${i}.contratoId`)} />
            <input type="hidden" value={reciboGeneral.id}
              {...register(`lecturas.${i}.reciboGeneralId`)} />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Lectura anterior (kW)</label>
                <input type="number" step="0.001"
                  className="input bg-gray-50 dark:bg-gray-800"
                  placeholder="Automática de BD"
                  {...register(`lecturas.${i}.lecturaAnteriorManual`)} />
                <p className="text-xs text-gray-400 mt-0.5">Solo si es el primer recibo</p>
              </div>
              <div>
                <label className="label">Lectura actual (kW) *</label>
                <input type="number" step="0.001"
                  className={`input ${errors.lecturas?.[i]?.lecturaActual ? "border-red-400" : ""}`}
                  placeholder="0.000"
                  {...register(`lecturas.${i}.lecturaActual`, {
                    required: "Requerido",
                    min: { value: 0, message: "Valor inválido" }
                  })} />
                {errors.lecturas?.[i]?.lecturaActual && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.lecturas[i].lecturaActual.message}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-2">
              <label className="label">Nota <span className="text-gray-400 font-normal">(opcional)</span></label>
              <input className="input" placeholder="Sin novedad"
                {...register(`lecturas.${i}.nota`)} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Generando..." : `Generar ${contratosActivos.length} recibos`}
        </button>
      </div>
    </form>
  );
}

// ── Detalle de recibos individuales ──────────────────────────────────────────
function DetalleRecibosLuz({ reciboGeneral, contratos }) {
  const [confirm, setConfirm] = useState({ open: false, id: null });

  const { data: recibos = [], isLoading, refetch } = useQuery({
    queryKey: ["recibos-luz", reciboGeneral.id],
    queryFn: async () => {
      const activos = contratos.filter(c => c.activo);
      const todos = await Promise.all(
        activos.map(c =>
          getRecibosLuzContrato(c.id).then(r =>
            r.data.data.filter(rec => rec.periodo === reciboGeneral.periodo)
          )
        )
      );
      return todos.flat();
    },
  });

  const pagarMut = useMutation({
    mutationFn: pagarLuz,
    onSuccess: () => { toast.success("Recibo pagado"); refetch(); },
    onError: () => toast.error("Error al registrar pago"),
  });

  const eliminarMut = useMutation({
    mutationFn: eliminarReciboLuz,
    onSuccess: () => { toast.success("Recibo eliminado"); refetch(); },
    onError: () => toast.error("Error al eliminar"),
  });

  const descargar = async (id, nombre) => {
    try {
      const res = await descargarPdfLuz(id);
      downloadBlob(res.data, `recibo-luz-${nombre}.pdf`);
    } catch {
      toast.error("Error al descargar PDF");
    }
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-2 mt-2">
      {recibos.length === 0 ? (
        <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
          Sin recibos generados para este período
        </p>
      ) : recibos.map(r => (
        <div key={r.id}
          className="flex items-center justify-between p-3
            bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
          <div>
            <p className="font-medium text-gray-800 dark:text-gray-200">{r.inmuebleNombre}</p>
            <p className="text-gray-500 dark:text-gray-400 text-xs">{r.inquilinoNombre}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {r.lecturaAnterior} → {r.lecturaActual} kW · Consumo: {r.kwConsumidos} kW
            </p>
            {r.nota && (
              <p className="text-xs text-gray-400 italic mt-0.5">Nota: {r.nota}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="font-bold text-gray-900 dark:text-gray-100">{formatMoney(r.total)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Vence: {formatDate(r.fechaVencimiento)}
              </p>
              {r.pagado && r.fechaPago && (
                <p className="text-xs text-green-600 dark:text-green-400">
                  Pagado: {formatDate(r.fechaPago)}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1 items-end">
              {r.pagado ? (
                <span className="badge-green flex items-center gap-1">
                  <CheckCircle size={10} /> Pagado
                </span>
              ) : (
                <button
                  onClick={() => pagarMut.mutate(r.id)}
                  disabled={pagarMut.isPending}
                  className="badge-yellow cursor-pointer hover:bg-yellow-200
                    dark:hover:bg-yellow-800 transition-colors">
                  Marcar pagado
                </button>
              )}
              <div className="flex gap-2 items-center">
                <button onClick={() => descargar(r.id, r.inmuebleNombre)}
                  className="flex items-center gap-1 text-xs text-primary-600
                    hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-200">
                  <Download size={11} /> PDF
                </button>
                {!r.pagado && (
                  <button onClick={() => setConfirm({ open: true, id: r.id })}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                    title="Eliminar recibo">
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}

      <ConfirmDialog
        open={confirm.open}
        onClose={() => setConfirm({ open: false })}
        onConfirm={() => eliminarMut.mutate(confirm.id)}
        title="¿Eliminar recibo?"
        message="Se eliminará este recibo de luz permanentemente. Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        danger
      />
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function RecibosLuzPage() {
  const qc = useQueryClient();
  const [modalGeneral, setModalGeneral] = useState({ open: false, general: null });
  const [modalLecturas, setModalLecturas] = useState({ open: false, reciboGeneral: null });
  const [confirm, setConfirm] = useState({ open: false, id: null });
  const [expandido, setExpandido] = useState(null);

  const { data: generales = [], isLoading } = useQuery({
    queryKey: ["generales-luz"],
    queryFn: () => getGeneralesLuz().then(r => r.data.data),
  });

  const { data: contratos = [] } = useQuery({
    queryKey: ["contratos"],
    queryFn: () => getContratos().then(r => r.data.data),
  });

  const parsearForm = (data) => ({
    periodo:      data.periodo + "-01",
    totalRecibo:  parseFloat(data.totalRecibo),
    totalKw:      parseFloat(data.totalKw),
  });

  const crearMut = useMutation({
    mutationFn: (data) => crearGeneralLuz(parsearForm(data)),
    onSuccess: () => {
      qc.invalidateQueries(["generales-luz"]);
      toast.success("Recibo general creado");
      setModalGeneral({ open: false });
    },
    onError: (e) => toast.error(e.response?.data?.message || "Error al crear"),
  });

  const editarMut = useMutation({
    mutationFn: ({ id, data }) => editarGeneralLuz(id, parsearForm(data)),
    onSuccess: () => {
      qc.invalidateQueries(["generales-luz"]);
      toast.success("Recibo actualizado");
      setModalGeneral({ open: false });
    },
    onError: (e) => toast.error(e.response?.data?.message || "Error al actualizar"),
  });

  const eliminarMut = useMutation({
    mutationFn: eliminarGeneralLuz,
    onSuccess: () => {
      qc.invalidateQueries(["generales-luz"]);
      toast.success("Recibo general eliminado");
    },
    onError: () => toast.error("Error al eliminar"),
  });

  const generarMut = useMutation({
    mutationFn: ({ reciboGeneralId, data }) => {
      const lecturas = data.lecturas.map(l => ({
        ...l,
        lecturaActual: parseFloat(l.lecturaActual),
        lecturaAnteriorManual: l.lecturaAnteriorManual
          ? parseFloat(l.lecturaAnteriorManual)
          : null,
        fechaVencimiento: data.fechaVencimiento,
      }));
      return generarRecibosLuz(reciboGeneralId, lecturas);
    },
    onSuccess: () => {
      toast.success("Recibos generados y enviados por WhatsApp");
      setModalLecturas({ open: false });
      qc.invalidateQueries(["recibos-luz"]);
    },
    onError: (e) => toast.error(e.response?.data?.message || "Error al generar"),
  });

  const handleSubmitGeneral = (data) => {
    if (modalGeneral.general) {
      editarMut.mutate({ id: modalGeneral.general.id, data });
    } else {
      crearMut.mutate(data);
    }
  };

  if (isLoading) return <Spinner size="lg" />;

  return (
    <div>
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Recibos de luz</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            {generales.length} período{generales.length !== 1 ? "s" : ""} registrado{generales.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={() => setModalGeneral({ open: true, general: null })}
          className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Nuevo período
        </button>
      </div>

      {/* Lista vacía */}
      {!generales.length ? (
        <div className="card">
          <EmptyState icon={Zap} title="Sin recibos de luz"
            description="Crea el primer recibo general del mes para comenzar"
            action={
              <button onClick={() => setModalGeneral({ open: true, general: null })}
                className="btn-primary">
                Crear recibo general
              </button>
            } />
        </div>
      ) : (
        <div className="space-y-4">
          {[...generales].reverse().map(general => (
            <div key={general.id} className="card">

              {/* Header de la card */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl
                    flex items-center justify-center">
                    <Zap className="text-yellow-600 dark:text-yellow-400" size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100 capitalize">
                      {formatMonth(general.periodo)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Total CFE: {formatMoney(general.totalRecibo)} ·
                      kW: {formatMoney(general.precioKw)}/kW
                    </p>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex items-center gap-2 flex-wrap justify-end">
                  <button
                    onClick={() => setModalLecturas({ open: true, reciboGeneral: general })}
                    className="btn-secondary text-xs py-1.5 flex items-center gap-1">
                    <Plus size={13} /> Generar recibos
                  </button>
                  <button
                    onClick={() => setExpandido(expandido === general.id ? null : general.id)}
                    className="btn-secondary text-xs py-1.5 flex items-center gap-1">
                    <Eye size={13} />
                    {expandido === general.id ? "Ocultar" : "Ver recibos"}
                  </button>
                  <button
                    onClick={() => setModalGeneral({
                      open: true,
                      general: {
                        ...general,
                        periodo: general.periodo?.slice(0, 7),
                      }
                    })}
                    className="text-gray-400 hover:text-primary-600 dark:hover:text-primary-400
                      transition-colors p-1"
                    title="Editar recibo general">
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setConfirm({ open: true, id: general.id })}
                    className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    title="Eliminar recibo general">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {/* Datos del recibo general */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 pt-4
                border-t border-gray-100 dark:border-gray-700">
                {[
                  { label: "Total kW", value: `${general.totalKw} kW` },
                  { label: "Total recibo CFE", value: formatMoney(general.totalRecibo) },
                  { label: "Precio por kW", value: formatMoney(general.precioKw) },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2.5">
                    <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{value}</p>
                  </div>
                ))}
              </div>

              {/* Recibos individuales expandibles */}
              {expandido === general.id && (
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <DetalleRecibosLuz reciboGeneral={general} contratos={contratos} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal — crear / editar recibo general */}
      <Modal
        open={modalGeneral.open}
        onClose={() => setModalGeneral({ open: false, general: null })}
        title={modalGeneral.general ? "Editar recibo general de luz" : "Nuevo recibo general de luz"}>
        <FormGeneralLuz
          onSubmit={handleSubmitGeneral}
          loading={crearMut.isPending || editarMut.isPending}
          defaultValues={modalGeneral.general}
        />
      </Modal>

      {/* Modal — ingresar lecturas */}
      <Modal
        open={modalLecturas.open}
        onClose={() => setModalLecturas({ open: false, reciboGeneral: null })}
        title="Ingresar lecturas de luz"
        size="lg">
        {modalLecturas.reciboGeneral && (
          <FormLecturasLuz
            reciboGeneral={modalLecturas.reciboGeneral}
            contratos={contratos}
            onSubmit={(data) => generarMut.mutate({
              reciboGeneralId: modalLecturas.reciboGeneral.id,
              data,
            })}
            loading={generarMut.isPending}
          />
        )}
      </Modal>

      {/* Confirmación eliminar general */}
      <ConfirmDialog
        open={confirm.open}
        onClose={() => setConfirm({ open: false })}
        onConfirm={() => eliminarMut.mutate(confirm.id)}
        title="¿Eliminar recibo general de luz?"
        message="Se eliminará este período y todos sus recibos individuales asociados. Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        danger
      />
    </div>
  );
}