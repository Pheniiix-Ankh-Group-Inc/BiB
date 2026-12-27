import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Arrow } from "@/components/editorial/Arrow"
import { PageOpen, at } from "@/components/editorial/layout"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const p = await getTranslations({ locale, namespace: "Site.pages" })
  const t = await getTranslations({ locale, namespace: "Institutional.press" })
  return { title: p("items.press.title"), description: t("intro") }
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "Institutional.press" })
  const p = await getTranslations({ locale, namespace: "Site.pages" })
  const x = await getTranslations({ locale, namespace: "Pub.press" })
  const topics = [
    { k: "stories", href: "/startup-spotlight", label: x("goStories") },
    { k: "events", href: "/evenements", label: x("goEvents") },
    { k: "data", href: "/state_of_bib", label: x("goData") },
  ] as const

  return (
    <main>
      <PageOpen title={p("items.press.title")} lede={t("intro")} />
      <section className="bx-paper bx-wrap bx-sec bx-grid" aria-labelledby="press-intro">
        <h2 id="press-intro" className="bx-h3" style={at("1 / span 3")}>{t("overviewTitle")}</h2>
        <p className="bx-statement" style={at("4 / span 9")}>{t("overviewText")}</p>
      </section>
      <section className="bx-wrap bx-sec bx-grid" aria-labelledby="press-topics">
        <h2 id="press-topics" className="bx-h2 bx-h2-md" style={at("1 / span 4")}>{x("topics")}</h2>
        <ul className="bx-rows" style={at("5 / span 8")}>
          {topics.map((y) => (
            <li key={y.k} className="bx-row">
              <h3 className="bx-h3">{t(`${y.k}Title`)}</h3>
              <p className="bx-body">{t(`${y.k}Text`)}</p>
              <Link href={y.href} className="bx-link">{y.label} <Arrow /></Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="bx-stone bx-wrap bx-sec bx-grid" aria-labelledby="press-contact">
        <div className="bx-stack" style={at("1 / span 7")}>
          <h2 id="press-contact" className="bx-h2">{t("contactTitle")}</h2>
          <p className="bx-lede">{t("contactText")}</p>
          <div className="bx-actions">
            <a className="ed-btn ed-btn-dark" href="mailto:contact@anbachain.org?subject=BIB%20-%20Press">{t("emailLink")}</a>
            <Link className="bx-link" href="/contact">{t("contactLink")} <Arrow /></Link>
          </div>
          <p className="bx-body">contact@anbachain.org</p>
        </div>
        <div className="bx-stack" style={at("9 / span 4")}>
          <h2 className="bx-h3">{x("kit")}</h2>
          <p className="bx-note">{t("assetsNote")}</p>
        </div>
      </section>
    </main>
  )
}
