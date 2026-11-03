"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSuperAdmin, requireUser } from "@/lib/admin/access";
import { asActionResult, fail, type ActionResult } from "@/lib/admin/action-result";
import { parseAssignableRole, ROLE_VENDEDOR } from "@/lib/admin/roles";
import { isMarkableQuoteStatus } from "@/lib/admin/quote-status";

export async function markQuoteRead(id: string) {
  await requireUser();
  await prisma.quote.update({
    where: { id },
    data: { status: "READ" },
  });
  revalidatePath("/backend/admin/cotizaciones");
  revalidatePath(`/backend/admin/cotizaciones/${id}`);
}

export async function updateQuoteStatusAction(formData: FormData): Promise<ActionResult> {
  return asActionResult(async () => {
    await requireUser();
    const id = String(formData.get("id") || "").trim();
    const status = String(formData.get("status") || "").trim();
    if (!id || !isMarkableQuoteStatus(status)) {
      throw new Error("Ese estado no se puede asignar.");
    }
    const existing = await prisma.quote.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new Error("No encontramos esa cotización.");
    await prisma.quote.update({ where: { id }, data: { status } });
    revalidatePath("/backend/admin");
    revalidatePath("/backend/admin/cotizaciones");
    revalidatePath(`/backend/admin/cotizaciones/${id}`);
  });
}

export async function updateMailSettingsAction(formData: FormData): Promise<ActionResult> {
  return asActionResult(async () => {
    await requireSuperAdmin();
    const fromEmail = String(formData.get("fromEmail") || "").trim();
    const fromName = String(formData.get("fromName") || "").trim();
    const recipientsRaw = String(formData.get("recipients") || "").trim();
    const enabled = formData.get("enabled") === "on";

    const recipients = recipientsRaw
      .split(/[,;\n]/)
      .map((e) => e.trim())
      .filter(Boolean);

    await prisma.mailSettings.upsert({
      where: { id: "default" },
      update: {
        fromEmail,
        fromName,
        recipients: JSON.stringify(recipients),
        enabled,
      },
      create: {
        id: "default",
        fromEmail,
        fromName,
        recipients: JSON.stringify(recipients),
        enabled,
      },
    });

    revalidatePath("/backend/admin/correo");
  });
}

export async function createAdminUserAction(formData: FormData): Promise<ActionResult> {
  try {
    await requireSuperAdmin();
    const { hash } = await import("bcryptjs");
    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();
    const name = String(formData.get("name") || "").trim() || null;
    const password = String(formData.get("password") || "");
    const role = parseAssignableRole(String(formData.get("role") || ""));

    if (!email || password.length < 8) {
      return fail("Email y contraseña (mín. 8) son requeridos.");
    }
    if (!role) {
      return fail("Selecciona el tipo de perfil.");
    }

    await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: await hash(password, 12),
        role,
      },
    });

    revalidatePath("/backend/admin/usuarios");
    return { ok: true };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return fail("Ese correo ya está registrado.");
    }
    return fail(e instanceof Error ? e.message : "No se pudo crear el usuario.");
  }
}

export async function updateUserRoleAction(formData: FormData): Promise<ActionResult> {
  try {
    await requireSuperAdmin();
    const id = String(formData.get("id") || "");
    const role = parseAssignableRole(String(formData.get("role") || ""));
    if (!id || !role) return fail("Selecciona un perfil válido.");

    if (role === ROLE_VENDEDOR) {
      const otherSupers = await prisma.user.count({
        where: {
          id: { not: id },
          role: { in: ["SUPER_ADMIN", "ADMIN"] },
        },
      });
      if (otherSupers === 0) {
        return fail("Tiene que quedar al menos un super admin.");
      }
    }

    await prisma.user.update({ where: { id }, data: { role } });
    revalidatePath("/backend/admin/usuarios");
    return { ok: true };
  } catch (e) {
    return fail(e instanceof Error ? e.message : "No se pudo actualizar el perfil.");
  }
}

export async function deleteAdminUserAction(formData: FormData): Promise<ActionResult> {
  return asActionResult(async () => {
    const session = await requireSuperAdmin();
    const id = String(formData.get("id") || "");
    if (!id || id === session.user.id) {
      throw new Error("No puedes eliminar tu propio usuario.");
    }
    await prisma.user.delete({ where: { id } });
    revalidatePath("/backend/admin/usuarios");
  });
}
