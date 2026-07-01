import client from "./client";
export const getUsuarios = () => client.get("/admin/usuarios");
export const getInquilinos = () => client.get("/admin/usuarios/inquilinos");
export const getUsuario = (id) => client.get(`/admin/usuarios/${id}`);
export const crearUsuario = (data) => client.post("/admin/usuarios", data);
export const actualizarUsuario = (id, data) => client.put(`/admin/usuarios/${id}`, data);
export const desactivarUsuario = (id) => client.delete(`/admin/usuarios/${id}`);