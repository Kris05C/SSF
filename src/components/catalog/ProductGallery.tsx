"use client";

import { useState } from "react";
import Image from "next/image";

interface ProductGalleryProps {
  name: string;
  images: string[];
}

export function ProductGallery({ name, images }: ProductGalleryProps) {
  const uniqueImages = Array.from(new Set(images.filter(Boolean)));
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSrc = uniqueImages[activeIndex] ?? uniqueImages[0] ?? "/images/hero-living.jpg";

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/3] overflow-hidden border border-[#E4DBCD] bg-[#F2ECE2]">
        <Image
          src={activeSrc}
          alt={name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 58vw"
          className="object-cover transition-opacity duration-300"
        />
      </div>

      {uniqueImages.length > 1 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {uniqueImages.map((imgUrl, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View ${name} photo ${idx + 1}`}
                aria-pressed={active}
                className={`relative aspect-[4/3] border overflow-hidden transition ${
                  active
                    ? "border-[#9C7138] ring-2 ring-[#9C7138]/30"
                    : "border-[#E4DBCD] opacity-80 hover:opacity-100"
                }`}
              >
                <Image
                  src={imgUrl}
                  alt={`${name} view ${idx + 1}`}
                  fill
                  sizes="(max-width: 1024px) 33vw, 15vw"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
