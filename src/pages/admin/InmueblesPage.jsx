import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getInmuebles, crearInmueble, actualizarInmueble, desactivarInmueble,
  getContratos, crearContrato, subirContratoPdf, desactivarContrato,
  actualizarContrato, verContratoPdf, descargarContratoPdf } from "../../api/inmuebles";
import { getInquilinos } from "../../api/usuarios";
import Modal from "../../components/common/Modal";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import { formatDate, formatMoney } from "../../utils/helpers";
import { downloadBlob } from "../../utils/helpers";
import { Plus, Pencil, Building2, Link2, FileUp, Eye, Download, Trash2, X } from "lucide-react";
import ConfirmDialog from "../../components/common/ConfirmDialog";


export default function InmueblesPage() {
  const qc = useQueryClient();
  const [modalInmueble, setModalInmueble] = useState({ open: false, inmueble: null });
  const [modalContrato, setModalContrato] = useState({ open: false, inmueble: null });
  const [modalPdf, setModalPdf] = useState({ open: false, contratoId: null });
  const [archivo, setArchivo] = useState(null);
  const [pdfViewer, setPdfViewer] = useState({ open: false, url: null, nombre: null });
  

  const { data: inmuebles = [], isLoading } = useQuery({
    queryKey: ["inmuebles"],
    queryFn: () => getInmuebles().then(r => r.data.data),
  });

  const { data: inquilinos = [] } = useQuery({
    queryKey: ["inquilinos"],
    queryFn: () => getInquilinos().then(r => r.data.data),
  });

  const { data: contratos = [] } = useQuery({
    queryKey: ["contratos"],
    queryFn: () => getContratos().then(r => r.data.data),
  });

  const crearMut = useMutation({
    mutationFn: crearInmueble,
    onSuccess: () => { qc.invalidateQueries(["inmuebles"]); toast.success("Inmueble creado"); setModalInmueble({ open: false }); },
    onError: (e) => toast.error(e.response?.data?.message || "Error"),
  });

  const actualizarMut = useMutation({
    mutationFn: ({ id, data }) => actualizarInmueble(id, data),
    onSuccess: () => { qc.invalidateQueries(["inmuebles"]); toast.success("Inmueble actualizado"); setModalInmueble({ open: false }); },
    onError: (e) => toast.error(e.response?.data?.message || "Error"),
  });

  const contratoMut = useMutation({
    mutationFn: crearContrato,
    onSuccess: () => {
      qc.invalidateQueries(["inmuebles"]);
      qc.invalidateQueries(["contratos"]);
      toast.success("Inquilino asignado");
      setModalContrato({ open: false });
    },
    onError: (e) => toast.error(e.response?.data?.message || "Error"),
  });

  const pdfMut = useMutation({
    mutationFn: ({ id, archivo }) => subirContratoPdf(id, archivo),
    onSuccess: () => { toast.success("PDF subido"); setModalPdf({ open: false }); setArchivo(null); },
    onError: () => toast.error("Error al subir PDF"),
  });

  const desactivarContratoMut = useMutation({
    mutationFn: desactivarContrato,
    onSuccess: () => {
      qc.invalidateQueries(["inmuebles"]);
      qc.invalidateQueries(["contratos"]);
      toast.success("Contrato desactivado");
    },
    onError: () => toast.error("Error"),
  });

  // Forms
  const formInmueble = useForm();
  const formContrato = useForm();

  const submitInmueble = (data) => {
    if (modalInmueble.inmueble) {
      actualizarMut.mutate({ id: modalInmueble.inmueble.id, data });
    } else {
      crearMut.mutate(data);
    }
  };

  const submitContrato = (data) => {
    contratoMut.mutate({
      ...data,
      inmuebleId: modalContrato.inmueble.id,
      montoRenta: parseFloat(data.montoRenta),
      diaPago: parseInt(data.diaPago),
    });
  };

    const verPdf = async (contratoId, nombre) => {
    try {
      const res = await verContratoPdf(contratoId);
      const url = URL.createObjectURL(res.data);
      setPdfViewer({ open: true, url, nombre });
    } catch {
      toast.error("No hay contrato PDF cargado");
    }
  };

  const descargarPdf = async (contratoId, nombre) => {
    try {
      const res = await descargarContratoPdf(contratoId);
      downloadBlob(res.data, `contrato-${nombre}.pdf`);
    } catch {
      toast.error("No hay contrato PDF cargado");
    }
  };

const [modalEditarContrato, setModalEditarContrato] = useState({ open: false, contrato: null });
const [confirmLiberar, setConfirmLiberar] = useState({ open: false, contratoId: null });

const editarContratoMut = useMutation({
  mutationFn: ({ id, data }) => actualizarContrato(id, data),
  onSuccess: () => {
    qc.invalidateQueries(["contratos"]);
    qc.invalidateQueries(["inmuebles"]);
    toast.success("Contrato actualizado");
    setModalEditarContrato({ open: false });
  },
  onError: (e) => toast.error(e.response?.data?.message || "Error"),
});

  if (isLoading) return <Spinner size="lg" />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inmuebles</h1>
          <p className="text-gray-500 text-sm mt-1">{inmuebles.length} inmuebles registrados</p>
        </div>
        <button onClick={() => { formInmueble.reset({}); setModalInmueble({ open: true, inmueble: null }); }}
          className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Nuevo inmueble
        </button>
      </div>

      {!inmuebles.length ? (
        <div className="card">
          <EmptyState icon={Building2} title="Sin inmuebles"
            description="Agrega tu primer inmueble al sistema"
            action={<button onClick={() => setModalInmueble({ open: true })} className="btn-primary">Agregar inmueble</button>} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {inmuebles.map(inmueble => {
            const contrato = contratos.find(c => c.inmuebleId === inmueble.id && c.activo);
            return (
              <div key={inmueble.id} className="card flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Building2 size={16} className="text-primary-500" />
                      <h3 className="font-semibold text-gray-900">{inmueble.nombre}</h3>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium 
                      ${inmueble.tipo === "DEPARTAMENTO" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>
                      {inmueble.tipo === "DEPARTAMENTO" ? "Departamento" : "Local comercial"}
                    </span>
                  </div>
                  <button onClick={() => { formInmueble.reset(inmueble); setModalInmueble({ open: true, inmueble }); }}
                    className="text-gray-400 hover:text-primary-600 transition-colors">
                    <Pencil size={15} />
                  </button>
                </div>

                {inmueble.descripcion && (
                  <p className="text-sm text-gray-500">{inmueble.descripcion}</p>
                )}

                {/* Estado del contrato */}
                {contrato ? (
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 text-sm space-y-1">
                    <div className="flex items-center gap-1.5 text-green-700 dark:text-green-400 font-medium mb-2">
                      <Link2 size={14} />
                      <span>Ocupado</span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Inquilino</span>
                      <span className="font-medium text-gray-800 dark:text-gray-200">
                        {contrato.inquilinoNombre}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Renta</span>
                      <span className="font-medium text-gray-800 dark:text-gray-200">
                        {formatMoney(contrato.montoRenta)}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Día de pago</span>
                      <span className="font-medium text-gray-800 dark:text-gray-200">
                        Día {contrato.diaPago}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Desde</span>
                      <span className="font-medium text-gray-800 dark:text-gray-200">
                        {formatDate(contrato.fechaInicio)}
                      </span>
                    </div>

                    {/* Acciones del contrato */}
                    <div className="pt-2 mt-1 border-t border-green-200 dark:border-green-800 space-y-1.5">
                      {/* Subir PDF */}
                      <button
                        onClick={() => setModalPdf({ open: true, contratoId: contrato.id })}
                        className="flex items-center gap-1.5 text-xs text-green-700 dark:text-green-400
                          hover:text-green-900 dark:hover:text-green-200 transition-colors w-full">
                        <FileUp size={12} />
                        {contrato.contratoPdfUrl ? "Reemplazar contrato PDF" : "Subir contrato PDF"}
                      </button>

                      {/* Ver y descargar PDF — solo si existe */}
                      {contrato.contratoPdfUrl && !contrato.contratoPdfUrl.startsWith("pendiente") && (
                        <div className="flex gap-3">
                          <button
                            onClick={() => verPdf(contrato.id, contrato.inmuebleNombre)}
                            className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400
                              hover:text-blue-800 dark:hover:text-blue-200 transition-colors">
                            <Eye size={12} /> Ver contrato
                          </button>
                          <button
                            onClick={() => descargarPdf(contrato.id, contrato.inmuebleNombre)}
                            className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400
                              hover:text-primary-800 dark:hover:text-primary-200 transition-colors">
                            <Download size={12} /> Descargar
                          </button>
                        </div>
                      )}

                      {/* Editar día de pago y monto */}
                      <button
                        onClick={() => {
                          formContrato.reset({
                            montoRenta: contrato.montoRenta,
                            diaPago: contrato.diaPago,
                            fechaFin: contrato.fechaFin,
                          });
                          setModalEditarContrato({ open: true, contrato });
                        }}
                        className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400
                          hover:text-gray-700 dark:hover:text-gray-200 transition-colors w-full">
                        <Pencil size={12} /> Editar contrato
                      </button>

                      {/* Liberar */}
                      <button
                        onClick={() => setConfirmLiberar({ open: true, contratoId: contrato.id })}
                        className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700
                          transition-colors w-full">
                        <Trash2 size={12} /> Liberar inmueble
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                    <p className="text-sm text-gray-400 dark:text-gray-500 mb-2">Sin inquilino asignado</p>
                    <button
                      onClick={() => { formContrato.reset(); setModalContrato({ open: true, inmueble }); }}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
                      <Plus size={14} /> Asignar inquilino
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal inmueble */}
      <Modal open={modalInmueble.open} onClose={() => setModalInmueble({ open: false })}
        title={modalInmueble.inmueble ? "Editar inmueble" : "Nuevo inmueble"}>
        <form onSubmit={formInmueble.handleSubmit(submitInmueble)} className="space-y-4">
          <div>
            <label className="label">Nombre</label>
            <input className="input" placeholder="Ej. Departamento 1"
              {...formInmueble.register("nombre", { required: true })} />
          </div>
          <div>
            <label className="label">Descripción</label>
            <textarea className="input" rows={2}
              {...formInmueble.register("descripcion")} />
          </div>
          <div>
            <label className="label">Tipo</label>
            <select className="input" {...formInmueble.register("tipo", { required: true })}>
              <option value="">Seleccionar...</option>
              <option value="DEPARTAMENTO">Departamento</option>
              <option value="LOCAL">Local comercial</option>
            </select>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={crearMut.isPending || actualizarMut.isPending}
              className="btn-primary">
              {crearMut.isPending || actualizarMut.isPending ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal contrato */}
      <Modal open={modalContrato.open} onClose={() => setModalContrato({ open: false })}
        title={`Asignar inquilino — ${modalContrato.inmueble?.nombre}`}>
        <form onSubmit={formContrato.handleSubmit(submitContrato)} className="space-y-4">
          <div>
            <label className="label">Inquilino</label>
            <select className="input" {...formContrato.register("inquilinoId", { required: true })}>
              <option value="">Seleccionar inquilino...</option>
              {inquilinos.filter(i => i.activo).map(i => (
                <option key={i.id} value={i.id}>{i.nombre} {i.apellido}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Monto de renta</label>
              <input type="number" step="0.01" className="input"
                placeholder="5000.00"
                {...formContrato.register("montoRenta", { required: true })} />
            </div>
            <div>
              <label className="label">Día de pago</label>
              <input type="number" min="1" max="28" className="input"
                placeholder="1"
                {...formContrato.register("diaPago", { required: true })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Fecha inicio</label>
              <input type="date" className="input"
                {...formContrato.register("fechaInicio", { required: true })} />
            </div>
            <div>
              <label className="label">Fecha fin <span className="text-gray-400">(opcional)</span></label>
              <input type="date" className="input"
                {...formContrato.register("fechaFin")} />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={contratoMut.isPending} className="btn-primary">
              {contratoMut.isPending ? "Asignando..." : "Asignar"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal PDF */}
      <Modal open={modalPdf.open} onClose={() => { setModalPdf({ open: false }); setArchivo(null); }}
        title="Subir contrato PDF">
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <FileUp className="mx-auto text-gray-400 mb-2" size={32} />
            <p className="text-sm text-gray-500 mb-3">Selecciona el contrato escaneado</p>
            <input type="file" accept=".pdf" onChange={(e) => setArchivo(e.target.files[0])}
              className="text-sm text-gray-600" />
            {archivo && <p className="text-sm text-green-600 mt-2 font-medium">{archivo.name}</p>}
          </div>
          <div className="flex justify-end">
            <button onClick={() => pdfMut.mutate({ id: modalPdf.contratoId, archivo })}
              disabled={!archivo || pdfMut.isPending} className="btn-primary">
              {pdfMut.isPending ? "Subiendo..." : "Subir PDF"}
            </button>
          </div>
        </div>
      </Modal>
      {/* Modal editar contrato */}
      <Modal
        open={modalEditarContrato.open}
        onClose={() => setModalEditarContrato({ open: false })}
        title="Editar contrato">
        <form
          onSubmit={formContrato.handleSubmit((data) =>
            editarContratoMut.mutate({
              id: modalEditarContrato.contrato?.id,
              data: {
                inmuebleId: modalEditarContrato.contrato?.inmuebleId,
                inquilinoId: modalEditarContrato.contrato?.inquilinoId,
                fechaInicio: modalEditarContrato.contrato?.fechaInicio,
                montoRenta: parseFloat(data.montoRenta),
                diaPago: parseInt(data.diaPago),
                fechaFin: data.fechaFin || null,
              },
            })
          )}
          className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Monto de renta ($)</label>
              <input type="number" step="0.01" className="input"
                {...formContrato.register("montoRenta", { required: true })} />
            </div>
            <div>
              <label className="label">Día de pago</label>
              <input type="number" min="1" max="28" className="input"
                {...formContrato.register("diaPago", { required: true })} />
            </div>
          </div>
          <div>
            <label className="label">Fecha fin <span className="text-gray-400 font-normal">(opcional)</span></label>
            <input type="date" className="input"
              {...formContrato.register("fechaFin")} />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={editarContratoMut.isPending} className="btn-primary">
              {editarContratoMut.isPending ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Visor PDF */}
      {pdfViewer.open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/90">
          <div className="flex items-center justify-between px-4 py-3 bg-gray-900">
            <p className="text-white text-sm font-medium">
              Contrato — {pdfViewer.nombre}
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = pdfViewer.url;
                  a.download = `contrato-${pdfViewer.nombre}.pdf`;
                  a.click();
                }}
                className="text-gray-300 hover:text-white text-sm flex items-center gap-1.5">
                <Download size={15} /> Descargar
              </button>
              <button
                onClick={() => {
                  URL.revokeObjectURL(pdfViewer.url);
                  setPdfViewer({ open: false, url: null, nombre: null });
                }}
                className="text-gray-300 hover:text-white">
                <X size={20} />
              </button>
            </div>
          </div>
          <iframe
            src={pdfViewer.url}
            className="flex-1 w-full"
            title="Contrato PDF"
          />
        </div>
      )}

      {/* Confirmar liberar inmueble */}
      <ConfirmDialog
        open={confirmLiberar.open}
        onClose={() => setConfirmLiberar({ open: false })}
        onConfirm={() => desactivarContratoMut.mutate(confirmLiberar.contratoId)}
        title="¿Liberar inmueble?"
        message="Se desactivará el contrato actual. El inmueble quedará disponible para asignar a otro inquilino."
        confirmLabel="Liberar"
        danger
      />
    </div>
  );
}