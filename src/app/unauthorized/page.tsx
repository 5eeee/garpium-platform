import Link from "next/link";
import { Card } from "@/components/ui/card";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="max-w-xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          401
        </p>
        <h1 className="mt-4 text-heading font-black">Требуется авторизация</h1>
        <p className="mt-4 text-muted-foreground">
          Войдите в систему или запросите доступ у администратора GARPIUM.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/admin/login"
            className="rounded-button bg-accent px-6 py-3 font-semibold text-accent-foreground"
          >
            Войти
          </Link>
          <Link
            href="/contacts"
            className="rounded-button border border-border px-6 py-3 font-semibold"
          >
            Запросить доступ
          </Link>
        </div>
      </Card>
    </main>
  );
}
