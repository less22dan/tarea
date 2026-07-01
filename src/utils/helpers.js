import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

const parseDate = (date) => {
  if (!date) return null;
  if (date instanceof Date) return date;
  // Si viene como "2025-03" o "2025-03-01"
  if (typeof date === "string") {
    const clean = date.length === 7 ? date + "-01" : date;
    return parseISO(clean);
  }
  return new Date(date);
};

export const formatMoney = (amount) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(amount ?? 0);

export const formatDate = (date) => {
  const d = parseDate(date);
  return d ? format(d, "dd/MM/yyyy", { locale: es }) : "—";
};

export const formatMonth = (date) => {
  const d = parseDate(date);
  return d ? format(d, "MMMM yyyy", { locale: es }) : "—";
};

export const formatDateTime = (date) => {
  const d = parseDate(date);
  return d ? format(d, "dd/MM/yyyy HH:mm", { locale: es }) : "—";
};

export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};