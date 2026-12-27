import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { EditorialImage } from "@/components/ui/EditorialImage"
import { Arrow } from "@/components/editorial/Arrow"
import { PageOpen, at } from "@/components/editorial/layout"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const p = await getTranslations({ locale, namespace: "Site.pages" })
  const t = await getTranslations({ locale, namespace: "Institutional.resources" })
  return { title: p("items.resources.title"), description: t("intro") }
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "Institutional.resources" })
  const x = await getTranslations({ locale, namespace: "Pub.resources" })
  const items = [
    { k: "state", href: "/state_of_bib", image: "sob" },
    { k: "sources", href: "/data-sources", image: null },
    { k: "people", href: "/fondateurs", image: null },
    { k: "events", href: "/evenements", image: "events" },
  ] as const

  return (
    <main>
      <PageOpen title={x.raw("title") as string} lede={t("intro")} />
      <section className="bx-paper bx-wrap bx-sec" aria-labelledby="resources-explore">
        <div className="bx-grid" style={{ marginBottom: "clamp(32px, 4vw, 64px)", alignItems: "end" }}>
          <h2 id="resources-explore" className="bx-h2 bx-h2-md" style={at("1 / span 6")}>{t("exploreTitle")}</h2>
          <p className="bx-body" style={at("8 / span 5")}>{t("exploreText")}</p>
        </div>
        <div className="bx-index">
          {items.map((i) => (
            <Link key={i.k} href={i.href} className={i.image ? "bx-index-item has-media" : "bx-index-item"}>
              {i.image && <span className="bx-zoom bx-index-media"><EditorialImage name={i.image} locale={locale} ratio="fill" sizes="(max-width: 900px) 100vw, 58vw" /></span>}
              <span className="bx-index-text">
                <h3 className="bx-h2 bx-h2-md">{t(`${i.k}Title`)}</h3>
                <span className="bx-body">{t(`${i.k}Text`)}</span>
                <span className="bx-link">{t("openResource")} <Arrow /></span>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="bx-stone bx-wrap bx-sec bx-grid" style={{ alignItems: "end" }} aria-labelledby="resources-future">
        <h2 id="resources-future" className="bx-h2 bx-h2-md" style={at("1 / span 6")}>{t("futureTitle")}</h2>
        <div className="bx-stack" style={at("8 / span 5")}>
          <p className="bx-body">{t("futureText")}</p>
          <Link className="ed-btn ed-btn-line" href="/#newsletter">{t("newsletterLink")}</Link>
        </div>
      </section>
    </main>
  )
}
