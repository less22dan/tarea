import { useState } from "react";
import { useForm } from "react-hook-form";
import { Plus, Pencil, UserX, Trash2, Users, Eye, EyeOff } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getUsuarios, crearUsuario, actualizarUsuario, desactivarUsuario } from "../../api/usuarios";
import Modal from "../../components/common/Modal";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { formatDate } from "../../utils/helpers";

function UsuarioForm({ onSubmit, loading, defaultValues }) {
  const [showPass, setShowPass] = useState(false);
  const isEdit = !!defaultValues?.id;

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues,
    mode: "onBlur",
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Nombre</label>
          <input className={`input ${errors.nombre ? "border-red-400" : ""}`}
            {...register("nombre", { required: "Requerido" })} />
          {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre.message}</p>}
        </div>
        <div>
          <label className="label">Apellido</label>
          <input className={`input ${errors.apellido ? "border-red-400" : ""}`}
            {...register("apellido", { required: "Requerido" })} />
          {errors.apellido && <p className="text-red-500 text-xs mt-1">{errors.apellido.message}</p>}
        </div>
      </div>

      <div>
        <label className="label">Email</label>
        <input type="email" className={`input ${errors.email ? "border-red-400" : ""}`}
          {...register("email", {
            required: "Requerido",
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Email inválido" }
          })} />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
      </div>

      <div>
        <label className="label">
          Contraseña {isEdit && <span className="text-gray-400 font-normal">(vacío = no cambiar)</span>}
        </label>
        <div className="relative">
          <input type={showPass ? "text" : "password"}
            className={`input pr-10 ${errors.password ? "border-red-400" : ""}`}
            {...register("password", {
              ...(!isEdit ? { required: "Requerido", minLength: { value: 6, message: "Mínimo 6 caracteres" } } : {
                minLength: { value: 6, message: "Mínimo 6 caracteres" }
              })
            })} />
          <button type="button" onClick={() => setShowPass(s => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
      </div>

      <div>
        <label className="label">Teléfono</label>
        <input className={`input ${errors.telefono ? "border-red-400" : ""}`}
          placeholder="4611234567"
          {...register("telefono", {
            pattern: { value: /^[0-9]{10}$/, message: "10 dígitos sin espacios" }
          })} />
        {errors.telefono && <p className="text-red-500 text-xs mt-1">{errors.telefono.message}</p>}
      </div>

      <div>
        <label className="label">Rol</label>
        <select className={`input ${errors.rol ? "border-red-400" : ""}`}
          {...register("rol", { required: "Selecciona un rol" })}>
          <option value="">Seleccionar...</option>
          <option value="ADMIN">Administrador</option>
          <option value="INQUILINO">Inquilino</option>
        </select>
        {errors.rol && <p className="text-red-500 text-xs mt-1">{errors.rol.message}</p>}
      </div>

      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </form>
  );
}

export default function UsuariosPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState({ open: false, usuario: null });
  const [confirm, setConfirm] = useState({ open: false, id: null, tipo: null });

  const { data = [], isLoading } = useQuery({
    queryKey: ["usuarios"],
    queryFn: () => getUsuarios().then(r => r.data.data),
  });

  const crearMut = useMutation({
    mutationFn: crearUsuario,
    onSuccess: () => { qc.invalidateQueries(["usuarios"]); toast.success("Usuario creado"); setModal({ open: false }); },
    onError: (e) => toast.error(e.response?.data?.message || "Error al crear"),
  });

  const actualizarMut = useMutation({
    mutationFn: ({ id, data }) => actualizarUsuario(id, data),
    onSuccess: () => { qc.invalidateQueries(["usuarios"]); toast.success("Usuario actualizado"); setModal({ open: false }); },
    onError: (e) => toast.error(e.response?.data?.message || "Error"),
  });

  const desactivarMut = useMutation({
    mutationFn: desactivarUsuario,
    onSuccess: () => { qc.invalidateQueries(["usuarios"]); toast.success("Usuario desactivado"); },
    onError: () => toast.error("Error al desactivar"),
  });

  const handleSubmit = (formData) => {
    if (modal.usuario) actualizarMut.mutate({ id: modal.usuario.id, data: formData });
    else crearMut.mutate(formData);
  };

  if (isLoading) return <Spinner size="lg" />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Usuarios</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{data.length} usuarios registrados</p>
        </div>
        <button onClick={() => setModal({ open: true, usuario: null })}
          className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Nuevo usuario
        </button>
      </div>

      {!data.length ? (
        <div className="card">
          <EmptyState icon={Users} title="Sin usuarios"
            description="Crea el primer usuario del sistema"
            action={<button onClick={() => setModal({ open: true })} className="btn-primary">Crear usuario</button>} />
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="table-header">
              <tr>
                {["Nombre", "Email", "Teléfono", "Rol", "Estado", "Creado", ""].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map(u => (
                <tr key={u.id} className="table-row">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                    {u.nombre} {u.apellido}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{u.email}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{u.telefono || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={u.rol === "ADMIN" ? "badge-blue" : "badge-green"}>
                      {u.rol === "ADMIN" ? "Admin" : "Inquilino"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={u.activo ? "badge-green" : "badge-red"}>
                      {u.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setModal({ open: true, usuario: u })}
                        className="text-gray-400 hover:text-primary-600 transition-colors" title="Editar">
                        <Pencil size={15} />
                      </button>
                      {u.activo ? (
                        <button onClick={() => setConfirm({ open: true, id: u.id, tipo: "desactivar", nombre: u.nombre })}
                          className="text-gray-400 hover:text-yellow-600 transition-colors" title="Desactivar">
                          <UserX size={15} />
                        </button>
                      ) : (
                        <button onClick={() => setConfirm({ open: true, id: u.id, tipo: "eliminar", nombre: u.nombre })}
                          className="text-gray-400 hover:text-red-600 transition-colors" title="Eliminar">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal.open} onClose={() => setModal({ open: false })}
        title={modal.usuario ? "Editar usuario" : "Nuevo usuario"}>
        <UsuarioForm
          onSubmit={handleSubmit}
          loading={crearMut.isPending || actualizarMut.isPending}
          defaultValues={modal.usuario || {}}
        />
      </Modal>

      <ConfirmDialog
        open={confirm.open}
        onClose={() => setConfirm({ open: false })}
        onConfirm={() => desactivarMut.mutate(confirm.id)}
        title={confirm.tipo === "eliminar" ? "¿Eliminar usuario?" : "¿Desactivar usuario?"}
        message={`${confirm.tipo === "eliminar" ? "Se eliminará permanentemente" : "Se desactivará"} el usuario "${confirm.nombre}".`}
        confirmLabel={confirm.tipo === "eliminar" ? "Eliminar" : "Desactivar"}
        danger
      />
    </div>
  );
}