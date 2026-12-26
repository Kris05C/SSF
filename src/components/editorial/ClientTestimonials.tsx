import { MapPin, Quote, Star } from "lucide-react";
import type { TestimonialRecord } from "@/lib/types";

export function ClientTestimonials({
  testimonials,
}: {
  testimonials: TestimonialRecord[];
}) {
  if (testimonials.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {testimonials.map((t) => (
        <article
          key={t.id}
          className="bg-white border border-[#E2D6C5] p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xs"
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 text-[#A86A28]" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <Quote className="h-4 w-4 text-[#E2D6C5]" aria-hidden="true" />
            </div>

            <p className="text-sm leading-relaxed text-[#2A1A11]">&ldquo;{t.quote}&rdquo;</p>
          </div>

          <div className="pt-4 border-t border-[#F3ECE0] space-y-1">
            <p className="font-serif text-lg font-semibold text-[#2A1A11]">
              {t.customer_name}
            </p>
            <p className="text-xs text-[#A86A28] font-medium">{t.project_type}</p>
            <p className="text-[11px] text-[#5E4B3E] flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#A86A28] shrink-0" />
              <span>{t.locality}</span>
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
