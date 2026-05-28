import type { Metadata } from "next";
import { loginAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Вход в админку",
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          GARPIUM CMS
        </p>
        <h1 className="mt-4 text-heading font-black">Вход в админку</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Доступ только для команды GARPIUM.
        </p>
        <form action={loginAction} className="mt-8 flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm text-muted-foreground">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="rounded-input border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-accent"
              defaultValue="admin@garpium.ru"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm text-muted-foreground">
            Пароль
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="rounded-input border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-accent"
              defaultValue="admin123456"
            />
          </label>
          <Button type="submit">Войти</Button>
        </form>
      </Card>
    </main>
  );
}
