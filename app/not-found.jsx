"use client";

import Link from "next/link";
import { ArrowLeft, BarChart3, Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SurfaceReveal } from "@/components/ui/motion-primitives";
import { useTranslation } from "@/components/LanguageProvider";

/**
 * Custom Harvest & Earth 404 page translated across en / hi / pa.
 */
export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <section className="max-w-7xl mx-auto w-full px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex items-center justify-center">
      <SurfaceReveal className="w-full max-w-xl">
        <Card variant="elevated" className="items-center text-center py-gutter-xl gap-gutter-md">
          <span className="w-14 h-14 rounded-2xl bg-forest-green text-harvest-gold flex items-center justify-center shadow-md shrink-0">
            <Sprout className="w-7 h-7" aria-hidden="true" />
          </span>

          <Badge variant="tertiary" className="font-mono">
            {t("errors.notFoundTag")}
          </Badge>

          <h1 className="font-headline text-display-md-mobile md:text-display-md text-forest-green text-balance">
            {t("errors.notFoundTitle")}
          </h1>

          <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
            {t("errors.notFoundDesc")}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs">
            <Link href="/" className={buttonVariants({ variant: "harvest", size: "pill" })}>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t("errors.goHome")}</span>
            </Link>

            <Link
              href="/overview"
              className={buttonVariants({ variant: "creamOutline", size: "pill" })}
            >
              <BarChart3 className="w-4 h-4 text-forest-green" aria-hidden="true" />
              <span>{t("errors.goOverview")}</span>
            </Link>
          </div>
        </Card>
      </SurfaceReveal>
    </section>
  );
}
