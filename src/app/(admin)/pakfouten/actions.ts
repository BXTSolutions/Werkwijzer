"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { parseDateKey } from "@/lib/dates";
import { packErrorSchema } from "@/lib/validation/pack-error";

export type PackErrorActionState = { error?: string; success?: boolean } | undefined;

function revalidatePackErrors() {
  revalidatePath("/pakfouten");
  revalidatePath("/mijn-pakfouten");
}

function parseForm(formData: FormData) {
  return packErrorSchema.safeParse({
    userId: formData.get("userId"),
    date: formData.get("date"),
    description: formData.get("description"),
  });
}

/** Legt een pakfout vast voor een student. Alleen beheerders. */
export async function createPackError(
  _prevState: PackErrorActionState,
  formData: FormData
): Promise<PackErrorActionState> {
  const admin = await requireAdmin();
  const parsed = parseForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Ongeldige invoer" };

  const student = await prisma.user.findFirst({ where: { id: parsed.data.userId, role: "STAFF" } });
  if (!student) return { error: "Deze student bestaat niet" };

  await prisma.packError.create({
    data: {
      userId: parsed.data.userId,
      date: parseDateKey(parsed.data.date),
      description: parsed.data.description,
      createdById: admin.id,
    },
  });

  revalidatePackErrors();
  return { success: true };
}

export async function updatePackError(
  packErrorId: string,
  _prevState: PackErrorActionState,
  formData: FormData
): Promise<PackErrorActionState> {
  await requireAdmin();
  const parsed = parseForm(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Ongeldige invoer" };

  const student = await prisma.user.findFirst({ where: { id: parsed.data.userId, role: "STAFF" } });
  if (!student) return { error: "Deze student bestaat niet" };

  await prisma.packError.update({
    where: { id: packErrorId },
    data: {
      userId: parsed.data.userId,
      date: parseDateKey(parsed.data.date),
      description: parsed.data.description,
    },
  });

  revalidatePackErrors();
  return { success: true };
}

export async function deletePackError(packErrorId: string) {
  await requireAdmin();
  await prisma.packError.delete({ where: { id: packErrorId } });
  revalidatePackErrors();
}