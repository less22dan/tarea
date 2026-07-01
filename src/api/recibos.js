import client from "./client";

// Generales
export const crearGeneralAgua = (data) => client.post("/admin/recibos/agua/general", data);
export const crearGeneralLuz = (data) => client.post("/admin/recibos/luz/general", data);
export const getGeneralesAgua = () => client.get("/admin/recibos/agua/general");
export const getGeneralesLuz = () => client.get("/admin/recibos/luz/general");

// Generar individuales
export const generarRecibosAgua = (generalId, lecturas) =>
  client.post(`/admin/recibos/agua/generar/${generalId}`, lecturas);
export const generarRecibosLuz = (generalId, lecturas) =>
  client.post(`/admin/recibos/luz/generar/${generalId}`, lecturas);

// Eliminar y editar generales
export const eliminarGeneralAgua = (id) => client.delete(`/admin/recibos/agua/general/${id}`);
export const editarGeneralAgua = (id, data) => client.put(`/admin/recibos/agua/general/${id}`, data);
export const eliminarGeneralLuz = (id) => client.delete(`/admin/recibos/luz/general/${id}`);
export const editarGeneralLuz = (id, data) => client.put(`/admin/recibos/luz/general/${id}`, data);

// Eliminar y editar recibos individuales
export const eliminarReciboAgua = (id) => client.delete(`/admin/recibos/agua/${id}`);
export const editarReciboAgua = (id, data) => client.put(`/admin/recibos/agua/${id}`, data);
export const eliminarReciboLuz = (id) => client.delete(`/admin/recibos/luz/${id}`);
export const editarReciboLuz = (id, data) => client.put(`/admin/recibos/luz/${id}`, data);

// PDF contrato
export const verContratoPdf = (contratoId) =>
  client.get(`/admin/contratos/${contratoId}/pdf`, { responseType: "blob" });

// Consultas
export const getRecibosAguaContrato = (contratoId) =>
  client.get(`/admin/recibos/agua/contrato/${contratoId}`);
export const getRecibosLuzContrato = (contratoId) =>
  client.get(`/admin/recibos/luz/contrato/${contratoId}`);

// Pagos
export const pagarAgua = (id) => client.patch(`/admin/recibos/agua/${id}/pagar`);
export const pagarLuz = (id) => client.patch(`/admin/recibos/luz/${id}/pagar`);

// PDFs
export const descargarPdfAgua = (id) =>
  client.get(`/admin/recibos/agua/${id}/pdf`, { responseType: "blob" });
export const descargarPdfLuz = (id) =>
  client.get(`/admin/recibos/luz/${id}/pdf`, { responseType: "blob" });

// Rentas
export const getRentasContrato = (contratoId) =>
  client.get(`/admin/rentas/contrato/${contratoId}`);
export const pagarRenta = (id) => client.patch(`/admin/rentas/${id}/pagar`);