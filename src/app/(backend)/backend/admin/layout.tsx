import { auth } from "@/auth";
import { AdminGuide } from "@/components/admin/admin-guide";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminToaster } from "@/components/admin/toast";
import { ROLE_SUPER_ADMIN } from "@/lib/admin/roles";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const role = session?.user?.role || ROLE_SUPER_ADMIN;

  return (
    <AdminGuide role={role}>
      <div className="min-h-full pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <AdminNav email={session?.user?.email ?? null} role={role} />
        <AdminToaster />
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</div>
      </div>
    </AdminGuide>
  );
}
