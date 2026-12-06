"use client";

import Image from "next/image";
import { Box } from "lucide-react";
import { useTranslation } from "@/components/LanguageProvider";

/**
 * Static placeholder & low-power / reduced-motion fallback for the 3D hero stage.
 */
export function HeroStageFallback() {
  const { t } = useTranslation();

  return (
    <div className="relative w-full h-full min-h-80 md:min-h-96 flex flex-col items-center justify-center p-gutter-lg text-center">
      <div className="gold-glow absolute inset-0 pointer-events-none" />
      <Image
        src="/images/hero-globe-fallback.svg"
        alt={t("common.freshFromFieldAlt")}
        width={384}
        height={256}
        priority
        className="w-full max-w-sm h-64 object-contain relative z-10 select-none"
      />
      <div className="relative z-10 flex flex-col items-center gap-1 mt-1">
        <p className="font-title text-title-md text-on-forest-green inline-flex items-center justify-center flex-wrap gap-1.5">
          <Box className="w-4 h-4 text-harvest-gold shrink-0" aria-hidden="true" />
          <span>{t("common.freshFromFieldTitle")}</span>
        </p>
        <p className="font-label text-label-sm text-dark-on-surface-variant max-w-xs">
          {t("common.freshFromFieldSub")}
        </p>
      </div>
    </div>
  );
}
