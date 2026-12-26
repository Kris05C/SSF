import Link from "next/link";

interface BrandLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
}

export function BrandLogo({ variant = "dark", compact = false }: BrandLogoProps) {
  const strokeColor = variant === "light" ? "#FAF7F2" : "#22160F";
  const accentColor = variant === "light" ? "#D4AC6E" : "#9C7138";
  const textColor = variant === "light" ? "text-[#FAF7F2]" : "text-[#22160F]";
  const subTextColor = variant === "light" ? "text-[#D9CFC2]" : "text-[#66564B]";

  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-3 group focus:outline-none">
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:scale-[1.03]"
      >
        {/* Outer architectural frame representing a mitered timber frame */}
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="2"
          stroke={strokeColor}
          strokeWidth="1.5"
        />
        {/* Interlocking mortise-and-tenon SS joinery mark */}
        <path
          d="M11 13.5H23.5V18.5H15.5V22H26.5V27.5H11"
          stroke={strokeColor}
          strokeWidth="1.8"
          strokeLinecap="square"
        />
        <path
          d="M29 12.5V27.5"
          stroke={accentColor}
          strokeWidth="1.8"
          strokeLinecap="square"
        />
        <circle cx="29" cy="12.5" r="1.5" fill={accentColor} />
      </svg>

      <div className="flex flex-col leading-none whitespace-nowrap">
        <span
          className={`font-serif text-lg sm:text-xl font-semibold tracking-[0.14em] uppercase ${textColor}`}
        >
          Shiv Sagar
        </span>
        {!compact && (
          <span
            className={`text-[10px] font-sans uppercase tracking-[0.28em] mt-1 ${subTextColor}`}
          >
            Furniture Atelier
          </span>
        )}
      </div>
    </Link>
  );
}
