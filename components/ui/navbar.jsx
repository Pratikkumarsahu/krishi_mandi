"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, LogOut, Menu, Sprout, User, X } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useTranslation } from "@/components/LanguageProvider";

const NAV_LINKS = [
  { href: "/overview", key: "navbar.liveMandis" },
  { href: "/dashboard", key: "navbar.dashboard" },
  { href: "/trends", key: "navbar.trends" },
  { href: "/insights", key: "navbar.insights" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isAuthPage = pathname === "/auth" || pathname.startsWith("/auth/");

  // Fetch the current authenticated user from GET /api/auth/me
  const loadCurrentUser = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      if (!response.ok) {
        setUser(null);
        return;
      }
      const data = await response.json();
      setUser(data?.user || null);
    } catch {
      setUser(null);
    }
  }, []);

  // Refresh session state on route change or auth state events
  useEffect(() => {
    let active = true;
    const syncSession = async () => {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (!active) return;
        if (!response.ok) {
          setUser(null);
          return;
        }
        const data = await response.json();
        if (active) setUser(data?.user || null);
      } catch {
        if (active) setUser(null);
      }
    };

    syncSession();
    window.addEventListener("krishi-auth-changed", loadCurrentUser);
    return () => {
      active = false;
      window.removeEventListener("krishi-auth-changed", loadCurrentUser);
    };
  }, [pathname, loadCurrentUser]);

  // Sign out via POST /api/auth/logout
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setMobileOpen(false);
      window.dispatchEvent(new Event("krishi-auth-changed"));
      router.push("/auth");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-forest-green/95 backdrop-blur-md border-b border-dark-outline-variant/60">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-sm md:py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm md:gap-gutter-md">
        <Link
          href="/"
          className="flex items-center gap-gutter-sm group min-w-0"
          onClick={() => setMobileOpen(false)}
        >
          <span className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-harvest-gold text-on-harvest-gold flex items-center justify-center shadow-sm transition-transform duration-state-change ease-state-change group-hover:scale-105 shrink-0">
            <Sprout className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col min-w-0">
            <span className="font-headline text-title-md md:text-title-lg text-on-forest-green leading-tight">
              {t("common.brandName")}
            </span>
            <span className="font-label text-label-sm text-dark-on-surface-variant hidden sm:block">
              {t("common.brandTagline")}
            </span>
          </span>
        </Link>

        <nav
          className="hidden md:flex flex-wrap items-center justify-center gap-gutter-md lg:gap-gutter-xl"
          aria-label={t("navbar.primaryAria")}
        >
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`font-label text-label-lg pb-1 transition-colors duration-state-change ease-state-change ${
                  isActive
                    ? "text-harvest-gold border-b-2 border-harvest-gold"
                    : "text-on-forest-green/85 hover:text-harvest-gold"
                }`}
              >
                {t(link.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm">
          <LanguageSwitcher variant="dropdown" className="sm:hidden" />
          <LanguageSwitcher variant="segmented" className="hidden sm:inline-flex" />

          {user ? (
            <div className="flex items-center gap-gutter-sm">
              <span className="hidden xl:inline-flex items-center gap-gutter-xs px-3.5 py-2 rounded-full bg-forest-surface-glass text-on-forest-green border border-dark-outline-variant font-label text-label-lg">
                <User className="w-4 h-4 text-harvest-gold shrink-0" aria-hidden="true" />
                <span className="max-w-36 truncate">{user.name}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex items-center justify-center gap-gutter-xs px-3.5 sm:px-gutter-lg py-2 rounded-full bg-harvest-gold text-on-harvest-gold font-label text-label-sm sm:text-label-lg shadow-md transition-transform duration-state-change ease-state-change hover:-translate-y-0.5 disabled:opacity-60"
              >
                <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isLoggingOut ? t("navbar.loggingOut") : t("navbar.logout")}</span>
              </button>
            </div>
          ) : isAuthPage ? (
            <Link
              href="/overview"
              className="inline-flex items-center justify-center gap-gutter-xs px-3 sm:px-gutter-lg py-2 rounded-full bg-forest-surface-glass text-on-forest-green border border-harvest-gold/40 font-label text-label-sm sm:text-label-lg hover:border-harvest-gold transition-colors duration-state-change"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t("navbar.backToMandis")}</span>
            </Link>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center justify-center gap-gutter-xs px-3.5 sm:px-gutter-lg py-2 rounded-full bg-harvest-gold text-on-harvest-gold font-label text-label-sm sm:text-label-lg shadow-md transition-transform duration-state-change ease-state-change hover:-translate-y-0.5"
            >
              <User className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t("navbar.login")}</span>
            </Link>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? t("navbar.closeMenu") : t("navbar.openMenu")}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-forest-surface-glass text-on-forest-green border border-dark-outline-variant transition-colors duration-state-change hover:border-harvest-gold shrink-0"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden md:hidden border-t border-dark-outline-variant/50 bg-forest-green"
          >
            <nav
              className="px-gutter-md pb-gutter-md pt-gutter-sm flex flex-col gap-gutter-sm"
              aria-label={t("navbar.mobileAria")}
            >
              {user && (
                <div className="px-gutter-md py-2 rounded-lg bg-forest-surface-glass/60 text-harvest-gold font-label text-label-sm flex items-center gap-gutter-xs">
                  <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t("navbar.signedInAs", { name: user.name })}</span>
                </div>
              )}
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-gutter-md py-2 rounded-lg font-label text-label-lg transition-colors duration-state-change ${
                      isActive
                        ? "bg-forest-surface-glass text-harvest-gold"
                        : "text-on-forest-green hover:bg-forest-surface-glass/70"
                    }`}
                  >
                    {t(link.key)}
                  </Link>
                );
              })}

              <div className="pt-gutter-xs border-t border-dark-outline-variant/40 flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-dark-on-surface-variant px-1">
                  {t("common.languageLabel")}
                </span>
                <LanguageSwitcher variant="segmented" showNativeNames className="w-full" />
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
