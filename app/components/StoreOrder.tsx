"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clock, MapPin, Minus, Plus, ShoppingBag, Store, Truck, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useCatalog } from "../context/CatalogContext";
import { useLanguage } from "../context/LanguageContext";
import { ADDRESS } from "./Navbar";
import { dishDescription, dishName, type Dish } from "../data/menuData";
import { useOrderService } from "../lib/orderService";
import { formatPrice } from "../lib/pricing";
import { useQuote } from "../lib/useQuote";

export function OrderModeBar() {
  const { t } = useLanguage();
  const { info } = useCatalog();
  const { service, choose } = useOrderService();
  const deliveryReady = !info || (info.deliveryEnabled && (info.deliveryOpen || info.allowScheduled));
  const pickupReady = !info || (info.pickupEnabled && (info.pickupOpen || info.allowScheduled));

  useEffect(() => {
    if (!info) return;
    const next = service === "delivery" && !deliveryReady && pickupReady
      ? "pickup"
      : service === "pickup" && !pickupReady && deliveryReady
        ? "delivery"
        : null;
    if (next) queueMicrotask(() => choose(next));
  }, [choose, deliveryReady, info, pickupReady, service]);

  return (
    <div className="sticky top-16 z-30 border-b border-[#dedede] bg-cream/95 px-4 py-3 backdrop-blur sm:top-[4.5rem] lg:pr-[22rem]">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex w-full rounded-full border border-[#dedede] bg-card p-1 sm:w-auto" role="group" aria-label={t("Order type", "Type de commande")}>
          <button
            type="button"
            disabled={!deliveryReady}
            onClick={() => choose("delivery")}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none ${service === "delivery" ? "bg-terra text-ink" : "text-ink"}`}
          >
            <Truck className="h-4 w-4" />
            {deliveryReady ? t("Delivery", "Livraison") : t("Delivery unavailable", "Livraison indisponible")}
          </button>
          <button
            type="button"
            disabled={!pickupReady}
            onClick={() => choose("pickup")}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none ${service === "pickup" ? "bg-terra text-ink" : "text-ink"}`}
          >
            <Store className="h-4 w-4" />
            {pickupReady ? t("Pickup", "À emporter") : t("Pickup unavailable", "Retrait indisponible")}
          </button>
        </div>
        <div className="min-w-0 text-sm text-muted">
          {info?.hoursShort ? (
            <p className="inline-flex items-center gap-1.5 font-bold text-ink">
              <Clock className="h-4 w-4 shrink-0 text-terra" />
              {info.openNow ? t("Open", "Ouvert") : t("Closed", "Fermé")} · {info.hoursShort}
            </p>
          ) : null}
          <p className="mt-1 inline-flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terra" />
            <span>
              {service === "pickup"
                ? t(`Collect at ${ADDRESS}. Ready in about ${info?.prepMinutes ?? 25} min. No delivery fee.`, `Retrait : ${ADDRESS}. Prêt dans environ ${info?.prepMinutes ?? 25} min. Sans frais de livraison.`)
                : !info || deliveryReady
                  ? t(
                      `About ${info?.prepMinutes ?? 25} min. ${info && info.deliveryFee === 0 ? "No delivery fee." : info ? `Delivery ${formatPrice(info.deliveryFee)}, free from ${formatPrice(info.freeDeliveryFrom)}.` : ""} Address at checkout.`,
                      `Environ ${info?.prepMinutes ?? 25} min. ${info && info.deliveryFee === 0 ? "Sans frais de livraison." : info ? `Livraison ${formatPrice(info.deliveryFee)}, offerte dès ${formatPrice(info.freeDeliveryFrom)}.` : ""} Adresse au paiement.`,
                    )
                  : t("Delivery is unavailable. Switch to pickup to order now.", "La livraison est indisponible. Passez au retrait pour commander.")}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function BasketDock({ mobile }: { mobile?: boolean }) {
  const { t, lang } = useLanguage();
  const { cart, updateQuantity, removeFromCart } = useCart();
  const { service } = useOrderService();
  const { quote } = useQuote(cart, { service, couponCode: "", scheduled: null, phone: "" });
  const [open, setOpen] = useState(false);
  const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const fallback = cart.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
  const total = quote?.total ?? fallback;

  const lines = cart.map((item) => {
    const priced = quote?.lines.find((line) => line.lineId === item.id);
    return {
      id: item.id,
      name: dishName(item.name, lang),
      quantity: item.quantity || 1,
      total: priced?.lineTotal ?? item.price * (item.quantity || 1),
      options: priced?.optionsLabel || item.optionsLabel,
    };
  });

  const panel = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif text-3xl">{t("Your order", "Votre commande")}</h2>
        {mobile && (
          <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2" aria-label={t("Close basket", "Fermer le panier")}>
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <p className="mt-1 text-sm font-bold text-muted">{service === "pickup" ? t("Pickup", "À emporter") : t("Delivery", "Livraison")}</p>
      {cart.length === 0 ? (
        <p className="mt-6 text-sm text-muted">{t("Add pieces from the shop to start your order.", "Ajoutez des pièces de la boutique pour commencer la commande.")}</p>
      ) : (
        <ul className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {lines.map((item) => (
            <li key={item.id} className="border-b border-[#dedede] pb-3">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 break-words font-bold">{item.name}</p>
                <button type="button" onClick={() => removeFromCart(item.id)} className="shrink-0 text-xs font-bold text-muted" aria-label={t(`Remove ${item.name}`, `Retirer ${item.name}`)}>
                  {t("Remove", "Retirer")}
                </button>
              </div>
              {item.options && <p className="mt-1 text-xs text-muted">{item.options}</p>}
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-full bg-cream-deep">
                  <button type="button" className="p-2" onClick={() => updateQuantity(item.id, -1)} aria-label={t(`Decrease ${item.name}`, `Diminuer ${item.name}`)}><Minus className="h-4 w-4" /></button>
                  <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                  <button type="button" className="p-2" onClick={() => updateQuantity(item.id, 1)} aria-label={t(`Increase ${item.name}`, `Augmenter ${item.name}`)}><Plus className="h-4 w-4" /></button>
                </div>
                <span className="font-bold">{formatPrice(item.total)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 space-y-1 border-t border-[#dedede] pt-3 text-sm">
        {quote && (
          <div className="money-row text-muted">
            <span>{service === "pickup" ? t("Pickup", "À emporter") : t("Delivery", "Livraison")}</span>
            <span>{service === "pickup" || quote.deliveryFee === 0 ? t("No fee", "Sans frais") : formatPrice(quote.deliveryFee)}</span>
          </div>
        )}
        <div className="money-row text-base font-bold">
          <span>{t("Total incl. tax", "Total TTC")}</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>
      <Link
        href="/checkout"
        aria-disabled={cart.length === 0}
        className={`mt-4 block rounded-full bg-terra py-3 text-center font-bold text-ink ${cart.length === 0 ? "pointer-events-none opacity-50" : "hover:bg-terra-deep"}`}
      >
        {t("Go to checkout", "Passer au paiement")}
      </Link>
    </div>
  );

  if (mobile) {
    if (cart.length === 0) return null;
    return (
      <>
        <button type="button" onClick={() => setOpen(true)} className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-3 rounded-full bg-ink px-5 py-3 text-cream shadow-lg lg:hidden">
          <span className="inline-flex items-center gap-2 font-bold"><ShoppingBag className="h-4 w-4" /> {t("View order", "Voir la commande")}</span>
          <span className="font-bold">{count} · {formatPrice(total)}</span>
        </button>
        {open && (
          <div className="fixed inset-0 z-[70] flex items-end bg-ink/50 lg:hidden" onClick={() => setOpen(false)}>
            <div className="flex h-[85vh] w-full flex-col rounded-t-3xl bg-card p-4" onClick={(event) => event.stopPropagation()}>
              {panel}
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <aside className="fixed bottom-4 right-4 top-32 z-30 hidden w-80 flex-col rounded-3xl border border-[#dedede] bg-card p-4 shadow-lg lg:flex">
      {panel}
    </aside>
  );
}

export function ItemSheet({ dish, onClose }: { dish: Dish; onClose: () => void }) {
  const { t, lang } = useLanguage();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [variants, setVariants] = useState<Record<string, string>>({});
  const [extras, setExtras] = useState<string[]>([]);
  const orderable = dish.orderable !== false && dish.available !== false;
  const groups = useMemo(() => {
    const map = new Map<string, NonNullable<Dish["variants"]>>();
    for (const variant of dish.variants ?? []) map.set(variant.group, [...(map.get(variant.group) ?? []), variant]);
    return [...map.entries()];
  }, [dish.variants]);
  const selectedVariants = groups
    .map(([group, options]) => options.find((option) => option.id === variants[group] && option.available))
    .filter((option): option is NonNullable<Dish["variants"]>[number] => Boolean(option));
  const selectedExtras = (dish.extras ?? []).filter((extra) => extras.includes(extra.id) && extra.available);
  const unit = dish.price + selectedVariants.reduce((sum, item) => sum + item.priceDelta, 0) + selectedExtras.reduce((sum, item) => sum + item.price, 0);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const add = () => {
    if (!orderable) return;
    addToCart({
      id: dish.id,
      productId: dish.id,
      name: dish.name,
      price: unit,
      image: dish.image,
      category: dish.category,
      description: dish.description,
      variantIds: selectedVariants.map((item) => item.id),
      extraIds: selectedExtras.map((item) => item.id),
      optionsLabel: [...selectedVariants.map((item) => item.name), ...selectedExtras.map((item) => dishName(item.name, lang))].join(", "),
    }, quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={dishName(dish.name, lang)} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-card p-5 sm:rounded-3xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-serif text-3xl leading-tight">{dishName(dish.name, lang)}</h2>
          <button type="button" onClick={onClose} className="rounded-full p-2" aria-label={t("Close", "Fermer")}><X className="h-5 w-5" /></button>
        </div>
        <p className="mt-2 text-sm text-muted">{dishDescription(dish.description, lang)}</p>
        <p className="mt-3 text-xl font-extrabold text-terra">{formatPrice(dish.price)}</p>
        {groups.map(([group, options]) => (
          <fieldset key={group} className="mt-4">
            <legend className="text-sm font-bold">{group}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {options.filter((option) => option.available).map((option) => (
                <button key={option.id} type="button" onClick={() => setVariants((current) => ({ ...current, [group]: current[group] === option.id ? "" : option.id }))} className={`rounded-full border px-3 py-2 text-sm font-bold ${variants[group] === option.id ? "border-terra bg-sage-soft/50" : "border-[#dedede]"}`}>
                  {option.name}{option.priceDelta > 0 ? ` +${formatPrice(option.priceDelta)}` : ""}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        {(dish.extras ?? []).some((extra) => extra.available) && (
          <fieldset className="mt-4">
            <legend className="text-sm font-bold">{t("Optional extras", "Suppléments")}</legend>
            <div className="mt-2 space-y-2">
              {(dish.extras ?? []).filter((extra) => extra.available).map((extra) => (
                <label key={extra.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#dedede] px-3 py-2 text-sm">
                  <span className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={extras.includes(extra.id)} onChange={(event) => setExtras((current) => event.target.checked ? [...current, extra.id] : current.filter((id) => id !== extra.id))} />
                    {dishName(extra.name, lang)}
                  </span>
                  <span className="font-bold">+{formatPrice(extra.price)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="mt-5 flex items-center gap-3">
          <div className="inline-flex items-center rounded-full bg-cream-deep px-1">
            <button type="button" className="p-2" onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label={t("Decrease quantity", "Diminuer la quantité")}><Minus className="h-4 w-4" /></button>
            <span className="w-6 text-center font-bold">{quantity}</span>
            <button type="button" className="p-2" onClick={() => setQuantity((current) => Math.min(30, current + 1))} aria-label={t("Increase quantity", "Augmenter la quantité")}><Plus className="h-4 w-4" /></button>
          </div>
          <button type="button" disabled={!orderable} onClick={add} className="flex-1 rounded-full bg-terra py-3 font-bold text-ink disabled:opacity-50">
            {t("Add to order", "Ajouter à la commande")} · {formatPrice(unit * quantity)}
          </button>
        </div>
      </div>
    </div>
  );
}
