"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DishImage } from "./DishImage";
import { categoryLabel, dishName, dishPath, type Dish } from "../data/menuData";
import { formatPrice } from "../lib/pricing";
import { useCatalog } from "../context/CatalogContext";
import { useLanguage } from "../context/LanguageContext";

const HERO_IDS = ["mc-1", "mc-2", "mc-7", "mc-4", "mc-8"];

export const Hero: React.FC = () => {
  const { lang } = useLanguage();
  const { dishes } = useCatalog();
  const heroDishes = HERO_IDS.map((id) => dishes.find((dish) => dish.id === id)).filter((dish): dish is Dish => Boolean(dish));
  const slides = heroDishes.length > 0 ? heroDishes : dishes.slice(0, 5);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragX = useRef<number | null>(null);
  const count = slides.length;
  const dish = slides[active];

  useEffect(() => {
    if (paused || count < 2) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % count);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  useEffect(() => {
    if (count > 0 && active >= count) queueMicrotask(() => setActive(0));
  }, [active, count]);

  const go = (direction: number) => {
    if (count < 1) return;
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
      <div className="relative h-[78vh] min-h-[480px] max-h-[860px]">
        {slides.map((slide, index) => (
          <Link
            key={slide.id}
            href={dishPath(slide)}
            className={`absolute inset-0 transition-opacity duration-700 ${index === active ? "opacity-100" : "pointer-events-none opacity-0"}`}
            aria-hidden={index !== active}
            tabIndex={index === active ? 0 : -1}
          >
            <DishImage
              src={slide.image}
              alt={dishName(slide.name, lang)}
              priority={index === 0}
              className="object-cover object-top"
              sizes="100vw"
            />
          </Link>
        ))}

        {count > 1 && (
          <>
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
          </>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 bg-gradient-to-t from-black/50 to-transparent px-5 pb-6 pt-16 text-white sm:px-10">
          {dish ? (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/80">{categoryLabel(dish.category, lang)}</p>
              <p className="mt-1 text-lg font-medium uppercase tracking-[0.06em] sm:text-2xl">{dishName(dish.name, lang)}</p>
              <p className="mt-1 text-sm">{formatPrice(dish.price)}</p>
            </div>
          ) : (
            <span />
          )}
          {count > 1 && (
            <div className="pointer-events-auto flex gap-2 pb-1">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show look ${index + 1}`}
                  aria-current={index === active ? "true" : undefined}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => setActive(index)}
                  className={`h-2 rounded-full transition-all ${index === active ? "w-6 bg-white" : "w-2 bg-white/55"}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
