import Link from "next/link";
import { Card } from "@/components/ui/card";

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center">
      <Card className="max-w-lg text-center">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          403
        </p>
        <h1 className="mt-4 text-heading font-black">Доступ запрещён</h1>
        <p className="mt-3 text-muted-foreground">
          У вашей роли нет прав для этого раздела.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-button bg-accent px-6 py-3 font-semibold text-accent-foreground"
        >
          На главную
        </Link>
      </Card>
    </main>
  );
}
