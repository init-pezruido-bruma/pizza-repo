import type { Metadata } from "next";
import { TerminosDiciembre2026 } from "@/components/legal/terminos-diciembre-2026";
import { TerminosEnero2027 } from "@/components/legal/terminos-enero-2027";
import { TerminosMidnightRefresh } from "@/components/legal/terminos-midnight-refresh";
import { januaryTermsAreActive } from "@/lib/terminos-vigencia";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const january = januaryTermsAreActive();
  return {
    title: "Términos y condiciones",
    description: january
      ? "Términos y Condiciones de Incredible Pizza: uso del sitio, compras en línea, sucursal, promociones de enero 2027 e instalaciones."
      : "Términos y Condiciones de Incredible Pizza: uso del sitio, compras en línea, sucursal, promociones de diciembre 2026 e instalaciones.",
    alternates: { canonical: "/terminos" },
    robots: { index: false, follow: true },
  };
}

export default function TerminosPage() {
  const january = januaryTermsAreActive();

  return (
    <>
      <TerminosMidnightRefresh />
      {january ? <TerminosEnero2027 /> : <TerminosDiciembre2026 />}
    </>
  );
}
