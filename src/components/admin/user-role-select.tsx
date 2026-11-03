"use client";

import { updateUserRoleAction } from "@/lib/admin/quote-actions";
import { ROLE_SUPER_ADMIN, ROLE_VENDEDOR } from "@/lib/admin/roles";
import { ActionForm } from "@/components/admin/action-form";

export function UserRoleSelect({ id, role }: { id: string; role: string }) {
  const value = role === ROLE_VENDEDOR ? ROLE_VENDEDOR : ROLE_SUPER_ADMIN;

  return (
    <ActionForm
      action={updateUserRoleAction}
      success="Perfil actualizado. Si cambiaste el tuyo, sal y vuelve a entrar."
      resetOnSuccess={false}
    >
      <input type="hidden" name="id" value={id} />
      <select
        name="role"
        aria-label="Tipo de perfil"
        defaultValue={value}
        className="h-11 w-full min-w-40 rounded-xl border border-black/15 bg-white px-3 text-sm font-semibold outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30"
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        <option value={ROLE_SUPER_ADMIN}>Super admin</option>
        <option value={ROLE_VENDEDOR}>Vendedor</option>
      </select>
    </ActionForm>
  );
}
