"use client";

import React from "react";
import { SiteShell } from "../components/SiteShell";
import { DishCard } from "../components/DishCard";
import { useCatalog } from "../context/CatalogContext";
import { useLanguage } from "../context/LanguageContext";

export default function MenuPage() {
  const { t } = useLanguage();
  const { dishes: products } = useCatalog();

  return (
    <SiteShell>
      <main className="w-full px-2 py-4 sm:px-4 sm:py-6 lg:px-6">
        {products.length === 0 ? (
          <p className="py-20 text-center text-sm text-[#666666]">{t("No pieces in the shop yet.", "Aucune pièce dans la boutique.")}</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-2 gap-y-8 sm:gap-x-3 lg:grid-cols-4 lg:gap-x-4">
            {products.map((dish) => (
              <DishCard key={dish.id} dish={dish} />
            ))}
          </div>
        )}
      </main>
    </SiteShell>
  );
}
