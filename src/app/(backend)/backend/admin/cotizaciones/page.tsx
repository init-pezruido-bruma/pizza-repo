import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  QUOTE_FILTERS,
  isQuoteFilter,
  quoteStatusClass,
  quoteStatusLabel,
  type QuoteFilterId,
} from "@/lib/admin/quote-status";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 200;

type Props = {
  searchParams: Promise<{ q?: string | string[]; estado?: string | string[] }>;
};

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function statusWhere(filter: QuoteFilterId): Prisma.QuoteWhereInput["status"] {
  if (filter === "sin-cotizar") return { in: ["NEW", "READ", "CONTACTADA"] };
  if (filter === "todas") return undefined;
  return filter;
}

function listHref(filter: QuoteFilterId, q: string) {
  const params = new URLSearchParams();
  if (filter !== "todas") params.set("estado", filter);
  if (q) params.set("q", q);
  const query = params.toString();
  return query ? `/backend/admin/cotizaciones?${query}` : "/backend/admin/cotizaciones";
}

export default async function CotizacionesPage({ searchParams }: Props) {
  const query = await searchParams;
  const q = first(query.q).slice(0, 80);
  const requested = first(query.estado);
  const filter: QuoteFilterId = isQuoteFilter(requested) ? requested : "todas";

  const searchWhere: Prisma.QuoteWhereInput = q
    ? {
        OR: [
          { nombre: { contains: q, mode: "insensitive" } },
          { telefono: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { tipo: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};
  const status = statusWhere(filter);
  const where: Prisma.QuoteWhereInput = {
    ...searchWhere,
    ...(status ? { status } : {}),
  };

  const [quotes, total, grouped] = await Promise.all([
    prisma.quote.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
    }),
    prisma.quote.count({ where }),
    prisma.quote.groupBy({ by: ["status"], where: searchWhere, _count: { _all: true } }),
  ]);

  const counts = new Map(grouped.map((row) => [row.status, row._count._all]));
  const countFor = (id: QuoteFilterId) => {
    if (id === "todas") return [...counts.values()].reduce((sum, n) => sum + n, 0);
    if (id === "sin-cotizar") {
      return (counts.get("NEW") ?? 0) + (counts.get("READ") ?? 0) + (counts.get("CONTACTADA") ?? 0);
    }
    return counts.get(id) ?? 0;
  };

  return (
    <div className="space-y-6">
      <div data-tour="quote-intro">
        <h1 className="font-display text-[clamp(1.85rem,6vw,2.75rem)] font-black">Cotizaciones</h1>
        <p className="mt-1 text-sm text-brand-ink/70">
          Solicitudes del formulario de eventos. Filtra para no mezclar las que ya se cotizaron con las pendientes.
        </p>
      </div>

      <form action="/backend/admin/cotizaciones" className="flex flex-col gap-2 sm:flex-row">
        {filter !== "todas" ? <input type="hidden" name="estado" value={filter} /> : null}
        <label className="sr-only" htmlFor="quote-search">
          Buscar cotizaciones
        </label>
        <input
          id="quote-search"
          name="q"
          defaultValue={q}
          placeholder="Buscar nombre, teléfono, correo o tipo"
          className="min-h-11 w-full rounded-full border border-black/15 bg-white px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
        />
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-black bg-brand-yellow px-5 text-xs font-extrabold uppercase tracking-wide"
        >
          Buscar
        </button>
        {q ? (
          <Link
            href={listHref(filter, "")}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-black/15 px-5 text-xs font-extrabold uppercase tracking-wide"
          >
            Limpiar
          </Link>
        ) : null}
      </form>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {QUOTE_FILTERS.map((item) => {
          const active = item.id === filter;
          return (
            <Link
              key={item.id}
              href={listHref(item.id, q)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3 text-xs font-extrabold uppercase tracking-wide",
                active ? "border-black bg-brand-yellow text-brand-ink" : "border-black/10 bg-white text-brand-ink/70",
              )}
            >
              {item.label}
              <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[0.65rem]">{countFor(item.id)}</span>
            </Link>
          );
        })}
      </div>

      {quotes.length === 0 ? (
        <p className="rounded-2xl border border-black/10 bg-white px-4 py-8 text-center text-sm text-brand-ink/55">
          {q || filter !== "todas" ? "Nada coincide con este filtro." : "Aún no hay cotizaciones."}
        </p>
      ) : (
        <div data-tour="quote-table">
          {total > quotes.length ? (
            <p className="mb-3 text-sm text-brand-ink/60">
              Mostrando {quotes.length} de {total}. Afina la búsqueda para ver el resto.
            </p>
          ) : null}
          <ul className="grid gap-3 md:hidden">
            {quotes.map((quote) => (
              <li key={quote.id}>
                <Link
                  href={`/backend/admin/cotizaciones/${quote.id}`}
                  data-tour-quote=""
                  className="block min-h-14 rounded-2xl border border-black/10 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-brand-ink">{quote.nombre}</p>
                    <span className={cn("rounded-full px-2 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide", quoteStatusClass(quote.status))}>
                      {quoteStatusLabel(quote.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-brand-ink/70">{quote.telefono}</p>
                  <p className="mt-1 text-xs text-brand-ink/50">
                    {quote.createdAt.toLocaleString("es-MX")}
                    {quote.tipo ? ` · ${quote.tipo}` : ""}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto rounded-2xl border border-black/10 bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f8f9fc] text-xs font-extrabold uppercase tracking-wide text-brand-ink/55">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Teléfono</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Mail</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {quotes.map((quote) => (
                  <tr key={quote.id} className="border-t border-black/5">
                    <td className="whitespace-nowrap px-4 py-3">{quote.createdAt.toLocaleString("es-MX")}</td>
                    <td className="px-4 py-3 font-semibold">{quote.nombre}</td>
                    <td className="px-4 py-3">{quote.telefono}</td>
                    <td className="px-4 py-3">{quote.tipo || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", quoteStatusClass(quote.status))}>
                        {quoteStatusLabel(quote.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {quote.emailSentAt ? "Enviado" : quote.emailError ? "Pendiente/error" : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/backend/admin/cotizaciones/${quote.id}`}
                        data-tour-quote=""
                        className="inline-flex min-h-11 items-center font-extrabold uppercase tracking-wide text-brand-blue hover:underline"
                      >
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
