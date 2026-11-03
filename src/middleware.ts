import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { isVendedor } from "@/lib/admin/roles";

const { auth } = NextAuth(authConfig);

const VENDEDOR_PATH = /^\/backend\/admin\/cotizaciones(\/[^/]+)?$/;

export default auth((req) => {
  if (!req.nextUrl.pathname.startsWith("/backend/admin")) {
    return NextResponse.next();
  }

  if (!req.auth?.user) {
    const login = new URL("/backend/login", req.nextUrl.origin);
    const guia = req.nextUrl.searchParams.get("guia") === "1" ? "?guia=1" : "";
    login.searchParams.set("redirect", `${req.nextUrl.pathname}${guia}`);
    return NextResponse.redirect(login);
  }

  if (isVendedor(req.auth.user.role) && !VENDEDOR_PATH.test(req.nextUrl.pathname)) {
    const dest = new URL("/backend/admin/cotizaciones", req.nextUrl.origin);
    if (req.nextUrl.searchParams.get("guia") === "1") {
      dest.searchParams.set("guia", "1");
    }
    return NextResponse.redirect(dest);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/backend/admin", "/backend/admin/:path*"],
};
