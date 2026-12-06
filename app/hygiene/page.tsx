"use client";

import { SiteShell } from "../components/SiteShell";
import { useLanguage } from "../context/LanguageContext";

export default function HygienePage() {
  const { t } = useLanguage();
  return (
    <SiteShell>
      <main className="max-w-3xl mx-auto px-4 py-14">
        <h1 className="script-title text-5xl sm:text-7xl">{t("Care", "Entretien")}</h1>
        <div className="mt-6 space-y-4 text-muted leading-relaxed">
          <p>{t(
            "Cotton shirts can be washed cool and hung to dry. Silk and wool should be pressed with a cloth, or taken to a cleaner.",
            "Les chemises en coton se lavent à l'eau froide et se sèchent à plat ou sur cintre. La soie et la laine se repassent avec un linge, ou passent au pressing.",
          )}</p>
          <p>{t(
            "Fold knits rather than hanging them. Keep leather bags stuffed and out of direct sun.",
            "Pliez les tricots au lieu de les suspendre. Gardez les sacs en cuir gonflés et à l'abri du soleil direct.",
          )}</p>
          <p>{t(
            "If a piece arrives damaged, call +92 42 111 228 325 and we will replace it.",
            "Si une pièce arrive abîmée, appelez le +92 42 111 228 325 et nous la remplaçons.",
          )}</p>
        </div>
      </main>
    </SiteShell>
  );
}
