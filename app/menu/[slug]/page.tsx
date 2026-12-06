"use client";

import React, { use } from "react";
import Link from "next/link";
import { SiteShell } from "../../components/SiteShell";
import { DishCard } from "../../components/DishCard";
import { categoryLabel } from "../../data/menuData";
import { useCatalog } from "../../context/CatalogContext";
import { useLanguage } from "../../context/LanguageContext";

export default function CategoryMenuPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { t, lang } = useLanguage();
  const { dishes: products } = useCatalog();
  const dishes = slug === "all" ? products : products.filter((dish) => dish.category === slug);
  const title = categoryLabel(slug, lang);

  return (
    <SiteShell>
      <main className="w-full px-2 py-6 sm:px-4 lg:px-6">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#888888]">
          <Link href="/" className="hover:text-[#111111]">Home</Link>
          <span> / </span>
          <Link href="/menu" className="hover:text-[#111111]">{t("Shop", "Boutique")}</Link>
          <span> / {title}</span>
        </p>
        <h1 className="mb-6 text-2xl font-medium uppercase tracking-[0.06em] text-[#111111] sm:text-3xl">
          {title}
          <span className="ml-3 text-sm font-normal normal-case tracking-normal text-[#888888]">{dishes.length} pieces</span>
        </h1>

        {dishes.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-2 gap-y-8 sm:gap-x-3 lg:grid-cols-4 lg:gap-x-4">
            {dishes.map((dish) => (
              <DishCard key={dish.id} dish={dish} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="text-sm text-[#666666]">{t("That category is not in the shop.", "Cette catégorie n'est pas dans la boutique.")}</p>
            <Link href="/menu" className="mt-4 inline-flex bg-[#111111] px-5 py-2.5 text-sm font-semibold uppercase tracking-[0.12em] text-white">
              {t("Browse pieces", "Voir les pièces")}
            </Link>
          </div>
        )}
      </main>
    </SiteShell>
  );
}
