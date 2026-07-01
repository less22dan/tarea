import client from "./client";
export const getEstadoCuentaAdmin = (contratoId) =>
  client.get(`/admin/estado-cuenta/${contratoId}`);
export const getEstadoCuentaInquilino = () =>
  client.get("/inquilino/estado-cuenta");
export const getConfiguracion = () => client.get("/admin/configuracion");
export const actualizarConfiguracion = (tarifa, dias) =>
  client.put(`/admin/configuracion?tarifaRecargoDiario=${tarifa}&diasToleranciaRenta=${dias}`);
