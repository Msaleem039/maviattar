"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DishImage } from "./DishImage";

const SLIDES = [
  {
    src: "https://static.webx.pk/files/86988/Images/Mahvash-HB11-86988-161025110612_w_1400_h_672.webp",
    alt: "Ivory and emerald embroidered outfits in a garden",
  },
  {
    src: "https://static.webx.pk/files/86988/Images/M-002-86988-240726053538_w_1600_h_799.webp",
    alt: "Beige embroidered outfits in a courtyard",
  },
];

export const Hero: React.FC = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragX = useRef<number | null>(null);
  const count = SLIDES.length;

  useEffect(() => {
    if (paused || count < 2) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % count);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  const go = (direction: number) => {
    setActive((current) => (current + direction + count) % count);
  };

  return (
    <section
      className="relative bg-[#f6f6f6]"
      aria-roledescription="carousel"
      aria-label="Featured looks"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={(event) => {
        dragX.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (dragX.current == null) return;
        const delta = event.clientX - dragX.current;
        dragX.current = null;
        if (delta > 48) go(-1);
        if (delta < -48) go(1);
      }}
    >
      <div className="relative aspect-[2/1] w-full">
        {SLIDES.map((slide, index) => (
          <Link
            key={slide.src}
            href="/menu"
            className={`absolute inset-0 transition-opacity duration-700 ${index === active ? "opacity-100" : "pointer-events-none opacity-0"}`}
            aria-hidden={index !== active}
            tabIndex={index === active ? 0 : -1}
          >
            <DishImage src={slide.src} alt={slide.alt} priority={index === 0} className="object-cover object-center" sizes="100vw" />
          </Link>
        ))}

        <button
          type="button"
          aria-label="Previous look"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => go(-1)}
          className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#111111] shadow-sm hover:bg-white sm:left-6"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Next look"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => go(1)}
          className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#111111] shadow-sm hover:bg-white sm:right-6"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center gap-2">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`Show look ${index + 1}`}
              aria-current={index === active ? "true" : undefined}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => setActive(index)}
              className={`pointer-events-auto h-2 rounded-full transition-all ${index === active ? "w-6 bg-white" : "w-2 bg-white/70"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
