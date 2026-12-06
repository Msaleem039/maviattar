"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Heart, Plus } from "lucide-react";
import { DishImage } from "./DishImage";
import { ItemSheet } from "./StoreOrder";
import { categoryLabel, dishName, dishPath, type Dish } from "../data/menuData";
import { formatPrice } from "../lib/pricing";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useLanguage } from "../context/LanguageContext";

export function DishCard({ dish }: { dish: Dish }) {
  const { addToCart } = useCart();
  const { t, lang } = useLanguage();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [added, setAdded] = useState(false);
  const [sheet, setSheet] = useState(false);
  const saved = isInWishlist(dish.id);
  const orderable = dish.orderable !== false && dish.available !== false;
  const customizable = (dish.variants?.length ?? 0) > 0 || (dish.extras?.length ?? 0) > 0;

  const handleAdd = () => {
    if (!orderable) return;
    if (customizable) {
      setSheet(true);
      return;
    }
    addToCart({
      id: dish.id,
      productId: dish.id,
      name: dish.name,
      price: dish.price,
      image: dish.image,
      category: dish.category,
      description: dish.description,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 900);
  };

  const toggleSaved = () => {
    if (saved) {
      removeFromWishlist(dish.id);
      return;
    }
    addToWishlist({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      image: dish.image,
      category: dish.category,
    });
  };

  return (
    <article className="flex h-full flex-col bg-white">
      <div className="relative aspect-[3/4] bg-[#f6f6f6]">
        <button type="button" onClick={() => setSheet(true)} className="absolute inset-0" aria-label={dishName(dish.name, lang)}>
          <DishImage src={dish.image} alt="" sizes="(max-width: 768px) 50vw, 25vw" />
        </button>
        <button
          type="button"
          onClick={toggleSaved}
          aria-label={saved ? t(`Remove ${dishName(dish.name, lang)} from wishlist`, `Retirer ${dishName(dish.name, lang)} de la liste`) : t(`Save ${dishName(dish.name, lang)}`, `Enregistrer ${dishName(dish.name, lang)}`)}
          className="absolute right-2 top-2 p-2 text-[#111111]"
        >
          <Heart className={`h-5 w-5 ${saved ? "fill-current" : ""}`} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!orderable}
          aria-label={orderable ? t("Add", "Ajouter") : t("Unavailable", "Indisponible")}
          className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111111] shadow-sm disabled:opacity-40"
        >
          {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>
      <div className="px-1 pb-2 pt-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c8102e]">{categoryLabel(dish.category, lang)}</p>
        <h3 className="mt-1 text-[13px] font-medium uppercase leading-snug tracking-[0.04em] text-[#111111]">
          <Link href={dishPath(dish)} className="hover:underline">{dishName(dish.name, lang)}</Link>
        </h3>
        <p className="mt-1 text-[13px] text-[#111111]">{formatPrice(dish.price)}</p>
      </div>
      {sheet && <ItemSheet dish={dish} onClose={() => setSheet(false)} />}
    </article>
  );
}
