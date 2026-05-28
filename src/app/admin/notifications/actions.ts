"use server";

import { revalidatePath } from "next/cache";
import { redirectAdminForbidden } from "@/lib/admin-access";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";

export async function updateNotificationSettingsAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return await redirectAdminForbidden();
  }

  const templates = JSON.parse(String(formData.get("templates") ?? "{}"));
  const after = await prisma.notificationSetting.upsert({
    where: { id: "default" },
    update: {
      emailEnabled: formData.get("emailEnabled") === "on",
      telegramEnabled: formData.get("telegramEnabled") === "on",
      managerEmail: String(formData.get("managerEmail") ?? "") || null,
      telegramChatId: String(formData.get("telegramChatId") ?? "") || null,
      templates,
    },
    create: {
      id: "default",
      emailEnabled: formData.get("emailEnabled") === "on",
      telegramEnabled: formData.get("telegramEnabled") === "on",
      managerEmail: String(formData.get("managerEmail") ?? "") || null,
      telegramChatId: String(formData.get("telegramChatId") ?? "") || null,
      templates,
    },
  });

  await writeAuditLog({
    actorUserId: session.user.id,
    action: "notification_settings.updated",
    entityType: "NotificationSetting",
    entityId: "default",
    after: {
      emailEnabled: after.emailEnabled,
      telegramEnabled: after.telegramEnabled,
    },
  });

  revalidatePath("/admin/notifications");
}
