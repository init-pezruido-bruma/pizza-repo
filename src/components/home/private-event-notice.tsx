"use client";

import { useLayoutEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import {
  isPrivateEventNoticeActive,
  msUntilPrivateEventNoticeCloses,
} from "@/lib/private-event-notice";

const MAX_TIMEOUT = 2_147_483_647;

export function PrivateEventNotice() {
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    if (!isPrivateEventNoticeActive()) return;

    setOpen(true);
    const remaining = msUntilPrivateEventNoticeCloses();
    const timeout =
      remaining > 0 && remaining < MAX_TIMEOUT
        ? window.setTimeout(() => setOpen(false), remaining)
        : 0;

    const onVisible = () => {
      if (document.visibilityState === "visible" && !isPrivateEventNoticeActive()) {
        setOpen(false);
      }
    };

    document.addEventListener("visibilitychange", onVisible);
    return () => {
      if (timeout) window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  if (!open) return null;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) setOpen(false);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="private-notice-in fixed inset-0 z-[80] bg-[#070d1c]/80" />
        <Dialog.Content
          aria-modal="true"
          tabIndex={-1}
          className="private-notice-in fixed left-1/2 top-1/2 z-[81] flex max-h-[calc(100dvh-1rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-[min(calc(100%-1.5rem),36rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[1.75rem] border-2 border-brand-yellow bg-[#1a2b56] text-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-[#070d1c]"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            if (event.currentTarget instanceof HTMLElement) {
              event.currentTarget.focus();
            }
          }}
        >
          <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-8 sm:pt-7">
            <p className="pt-2 text-xs font-extrabold uppercase tracking-[0.16em] text-brand-yellow sm:text-sm">
              Sábado 5 de diciembre
            </p>
            <Dialog.Close
              type="button"
              aria-label="Cerrar aviso"
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-white text-white transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a2b56]"
            >
              <X className="size-5" strokeWidth={2.5} aria-hidden />
            </Dialog.Close>
          </div>

          <div className="overflow-y-auto px-5 pb-2 sm:px-8">
            <Dialog.Title className="font-display text-[clamp(2.4rem,10vw,4.25rem)] font-black leading-[0.9] text-white">
              Evento privado
            </Dialog.Title>
            <Dialog.Description className="mt-4 text-base leading-relaxed text-white sm:text-lg">
              Hoy Incredible Pizza está reservado para un evento privado. No hay acceso a la tienda
              para el público en general.
            </Dialog.Description>
          </div>

          <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-8 sm:pb-8">
            <Dialog.Close
              type="button"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full border-2 border-brand-ink bg-brand-yellow px-8 text-base font-extrabold uppercase tracking-wide text-brand-ink shadow-[0_4px_0_0_rgba(0,0,0,0.15)] transition-transform hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink focus-visible:ring-offset-2 focus-visible:ring-offset-brand-yellow active:scale-[0.98]"
            >
              Entendido
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
