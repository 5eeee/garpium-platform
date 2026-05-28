import { prisma } from "@/lib/prisma";

type NotificationEvent =
  | "leadCreated"
  | "projectUpdated"
  | "documentAdded"
  | "leadStatusChanged";

type NotificationPayload = Record<string, string | number | null | undefined>;

function renderTemplate(template: string, payload: NotificationPayload) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    String(payload[key] ?? ""),
  );
}

export async function notify(event: NotificationEvent, payload: NotificationPayload) {
  const settings = await prisma.notificationSetting.findUnique({
    where: { id: "default" },
  });
  if (!settings) return;

  const templates = (settings.templates ?? {}) as Record<string, string>;
  const message = renderTemplate(templates[event] ?? event, payload);

  if (settings.emailEnabled && process.env.RESEND_API_KEY) {
    console.info("[notification:email]", settings.managerEmail, message);
  }

  if (
    settings.telegramEnabled &&
    process.env.TELEGRAM_BOT_TOKEN &&
    (settings.telegramChatId || process.env.TELEGRAM_CHAT_ID)
  ) {
    console.info(
      "[notification:telegram]",
      settings.telegramChatId ?? process.env.TELEGRAM_CHAT_ID,
      message,
    );
  }
}
