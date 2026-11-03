export const ROLE_SUPER_ADMIN = "SUPER_ADMIN";
export const ROLE_VENDEDOR = "VENDEDOR";

export function isVendedor(role: string | null | undefined) {
  return role === ROLE_VENDEDOR;
}

export function roleLabel(role: string | null | undefined) {
  return isVendedor(role) ? "Vendedor" : "Super admin";
}

export function parseAssignableRole(value: string) {
  if (value === ROLE_SUPER_ADMIN || value === ROLE_VENDEDOR) return value;
  return null;
}
