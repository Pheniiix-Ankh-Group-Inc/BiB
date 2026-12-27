import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Arrow } from "@/components/editorial/Arrow"
import { PageOpen, at } from "@/components/editorial/layout"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const p = await getTranslations({ locale, namespace: "Site.pages" })
  const t = await getTranslations({ locale, namespace: "Institutional.contact" })
  return { title: p("items.contact.title"), description: t("intro") }
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "Institutional.contact" })
  const p = await getTranslations({ locale, namespace: "Site.pages" })
  const channels = [
    { k: "general", subject: "General" },
    { k: "partners", subject: "Partnership" },
    { k: "events", subject: "Events" },
    { k: "press", subject: "Press" },
  ] as const

  return (
    <main>
      <PageOpen title={p("items.contact.title")} lede={t("intro")} />
      <section className="bx-paper bx-wrap bx-sec bx-grid" aria-labelledby="contact-channels">
        <div className="bx-stack" style={at("1 / span 4")}>
          <h2 id="contact-channels" className="bx-h2 bx-h2-md">{t("channelsTitle")}</h2>
          <p className="bx-body">{t("channelsText")}</p>
        </div>
        <ul className="bx-rows" style={at("6 / span 7")}>
          {channels.map((c) => (
            <li key={c.k} className="bx-row">
              <h3 className="bx-h3">{t(`${c.k}Title`)}</h3>
              <p className="bx-body">{t(`${c.k}Text`)}</p>
              <a className="bx-link" href={`mailto:contact@anbachain.org?subject=BIB%20-%20${c.subject}`}><span>{t("writeLink")}<span className="sr-only"> : {t(`${c.k}Title`)}</span></span> <Arrow /></a>
            </li>
          ))}
        </ul>
      </section>
      <section className="bx-wrap bx-sec bx-grid" aria-labelledby="contact-direct">
        <h2 id="contact-direct" className="bx-h3" style={at("1 / span 4")}>{t("directTitle")}</h2>
        <div className="bx-stack" style={at("6 / span 7")}>
          <a className="bx-mail" href="mailto:contact@anbachain.org">contact@anbachain.org</a>
          <p className="bx-body">{t("privacyNote")}</p>
          <div className="bx-actions">
            <Link className="bx-link" href="/evenements">{t("eventsLink")}</Link>
            <Link className="bx-link" href="/privacy">{t("privacyLink")}</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
