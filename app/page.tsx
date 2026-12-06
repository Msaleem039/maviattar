"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DishCard } from "./components/DishCard";
import { DishImage } from "./components/DishImage";
import { Hero } from "./components/Hero";
import { SiteShell } from "./components/SiteShell";
import { categoryLabel, dishName } from "./data/menuData";
import { useCatalog } from "./context/CatalogContext";
import { useLanguage } from "./context/LanguageContext";
import { apiFetch } from "./lib/clientApi";
import type { PublicReview } from "./lib/types";

const COURSE_IDS = [
  { slug: "new", id: "mc-1" },
  { slug: "dresses", id: "mc-2" },
  { slug: "tops", id: "mc-4" },
  { slug: "outerwear", id: "mc-7" },
  { slug: "accessories", id: "mc-10" },
];

export default function Home() {
  const { t, lang } = useLanguage();
  const { dishes } = useCatalog();
  const [reviews, setReviews] = useState<PublicReview[]>([]);

  useEffect(() => {
    apiFetch("/api/food/reviews?pageSize=3")
      .then((response) => response.json())
      .then((data) => setReviews(Array.isArray(data.reviews) ? data.reviews : []))
      .catch(() => setReviews([]));
  }, []);

  const categories = COURSE_IDS.map((course) => {
    const dish = dishes.find((item) => item.id === course.id) ?? dishes.find((item) => item.category === course.slug);
    return dish ? { slug: course.slug, image: dish.image, name: dish.name } : null;
  }).filter((course): course is { slug: string; image: string; name: string } => Boolean(course));

  return (
    <SiteShell>
      <Hero />

      <section className="w-full px-2 py-8 sm:px-4 lg:px-6">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <Link key={category.slug} href={`/menu/${category.slug}`} className="group relative aspect-[3/4] overflow-hidden bg-[#f6f6f6]">
              <DishImage src={category.image} alt={dishName(category.name, lang)} className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width: 1024px) 50vw, 20vw" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-3 py-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-white">
                {categoryLabel(category.slug, lang)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="w-full px-2 pb-12 sm:px-4 lg:px-6">
        <h2 className="mb-5 px-1 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#111111]">{t("The edit", "La sélection")}</h2>
        <div className="grid grid-cols-2 gap-x-2 gap-y-8 sm:gap-x-3 lg:grid-cols-4 lg:gap-x-4">
          {dishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-10">
        <h2 className="mb-8 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#111111]">{t("Verified reviews", "Avis vérifiés")}</h2>
        {reviews.length === 0 ? (
          <p className="text-center text-muted">{t("Approved reviews from completed orders will appear here.", "Les avis approuvés, issus de commandes terminées, apparaîtront ici.")}</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map((review) => (
              <blockquote key={review.id} className="rounded-[1.6rem] border border-[#dedede] bg-white p-6">
                <p className="leading-relaxed text-ink">“{review.body}”</p>
                <footer className="mt-4 text-sm font-bold text-terra">{review.author} · {review.productName} · {review.rating}/5</footer>
              </blockquote>
            ))}
          </div>
        )}
      </section>
    </SiteShell>
  );
}
