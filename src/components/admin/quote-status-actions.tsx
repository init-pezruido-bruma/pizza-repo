import { ActionForm } from "@/components/admin/action-form";
import { updateQuoteStatusAction } from "@/lib/admin/quote-actions";
import {
  QUOTE_STATUS_CONTACTADA,
  QUOTE_STATUS_COTIZADA,
  QUOTE_STATUS_DESCARTADA,
  QUOTE_STATUS_READ,
  quoteStatusClass,
  quoteStatusLabel,
} from "@/lib/admin/quote-status";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: QUOTE_STATUS_CONTACTADA, label: "Contactada", success: "Quedó como contactada." },
  { value: QUOTE_STATUS_COTIZADA, label: "Cotización enviada", success: "Quedó como cotizada." },
  { value: QUOTE_STATUS_DESCARTADA, label: "Descartar", success: "Quedó descartada." },
] as const;

export function QuoteStatusActions({ id, status }: { id: string; status: string }) {
  const marked = status === QUOTE_STATUS_CONTACTADA || status === QUOTE_STATUS_COTIZADA || status === QUOTE_STATUS_DESCARTADA;

  return (
    <div className="mt-6 border-t border-black/10 pt-5">
      <p className="text-xs font-extrabold uppercase tracking-wide text-brand-ink/50">Seguimiento</p>
      <p className="mt-1 text-sm text-brand-ink/70">
        Márcala para separarla en el listado. Cotización enviada es la que ya se mandó. Descartar la saca del pendiente sin borrarla.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {OPTIONS.map((option) => {
          const active = status === option.value;
          return (
            <ActionForm key={option.value} action={updateQuoteStatusAction} success={option.success} resetOnSuccess={false}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="status" value={option.value} />
              <button
                type="submit"
                aria-pressed={active}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full border-2 px-4 text-xs font-extrabold uppercase tracking-wide",
                  active
                    ? option.value === QUOTE_STATUS_DESCARTADA
                      ? "border-brand-red bg-brand-red text-white"
                      : "border-black bg-brand-yellow text-brand-ink"
                    : "border-black/15 bg-white text-brand-ink hover:bg-black/5",
                )}
              >
                {option.label}
              </button>
            </ActionForm>
          );
        })}
        {marked ? (
          <ActionForm action={updateQuoteStatusAction} success="Volvió a revisada." resetOnSuccess={false}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value={QUOTE_STATUS_READ} />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-full border border-black/15 px-4 text-xs font-extrabold uppercase tracking-wide text-brand-ink/70 hover:bg-black/5"
            >
              Quitar marca
            </button>
          </ActionForm>
        ) : null}
      </div>
      <p className={cn("mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide", quoteStatusClass(status))}>
        Ahora: {quoteStatusLabel(status)}
      </p>
    </div>
  );
}
