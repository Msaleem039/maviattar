"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "@/app/context/LanguageContext";
import { useCatalog } from "../context/CatalogContext";
import { Logo } from "./Logo";

export const Footer = () => {
  const { t = (en: string) => en } = useLanguage() || {};
  const { info } = useCatalog();
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    queueMicrotask(() => setYear(new Date().getFullYear()));
  }, []);

  return (
    <footer className="mt-8 border-t border-[#dedede] bg-white text-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="space-y-3">
          <Logo size="lg" />
          <p className="text-sm text-muted leading-relaxed">
            {t(
              "Ready-to-wear from the Maviattar studio: dresses, tops, outerwear, and accessories, delivered to your door.",
              "Le prêt-à-porter de l'atelier Maviattar : robes, hauts, manteaux et accessoires, livrés chez vous."
            )}
          </p>
        </div>

        <div>
          <h4 className="font-serif text-xl mb-3 text-ink">{t("Visit", "Visiter")}</h4>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/" className="hover:text-terra">{t("Home", "Accueil")}</Link></li>
            <li><Link href="/menu" className="hover:text-terra">{t("Shop", "Boutique")}</Link></li>
            <li><Link href="/about" className="hover:text-terra">{t("About", "À propos")}</Link></li>
            <li><Link href="/track-order" className="hover:text-terra">{t("Track order", "Suivre une commande")}</Link></li>
            <li><Link href="/orders" className="hover:text-terra">{t("Order history", "Historique")}</Link></li>
            <li><Link href="/checkout" className="hover:text-terra">{t("Checkout", "Commander")}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-xl mb-3 text-ink">{t("The edit", "La collection")}</h4>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/menu/new" className="hover:text-terra">{t("New in", "Nouveautés")}</Link></li>
            <li><Link href="/menu/dresses" className="hover:text-terra">{t("Dresses", "Robes")}</Link></li>
            <li><Link href="/menu/tops" className="hover:text-terra">{t("Tops", "Hauts")}</Link></li>
            <li><Link href="/menu/outerwear" className="hover:text-terra">{t("Outerwear", "Manteaux")}</Link></li>
            <li><Link href="/menu/accessories" className="hover:text-terra">{t("Accessories", "Accessoires")}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-xl mb-3 text-ink">{t("Studio", "Atelier")}</h4>
          <ul className="space-y-3 text-sm text-muted">
            <li className="flex gap-2"><MapPin className="w-4 h-4 text-ink shrink-0 mt-0.5" /> Maviattar Studio</li>
            <li className="flex gap-2"><Phone className="w-4 h-4 text-ink shrink-0" /> +92 42 111 228 325</li>
            <li className="flex gap-2"><Mail className="w-4 h-4 text-ink shrink-0" /> hello@maviattar.com</li>
            <li className="flex gap-2"><Clock className="w-4 h-4 text-ink shrink-0" /> {info?.hoursShort ? `${info.openNow ? t("Open", "Ouvert") : t("Closed", "Fermé")} · ${info.hoursShort}` : t("Studio hours", "Horaires")}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#dedede]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-xs text-muted">
          <p>© {year ?? "2026"} Maviattar Clothing. {t("All rights reserved.", "Tous droits réservés.")}</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-terra">{t("Privacy", "Confidentialité")}</Link>
            <Link href="/terms" className="hover:text-terra">{t("Terms", "Conditions")}</Link>
            <Link href="/hygiene" className="hover:text-terra">{t("Care", "Entretien")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
