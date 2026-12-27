"use client"

import type { MouseEvent } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link, usePathname, useRouter } from "@/i18n/navigation"
import { routing, type Locale } from "@/i18n/routing"

/**
 * Langues EN / FR / ES. Le lien garde le chemin ; au clic, les paramètres
 * (version, filtres, mois) et l'ancre de l'adresse courante sont conservés.
 */
export function LanguageSwitch({ onSwitch }: { onSwitch?: () => void }) {
  const t = useTranslations("Site.nav")
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()

  const keepAddress = (e: MouseEvent<HTMLAnchorElement>, next: Locale) => {
    onSwitch?.()
    const { search, hash } = window.location
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || (!search && !hash)) return
    e.preventDefault()
    router.push(`${pathname}${search}${hash}`, { locale: next })
  }

  return (
    <div className="ed-lang" role="group" aria-label={t("language")}>
      {routing.locales.map((l) => (
        <Link key={l} href={pathname} locale={l} aria-current={l === locale ? "true" : undefined} hrefLang={l} lang={l} onClick={(e) => keepAddress(e, l)}>
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  )
}
