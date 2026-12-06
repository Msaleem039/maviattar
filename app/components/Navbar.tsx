"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Heart, Menu, Phone, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCatalog } from "../context/CatalogContext";
import { Logo } from "./Logo";
import { activeCollection, collectionHref } from "./CollectionTabs";
import { CATEGORIES } from "../data/menuData";
import { useLanguage } from "../context/LanguageContext";

export const ADDRESS = "Maviattar Studio";
const PHONE = "+92 42 111 228 325";

function hoursLabel(hoursShort: string | undefined, french: boolean) {
  const source = hoursShort && /\d/.test(hoursShort) ? hoursShort : "11:00 — 23:00";
  const match = source.match(/(\d{1,2}):(\d{2})\s*[—–-]\s*(\d{1,2}):(\d{2})/);
  if (!match) return french ? `Lun – Dim : ${source}` : `Mon – Sun: ${source}`;
  const [, openHour, openMinute, closeHour, closeMinute] = match;
  if (french) return `Lun – Dim : ${openHour.padStart(2, "0")}:${openMinute} – ${closeHour.padStart(2, "0")}:${closeMinute}`;
  const to12 = (hour: string, minute: string) => {
    const value = Number(hour);
    const suffix = value >= 12 ? "PM" : "AM";
    return `${value % 12 || 12}:${minute} ${suffix}`;
  };
  return `Mon – Sun: ${to12(openHour, openMinute)} – ${to12(closeHour, closeMinute)}`;
}

const LINKS = [
  { href: "/about", en: "About", fr: "About" },
  { href: "/contact", en: "Contact", fr: "Contact" },
];

export const Navbar: React.FC = () => {
  const { t } = useLanguage();
  const { info } = useCatalog();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const currentCollection = activeCollection(pathname);

  return (
    <header className="relative z-40 bg-white">
      <div className="bg-[#111111] text-white">
        <div className="mx-auto flex items-center justify-between gap-3 px-3 py-2 sm:px-6 lg:px-10">
          <p className="min-w-0 truncate text-[11px] font-semibold uppercase tracking-[0.16em]">Free delivery on orders from Rs. 15,000</p>
          <div className="hidden shrink-0 items-center gap-5 text-[11px] font-semibold uppercase tracking-[0.14em] sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
              {hoursLabel(info?.hoursShort, false)}
            </span>
            <a href="tel:+9242111228325" className="inline-flex items-center gap-1.5 hover:text-white/80">
              <Phone className="h-3.5 w-3.5" strokeWidth={1.75} />
              {PHONE}
            </a>
          </div>
        </div>
      </div>
      <div className="mx-auto flex items-center justify-between gap-2 border-b border-[#ececec] px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5 lg:px-10">
        <Link href="/" className="leading-none" aria-label="Maviattar Clothing home">
          <Logo compact />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Collections">
          {CATEGORIES.map((category) => {
            const active = currentCollection === category.slug;
            return (
              <Link
                key={category.slug}
                href={collectionHref(category.slug)}
                aria-current={active ? "page" : undefined}
                className={`border-b pb-1 text-[12px] font-semibold uppercase tracking-[0.16em] ${
                  active ? "border-[#111111] text-[#111111]" : "border-transparent text-[#222222] hover:border-[#111111]"
                }`}
              >
                {category.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          <Link href="/wishlist" className="relative rounded-full p-1.5 text-ink hover:bg-[#f8f8f8] sm:p-2" aria-label="Wishlist">
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] px-1 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link href="/cart" className="relative rounded-full p-1.5 text-ink hover:bg-[#f8f8f8] sm:p-2" aria-label="Cart">
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <Link href="/profile" className="hidden rounded-full p-2 text-ink hover:bg-[#f8f8f8] sm:inline-flex" aria-label={t("Account", "Compte")}>
            <User className="h-5 w-5" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="rounded-full p-2 text-ink lg:hidden"
            aria-label={mobileMenuOpen ? t("Close menu", "Fermer le menu") : t("Open menu", "Ouvrir le menu")}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav className="absolute inset-x-0 top-full z-50 border-b border-[#ececec] bg-white px-4 py-2 shadow-lg lg:hidden">
          {CATEGORIES.map((category) => {
            const active = currentCollection === category.slug;
            return (
              <Link
                key={category.slug}
                href={collectionHref(category.slug)}
                onClick={() => setMobileMenuOpen(false)}
                className={`block border-b border-[#f2f2f2] px-2 py-3 text-[13px] font-semibold uppercase tracking-[0.16em] ${active ? "text-[#111111]" : "text-[#444]"}`}
              >
                {category.label}
              </Link>
            );
          })}
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block border-b border-[#f2f2f2] px-2 py-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-[#444]"
            >
              {t(link.en, link.fr)}
            </Link>
          ))}
          <Link href="/profile" onClick={() => setMobileMenuOpen(false)} className="block border-b border-[#f2f2f2] px-2 py-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-[#444]">
            {t("Account", "Account")}
          </Link>
          <Link href="/orders" onClick={() => setMobileMenuOpen(false)} className="block px-2 py-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-[#444]">
            {t("Orders", "Orders")}
          </Link>
        </nav>
      )}
    </header>
  );
};
