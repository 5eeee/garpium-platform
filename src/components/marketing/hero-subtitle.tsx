import { cn } from "@/lib/utils";

type HeroSubtitleProps = {
  text: string;
  className?: string;
};

function highlightCms(text: string) {
  const parts = text.split(/(CMS)/i);

  return parts.map((part, index) =>
    /^CMS$/i.test(part) ? (
      <strong key={index} className="hero-subtitle__accent">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

export function HeroSubtitle({ text, className }: HeroSubtitleProps) {
  const normalized = text.trim();
  const splitIndex = normalized.search(/\.\s+/);

  if (splitIndex === -1) {
    return (
      <p className={cn("hero-subtitle hero-subtitle--single", className)}>
        <span className="hero-subtitle__lead">{highlightCms(normalized)}</span>
      </p>
    );
  }

  const lead = normalized.slice(0, splitIndex + 1);
  const note = normalized.slice(splitIndex).replace(/^\.\s+/, "");

  return (
    <div className={cn("hero-subtitle", className)}>
      <p className="hero-subtitle__lead">{lead}</p>
      {note ? (
        <p className="hero-subtitle__note">{highlightCms(note)}</p>
      ) : null}
    </div>
  );
}
