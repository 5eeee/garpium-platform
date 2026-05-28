"use server";

import { revalidatePath } from "next/cache";
import { redirectAdminForbidden } from "@/lib/admin-access";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";

function parseJsonField(value: FormDataEntryValue | null, field: string) {
  try {
    return JSON.parse(String(value ?? "{}"));
  } catch {
    throw new Error(`Некорректный JSON в поле ${field}`);
  }
}

export async function updateCalculatorConfigAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return await redirectAdminForbidden();
  }

  const before = await prisma.calculatorConfig.findUnique({
    where: { id: "default" },
  });

  const data = {
    active: formData.get("active") === "on",
    basePrices: parseJsonField(formData.get("basePrices"), "basePrices"),
    multipliers: parseJsonField(formData.get("multipliers"), "multipliers"),
    addons: parseJsonField(formData.get("addons"), "addons"),
    roundingStep: Number(formData.get("roundingStep") ?? 1000),
    rangePercent: Number(formData.get("rangePercent") ?? 15),
  };

  const after = await prisma.calculatorConfig.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "calculator_config.updated",
    entityType: "CalculatorConfig",
    entityId: "default",
    before: before
      ? {
          basePrices: before.basePrices,
          multipliers: before.multipliers,
          addons: before.addons,
          roundingStep: before.roundingStep,
          rangePercent: before.rangePercent,
        }
      : null,
    after: {
      basePrices: after.basePrices,
      multipliers: after.multipliers,
      addons: after.addons,
      roundingStep: after.roundingStep,
      rangePercent: after.rangePercent,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/calculator");
}
