import { updateNotificationSettingsAction } from "@/app/admin/notifications/actions";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const settings = await prisma.notificationSetting.findUnique({
    where: { id: "default" },
  });

  return (
    <main>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          Notifications
        </p>
        <h1 className="mt-3 text-heading font-black">Уведомления</h1>
        <p className="mt-4 max-w-3xl text-muted-foreground">
          Настройки каналов и шаблонов. Без ключей `RESEND_API_KEY` и
          `TELEGRAM_BOT_TOKEN` уведомления логируются как stub.
        </p>
      </div>
      <Card className="mt-8">
        <form action={updateNotificationSettingsAction} className="space-y-5">
          <label className="flex items-center gap-3 text-sm text-muted-foreground">
            <input name="emailEnabled" type="checkbox" defaultChecked={settings?.emailEnabled} className="accent-accent" />
            Email включен
          </label>
          <label className="flex items-center gap-3 text-sm text-muted-foreground">
            <input name="telegramEnabled" type="checkbox" defaultChecked={settings?.telegramEnabled} className="accent-accent" />
            Telegram включен
          </label>
          <input
            name="managerEmail"
            defaultValue={settings?.managerEmail ?? ""}
            placeholder="manager email"
            className="w-full rounded-input border border-border bg-background px-4 py-3"
          />
          <input
            name="telegramChatId"
            defaultValue={settings?.telegramChatId ?? ""}
            placeholder="telegram chat id"
            className="w-full rounded-input border border-border bg-background px-4 py-3"
          />
          <textarea
            name="templates"
            defaultValue={JSON.stringify(settings?.templates ?? {}, null, 2)}
            className="min-h-56 w-full rounded-input border border-border bg-background px-4 py-3 font-mono text-sm"
          />
          <button className="rounded-button bg-accent px-6 py-3 font-semibold text-accent-foreground">
            Сохранить уведомления
          </button>
        </form>
      </Card>
    </main>
  );
}
