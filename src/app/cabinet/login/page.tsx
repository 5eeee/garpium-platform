import { cabinetLoginAction } from "@/app/cabinet/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function CabinetLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          GARPIUM Cabinet
        </p>
        <h1 className="mt-4 text-heading font-black">Вход клиента</h1>
        <form action={cabinetLoginAction} className="mt-8 flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm text-muted-foreground">
            Email
            <input
              name="email"
              type="email"
              defaultValue="client@garpium.ru"
              className="rounded-input border border-border bg-background px-4 py-3 text-foreground"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-muted-foreground">
            Пароль
            <input
              name="password"
              type="password"
              defaultValue="client123456"
              className="rounded-input border border-border bg-background px-4 py-3 text-foreground"
            />
          </label>
          <Button type="submit">Войти</Button>
        </form>
      </Card>
    </main>
  );
}
