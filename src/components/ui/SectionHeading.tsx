import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  align?: "left" | "center";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionHref,
  actionLabel,
  align = "left",
}: SectionHeadingProps) {
  const isCentered = align === "center";

  return (
    <div
      className={`flex flex-col ${
        isCentered
          ? "items-center text-center max-w-2xl mx-auto"
          : "sm:flex-row sm:items-end justify-between border-b border-[#E4DBCD] pb-6"
      } gap-4`}
    >
      <div className="space-y-2.5">
        <div className={`flex items-center gap-3 ${isCentered ? "justify-center" : ""}`}>
          <span className="h-[1px] w-6 bg-[#9C7138]" aria-hidden="true" />
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9C7138] font-semibold">
            {eyebrow}
          </p>
          {isCentered && <span className="h-[1px] w-6 bg-[#9C7138]" aria-hidden="true" />}
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#22160F] tracking-tight leading-[1.12]">
          {title}
        </h2>
        {description && (
          <p className="text-sm sm:text-base text-[#66564B] leading-relaxed max-w-xl">
            {description}
          </p>
        )}
      </div>

      {actionHref && actionLabel && !isCentered && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#5A3928] hover:text-[#9C7138] font-medium shrink-0 group"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
