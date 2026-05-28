import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoMarkProps = {
  className?: string;
  priority?: boolean;
  size?: "sm" | "lg" | "hero";
  /** Use on light surfaces (hero). Dark header/footer use default. */
  onLight?: boolean;
};

const sizeClasses = {
  sm: "h-7 w-auto",
  lg: "h-20 w-auto",
  hero: "h-auto w-[min(88%,480px)]",
};

export function LogoMark({
  className,
  priority = false,
  size = "sm",
  onLight = false,
}: LogoMarkProps) {
  return (
    <Image
      src={onLight ? "/logo-transparent.png" : "/logo.png"}
      alt="GARPIUM"
      width={360}
      height={252}
      priority={priority}
      className={cn(onLight ? undefined : "mix-blend-lighten", sizeClasses[size], className)}
    />
  );
}

type BrandLogoProps = {
  className?: string;
  showText?: boolean;
};

export function BrandLogo({ className, showText = true }: BrandLogoProps) {
  return (
    <Link href="/" className={cn("flex shrink-0 items-center gap-2.5", className)}>
      <LogoMark priority size="sm" />
      {showText ? (
        <span className="text-title font-black tracking-tight">GARPIUM</span>
      ) : null}
    </Link>
  );
}
