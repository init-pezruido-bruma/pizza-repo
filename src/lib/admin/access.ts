import { auth } from "@/auth";
import { isVendedor } from "@/lib/admin/roles";

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Sesión expirada. Vuelve a entrar.");
  }
  return session;
}

export async function requireSuperAdmin() {
  const session = await requireUser();
  if (isVendedor(session.user.role)) {
    throw new Error("No tienes acceso a esta sección.");
  }
  return session;
}
