import client from "./client";
export const getInmuebles = () => client.get("/admin/inmuebles");
export const getInmueble = (id) => client.get(`/admin/inmuebles/${id}`);
export const crearInmueble = (data) => client.post("/admin/inmuebles", data);
export const actualizarInmueble = (id, data) => client.put(`/admin/inmuebles/${id}`, data);
export const desactivarInmueble = (id) => client.delete(`/admin/inmuebles/${id}`);
export const getContratos = () => client.get("/admin/contratos");
export const crearContrato = (data) => client.post("/admin/contratos", data);
export const desactivarContrato = (id) => client.delete(`/admin/contratos/${id}`);
export const subirContratoPdf = (id, archivo) => {
  const form = new FormData();
  form.append("archivo", archivo);
  return client.post(`/admin/contratos/${id}/pdf`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const actualizarContrato = (id, data) => client.put(`/admin/contratos/${id}`, data);

export const verContratoPdf = (id) =>
  client.get(`/admin/contratos/${id}/pdf`, { responseType: "blob" });

export const descargarContratoPdf = (id) =>
  client.get(`/admin/contratos/${id}/pdf/descargar`, { responseType: "blob" });