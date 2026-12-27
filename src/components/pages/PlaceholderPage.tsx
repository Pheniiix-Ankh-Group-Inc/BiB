import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Arrow } from "@/components/editorial/Arrow"
import { PageOpen, at } from "@/components/editorial/layout"

export const PLACEHOLDER_PAGES = ["about", "mission", "membership", "resources", "press", "contact"] as const
export type PlaceholderKey = (typeof PLACEHOLDER_PAGES)[number]

/**
 * Métadonnées d'une page en préparation : titre réel, mais page exclue de
 * l'indexation tant que son contenu n'est pas publié.
 */
export async function placeholderMetadata(locale: string, page: PlaceholderKey): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Site.pages" })
  return { title: t(`items.${page}.title`), description: t(`items.${page}.lede`), robots: { index: false, follow: true } }
}

/**
 * Page dont le programme n'est pas encore défini : ce qui existe réellement
 * pour participer, et une mention claire de ce qui n'existe pas. Aucune
 * inscription ni adhésion n'est simulée.
 */
export async function PlaceholderPage({ locale, page }: { locale: string; page: PlaceholderKey }) {
  setRequestLocale(locale)
  const [t, m, nav, footer] = await Promise.all([
    getTranslations({ locale, namespace: "Site.pages" }),
    getTranslations({ locale, namespace: "Pub.membership" }),
    getTranslations({ locale, namespace: "Site.nav" }),
    getTranslations({ locale, namespace: "Site.footer" }),
  ])
  const ways = [
    { href: "/evenements", title: nav("events"), text: m("eventsText") },
    { href: "/#newsletter", title: footer("newsletter"), text: m("newsletterText") },
    { href: "/contact", title: t("items.contact.title"), text: m("contactText") },
  ]

  return (
    <main>
      <PageOpen title={t(`items.${page}.title`)} lede={t(`items.${page}.lede`)}>
        <p className="bx-note">{m("note")}</p>
      </PageOpen>
      <section className="bx-paper bx-wrap bx-sec bx-grid" aria-labelledby="ways">
        <h2 id="ways" className="bx-h2 bx-h2-md" style={at("1 / span 4")} dangerouslySetInnerHTML={{ __html: m.raw("waysTitle") as string }} />
        <ul className="bx-rows" style={at("6 / span 7")}>
          {ways.map((w) => (
            <li key={w.href}>
              <Link href={w.href} className="bx-row">
                <h3 className="bx-h3">{w.title}</h3>
                <span className="bx-body">{w.text}</span>
                <span className="bx-link" aria-hidden="true"><Arrow /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
