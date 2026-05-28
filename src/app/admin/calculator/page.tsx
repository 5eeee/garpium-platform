import { updateCalculatorConfigAction } from "@/app/admin/calculator/actions";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function pretty(value: unknown) {
  return JSON.stringify(value, null, 2);
}

export default async function AdminCalculatorPage() {
  const config = await prisma.calculatorConfig.findUnique({
    where: { id: "default" },
  });

  return (
    <main>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent">
          CMS
        </p>
        <h1 className="mt-3 text-heading font-black">
          Калькулятор стоимости
        </h1>
        <p className="mt-4 max-w-3xl text-muted-foreground">
          Базовые цены, коэффициенты, доп. функции, округление и диапазон
          результата редактируются здесь и используются на публичном сайте.
        </p>
      </div>
      <Card className="mt-8">
        <form action={updateCalculatorConfigAction} className="space-y-6">
          <label className="flex items-center gap-3 text-sm text-muted-foreground">
            <input
              name="active"
              type="checkbox"
              defaultChecked={config?.active ?? true}
              className="accent-accent"
            />
            Активный конфиг
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-muted-foreground">
              Шаг округления
              <input
                name="roundingStep"
                type="number"
                defaultValue={config?.roundingStep ?? 1000}
                className="rounded-input border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-accent"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-muted-foreground">
              Диапазон, %
              <input
                name="rangePercent"
                type="number"
                defaultValue={config?.rangePercent ?? 15}
                className="rounded-input border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-accent"
              />
            </label>
          </div>
          {[
            ["basePrices", "Базовые цены", config?.basePrices],
            ["multipliers", "Коэффициенты", config?.multipliers],
            ["addons", "Доп. функции", config?.addons],
          ].map(([name, label, value]) => (
            <label
              key={String(name)}
              className="flex flex-col gap-2 text-sm text-muted-foreground"
            >
              {String(label)}
              <textarea
                name={String(name)}
                defaultValue={pretty(value ?? {})}
                className="min-h-48 rounded-input border border-border bg-background px-4 py-3 font-mono text-sm text-foreground outline-none focus:border-accent"
              />
            </label>
          ))}
          <button className="rounded-button bg-accent px-6 py-3 font-semibold text-accent-foreground">
            Сохранить настройки
          </button>
        </form>
      </Card>
    </main>
  );
}
