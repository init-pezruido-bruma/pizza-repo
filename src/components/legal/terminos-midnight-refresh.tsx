"use client";

import { useEffect } from "react";
import { msUntilJanuaryTerms } from "@/lib/terminos-vigencia";

const MAX_TIMEOUT = 2_147_483_647;

export function TerminosMidnightRefresh() {
  useEffect(() => {
    const remaining = msUntilJanuaryTerms();
    if (remaining <= 0 || remaining >= MAX_TIMEOUT) return;

    const timeout = window.setTimeout(() => {
      window.location.reload();
    }, remaining);

    return () => window.clearTimeout(timeout);
  }, []);

  return null;
}
