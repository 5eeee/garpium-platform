"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ru">
      <body>
        <main className="flex min-h-screen items-center justify-center bg-[#1E1E1E] p-4 text-white">
          <section className="max-w-xl rounded-[24px] border border-white/10 bg-[#262626] p-8 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#E2DE00]">
              500
            </p>
            <h1 className="mt-4 text-heading font-black">Что-то пошло не так</h1>
            <p className="mt-4 text-white/70">
              Ошибка уже видна в серверных логах. Попробуйте обновить страницу
              или вернуться на главную.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                onClick={reset}
                className="rounded-full bg-[#E2DE00] px-6 py-3 font-semibold text-[#1E1E1E]"
              >
                Повторить
              </button>
              <Link
                href="/"
                className="rounded-full border border-white/10 px-6 py-3 font-semibold"
              >
                На главную
              </Link>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
