export const QUOTE_STATUS_NEW = "NEW";
export const QUOTE_STATUS_READ = "READ";
export const QUOTE_STATUS_CONTACTADA = "CONTACTADA";
export const QUOTE_STATUS_COTIZADA = "COTIZADA";
export const QUOTE_STATUS_DESCARTADA = "DESCARTADA";

const LABELS: Record<string, string> = {
  NEW: "Nueva",
  READ: "Revisada",
  CONTACTADA: "Contactada",
  COTIZADA: "Cotizada",
  DESCARTADA: "Descartada",
};

export const QUOTE_FILTERS = [
  { id: "todas", label: "Todas" },
  { id: "sin-cotizar", label: "Sin cotizar" },
  { id: "NEW", label: "Nuevas" },
  { id: "READ", label: "Revisadas" },
  { id: "CONTACTADA", label: "Contactadas" },
  { id: "COTIZADA", label: "Cotizadas" },
  { id: "DESCARTADA", label: "Descartadas" },
] as const;

export type QuoteFilterId = (typeof QUOTE_FILTERS)[number]["id"];

const MARKABLE = new Set([
  QUOTE_STATUS_READ,
  QUOTE_STATUS_CONTACTADA,
  QUOTE_STATUS_COTIZADA,
  QUOTE_STATUS_DESCARTADA,
]);

export function quoteStatusLabel(status: string) {
  return LABELS[status] ?? status;
}

export function isQuoteFilter(value: string): value is QuoteFilterId {
  return QUOTE_FILTERS.some((filter) => filter.id === value);
}

export function isMarkableQuoteStatus(status: string) {
  return MARKABLE.has(status);
}

export function quoteStatusClass(status: string) {
  if (status === QUOTE_STATUS_NEW) return "bg-brand-yellow/40 text-brand-ink";
  if (status === QUOTE_STATUS_CONTACTADA) return "bg-brand-blue/15 text-brand-blue";
  if (status === QUOTE_STATUS_COTIZADA) return "bg-emerald-100 text-emerald-800";
  if (status === QUOTE_STATUS_DESCARTADA) return "bg-brand-red/10 text-brand-red";
  return "bg-black/5 text-brand-ink/70";
}
