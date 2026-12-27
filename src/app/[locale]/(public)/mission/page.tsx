import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { EditorialImage, visualCaption } from "@/components/ui/EditorialImage"
import { firstVisual } from "@/lib/editorial/visuals"
import { Arrow } from "@/components/editorial/Arrow"
import { at } from "@/components/editorial/layout"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const p = await getTranslations({ locale, namespace: "Site.pages" })
  const t = await getTranslations({ locale, namespace: "Institutional.mission" })
  return { title: p("items.mission.title"), description: t("intro") }
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "Institutional.mission" })
  const p = await getTranslations({ locale, namespace: "Site.pages" })
  const x = await getTranslations({ locale, namespace: "Pub.mission" })
  const image = firstVisual("missionPage", "events")!
  const pillars = [
    { k: "connect", href: "/evenements", label: x("actConnect") },
    { k: "share", href: "/resources", label: x("actShare") },
    { k: "highlight", href: "/startup-spotlight", label: x("actHighlight") },
  ] as const

  return (
    <main>
      <section className="bx-split" aria-labelledby="mission-title">
        <div className="bx-split-text">
          <p className="bx-eyebrow">{t("eyebrow")}</p>
          <h1 id="mission-title" className="bx-h1">{p("items.mission.title")}</h1>
        </div>
        <div className="bx-split-media">
          <EditorialImage name={image} locale={locale} ratio="fill" sizes="(max-width: 900px) 100vw, 50vw" priority />
          <p className="bx-split-cap">{await visualCaption(image, locale)}</p>
        </div>
      </section>

      <section className="bx-wrap bx-sec bx-grid">
        <p className="bx-statement" style={at("3 / span 9")}>{t("intro")}</p>
      </section>

      <section className="bx-paper bx-wrap bx-sec" aria-labelledby="mission-pillars">
        <h2 id="mission-pillars" className="bx-h2" style={{ marginBottom: "clamp(32px, 4vw, 72px)" }}>{t("pillarsTitle")}</h2>
        <div className="bx-steps">
          {pillars.map((y) => (
            <article key={y.k} className="bx-grid">
              <h3 className="bx-h2 bx-h2-md" style={at("1 / span 5", "1 / span 3")}>{t(`${y.k}Title`)}</h3>
              <div className="bx-stack" style={at("7 / span 6", "4 / span 3")}>
                <p className="bx-lede">{t(`${y.k}Text`)}</p>
                <Link href={y.href} className="bx-link">{y.label} <Arrow /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bx-split bx-stone" aria-labelledby="mission-method">
        <div className="bx-split-media"><EditorialImage name="sob" locale={locale} ratio="fill" sizes="(max-width: 900px) 100vw, 50vw" /></div>
        <div className="bx-split-text">
          <h2 id="mission-method" className="bx-h2 bx-h2-md">{t("methodTitle")}</h2>
          <p className="bx-lede">{t("methodText")}</p>
          <Link href="/data-sources" className="bx-link">{t("sourcesLink")} <Arrow /></Link>
        </div>
      </section>

      <section className="bx-wrap bx-sec bx-grid" style={{ alignItems: "end" }} aria-labelledby="mission-next">
        <h2 id="mission-next" className="bx-h2" style={at("1 / span 7")} dangerouslySetInnerHTML={{ __html: x.raw("nextTitle") as string }} />
        <div className="bx-stack" style={at("8 / span 5")}>
          <p className="bx-body">{x("nextText")}</p>
          <div className="bx-actions">
            <Link className="ed-btn ed-btn-dark" href="/evenements">{t("eventsLink")} <Arrow /></Link>
            <Link className="bx-link" href="/state_of_bib">State of BIB</Link>
            <Link className="bx-link" href="/contact">{p("items.contact.title")}</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
