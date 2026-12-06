"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Leaf, ShieldCheck } from "lucide-react";
import { SiteShell } from "../components/SiteShell";
import { useCatalog } from "../context/CatalogContext";
import { useLanguage } from "../context/LanguageContext";

export default function AboutPage() {
  const { info } = useCatalog();
  const { t } = useLanguage();
  return (
    <SiteShell>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        <section className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-ink font-bold tracking-[0.16em] uppercase text-xs">{t("The studio", "L'atelier")}</p>
            <h1 className="script-title mt-2 text-4xl sm:text-6xl lg:text-7xl">{t("Cut clean. Worn daily.", "Coupé net. Porté chaque jour.")}</h1>
            <p className="text-muted mt-4 leading-relaxed">
              {t(
                "Maviattar Clothing makes ready-to-wear for everyday dressing: dresses, shirts, coats, and the pieces that finish a look.",
                "Maviattar Clothing fait le prêt-à-porter du quotidien : robes, chemises, manteaux et les pièces qui terminent une tenue.",
              )}
            </p>
            <div className="mt-8 grid grid-cols-3 gap-2 border-t border-[#dedede] pt-6 text-center sm:gap-4 sm:text-left">
              <div><p className="font-serif text-4xl text-ink">12</p><p className="text-xs text-muted">{t("Pieces in the edit", "Pièces de la sélection")}</p></div>
              <div><p className="font-serif text-4xl text-ink">5</p><p className="text-xs text-muted">{t("Categories", "Catégories")}</p></div>
              <div><p className="font-serif text-4xl text-ink">{info?.hoursShort ? info.hoursShort.replace(" — ", "–") : "—"}</p><p className="text-xs text-muted">{t("Studio hours", "Horaires")}</p></div>
            </div>
          </div>
          <div className="relative h-80 sm:h-[420px] rounded-[2rem] overflow-hidden border-4 border-white shadow-xl">
            <Image
              src="https://static.webx.pk/files/86988/Images/MS-catImg-01-86988-260925023927_w_960_h_1088.webp"
              alt={t("A Maviattar Clothing look", "Une tenue Maviattar Clothing")}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-5">
          {[
            { icon: Leaf, title: t("Cloth first", "Le tissu d'abord"), text: t("Cotton, silk, wool, and denim, chosen for how they wear after the first week.", "Coton, soie, laine et denim, choisis pour ce qu'ils deviennent après la première semaine.") },
            { icon: Clock, title: t("Studio hours", "Horaires d'atelier"), text: info?.hoursShort ? t(`The studio follows ${info.hoursShort} (${info.timezone}).`, `L'atelier suit ${info.hoursShort} (${info.timezone}).`) : t("Hours follow the studio schedule.", "Les horaires suivent le planning de l'atelier.") },
            { icon: ShieldCheck, title: t("Packed with care", "Emballé avec soin"), text: t("Each piece is checked, folded, and labeled before it leaves the studio.", "Chaque pièce est vérifiée, pliée et étiquetée avant de quitter l'atelier.") },
          ].map((item) => (
            <div key={item.title} className="bg-card rounded-3xl border border-[#dedede] p-6">
              <div className="w-11 h-11 rounded-2xl bg-sage-soft text-sage flex items-center justify-center mb-4">
                <item.icon className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl">{item.title}</h2>
              <p className="text-sm text-muted mt-2 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </section>

        <section className="rounded-[2rem] bg-ink text-cream p-8 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="font-script text-4xl text-white sm:text-5xl">{t("Start with one piece.", "Commencez par une pièce.")}</h2>
            <p className="text-cream/80 mt-2">{t("A shirt, a coat, or the full atelier set.", "Une chemise, un manteau, ou l'ensemble atelier.")}</p>
          </div>
          <Link href="/menu" className="bg-white text-ink font-bold px-6 py-3 rounded-full text-center">
            {t("Shop the edit", "Voir la collection")}
          </Link>
        </section>
      </main>
    </SiteShell>
  );
}
