"use client"
import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { LanguageSwitch } from "@/components/sections/LanguageSwitch"
import { Link, usePathname } from "@/i18n/navigation"

// Sur l'accueil, trois entrées font défiler la page jusqu'à leur section
// (ancres historiques). Ailleurs, elles ouvrent directement la page complète.
const NAV = [
  { key: "about", href: "/#a-propos", section: "a-propos" },
  { key: "events", href: "/#evenements", section: "evenements" },
  { key: "spotlight", href: "/startup-spotlight", section: null },
  { key: "inAction", href: "/#en-action", section: "en-action" },
  { key: "stateOfBib", href: "/state_of_bib", section: null },
] as const

const FULL_PAGES: Partial<Record<(typeof NAV)[number]["key"], string>> = { about: "/about", events: "/evenements", inAction: "/en-action" }

/** Section de l'accueil actuellement à l'écran (pour souligner l'entrée du menu). */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === "undefined") return
    const els = NAV.flatMap((n) => (n.section ? [document.getElementById(n.section)] : [])).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: "-45% 0px -50% 0px" },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [enabled])
  return enabled ? active : null
}

/** En-tête du site public : menu principal, langues FR/EN/ES, abonnement. */
export function Header() {
  const t = useTranslations("Site.nav")
  const p = useTranslations("Pub")
  const pages = useTranslations("Site.pages.items")
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const burger = useRef<HTMLButtonElement>(null)

  const close = () => setOpen(false)
  const isHome = pathname === "/"
  const active = useActiveSection(isHome)

  const hrefOf = (item: (typeof NAV)[number]) => (isHome ? item.href : (FULL_PAGES[item.key] ?? item.href))
  const currentOf = (item: (typeof NAV)[number]) => {
    if (isHome) return item.section && active === item.section ? "location" : undefined
    const page = hrefOf(item)
    return pathname === page || pathname.startsWith(`${page}/`) ? "page" : undefined
  }

  // Menu mobile : fermeture par Échap, focus retenu dans l'en-tête, page figée.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = "hidden"
    const wide = window.matchMedia("(min-width: 1101px)")
    const onWide = () => wide.matches && setOpen(false)
    wide.addEventListener("change", onWide)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        burger.current?.focus()
        return
      }
      if (e.key !== "Tab" || !header.current) return
      const items = [...header.current.querySelectorAll<HTMLElement>("a[href], button")].filter((el) => el.offsetParent !== null || el.getClientRects().length > 0)
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => {
      root.style.overflow = previous
      wide.removeEventListener("change", onWide)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <header ref={header} className="ed-header">
      <div className="ed-header-inner">
        <Link href="/" className="ed-logo">
          Black <em>in</em> Blockchain
        </Link>

        <nav className="ed-nav" aria-label={t("main")}>
          {NAV.map((item) => (
            <Link key={item.key} href={hrefOf(item)} aria-current={currentOf(item)}>
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="ed-header-tools">
          <LanguageSwitch />
          <Link href="/#newsletter" className="ed-btn ed-btn-dark">
            {t("subscribe")}
          </Link>
        </div>

        <button
          ref={burger}
          type="button"
          className="ed-burger"
          aria-label={open ? t("close") : t("open")}
          aria-expanded={open}
          aria-controls="ed-mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d={open ? "M5 5 L15 15 M15 5 L5 15" : "M3 6 H17 M3 10 H17 M3 14 H17"} stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <nav id="ed-mobile-menu" className={`ed-mobile${open ? " open" : ""}`} aria-label={t("main")} hidden={!open}>
        {NAV.map((item) => (
          <Link key={item.key} href={hrefOf(item)} className="ed-mobile-link" onClick={close} aria-current={currentOf(item)}>
            {t(item.key)}
          </Link>
        ))}
        <div className="bx-mobile-more" role="group" aria-label={p("common.pages")}>
          {isHome && <Link href="/about" onClick={close}>{t("about")}</Link>}
          {isHome && <Link href="/evenements" onClick={close}>{t("events")}</Link>}
          {isHome && <Link href="/en-action" onClick={close}>{t("inAction")}</Link>}
          <Link href="/fondateurs" onClick={close}>{p("common.founders")}</Link>
          <Link href="/mission" onClick={close}>{pages("mission.title")}</Link>
          <Link href="/resources" onClick={close}>{pages("resources.title")}</Link>
          <Link href="/contact" onClick={close}>{pages("contact.title")}</Link>
        </div>
        <LanguageSwitch onSwitch={close} />
        <Link href="/#newsletter" className="ed-btn ed-btn-dark" onClick={close}>
          {t("subscribeLong")}
        </Link>
      </nav>
    </header>
  )
}
