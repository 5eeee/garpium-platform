import Link from "next/link";

type MessengerLinksProps = {
  telegram?: string | null;
  whatsapp?: string | null;
};

export function MessengerLinks({ telegram, whatsapp }: MessengerLinksProps) {
  const telegramHref = telegram?.startsWith("http")
    ? telegram
    : telegram
      ? `https://t.me/${telegram.replace("@", "")}`
      : null;
  const whatsappHref = whatsapp
    ? `https://wa.me/${whatsapp.replace(/\D/g, "")}`
    : null;

  if (!telegramHref && !whatsappHref) return null;

  return (
    <div className="flex flex-wrap gap-3">
      {telegramHref ? (
        <Link
          href={telegramHref}
          className="rounded-button border border-border px-4 py-2 text-small-fluid font-semibold text-muted-foreground transition hover:border-accent hover:text-foreground"
          data-event="messenger_click_tg"
          target="_blank"
          rel="noreferrer"
        >
          Telegram
        </Link>
      ) : null}
      {whatsappHref ? (
        <Link
          href={whatsappHref}
          className="rounded-button border border-border px-4 py-2 text-small-fluid font-semibold text-muted-foreground transition hover:border-accent hover:text-foreground"
          data-event="messenger_click_wa"
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </Link>
      ) : null}
    </div>
  );
}
