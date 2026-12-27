import type { Metadata } from "next"
import Image from "next/image"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { FOUNDERS } from "@/components/about/FounderProfile"
import { Arrow } from "@/components/editorial/Arrow"
import { at } from "@/components/editorial/layout"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Pub" })
  return { title: t("common.founders"), description: t("founders.metaDescription") }
}

/**
 * Fondateurs : page dédiée, rétablie à la place de l'ancienne redirection vers
 * /about#fondateurs. L'ancre reste sur /about, qui en garde un aperçu.
 */
export default async function FoundersPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, about, mission, a, pages] = await Promise.all([
    getTranslations({ locale, namespace: "Pub.founders" }),
    getTranslations({ locale, namespace: "Institutional.about" }),
    getTranslations({ locale, namespace: "Institutional.mission" }),
    getTranslations({ locale, namespace: "Site.about" }),
    getTranslations({ locale, namespace: "Site.pages" }),
  ])
  const founders = await Promise.all(
    FOUNDERS.map(async (f) => {
      const ft = await getTranslations({ locale, namespace: f.ns })
      return { ...f, name: ft("name"), role: ft("role"), intro: ft("bio.p1") }
    }),
  )

  return (
    <main>
      <section className="bx-duo" aria-labelledby="founders-title">
        <div className="bx-split-text">
          <h1 id="founders-title" className="bx-h1 bx-h1-md" dangerouslySetInnerHTML={{ __html: t.raw("title") as string }} />
          <p className="bx-lede">{t("lede")}</p>
        </div>
        {founders.map((f) => (
          <div key={f.slug} className="bx-duo-photo">
            <Image src={f.image} alt={f.name} fill priority sizes="(max-width: 900px) 50vw, 28vw" />
          </div>
        ))}
      </section>

      <section className="bx-wrap bx-sec bx-grid" aria-labelledby="founders-vision">
        <h2 id="founders-vision" className="bx-h3" style={at("1 / span 3")}>{t("visionTitle")}</h2>
        <div className="bx-stack" style={at("4 / span 9")}>
          <p className="bx-statement">{mission("intro")}</p>
          <p className="bx-body">{about("approachText")}</p>
        </div>
      </section>

      {founders.map((f, i) => (
        <section key={f.slug} className={`bx-split bx-split-portrait bx-split-tall${i % 2 ? " bx-split-flip" : " bx-stone"}`} aria-labelledby={`founder-${f.slug}`}>
          <div className="bx-split-media">
            <Image src={f.image} alt={f.name} fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: "cover", objectPosition: "center 22%" }} />
          </div>
          <div className="bx-split-text">
            <h2 id={`founder-${f.slug}`} className="bx-h2">{f.name}</h2>
            <p className="bx-h3">{f.role}</p>
            <p className="bx-body">{f.intro}</p>
            <div className="bx-actions">
              <Link href={`/fondateurs/${f.slug}`} className="ed-btn ed-btn-dark"><span>{t("discover")}<span className="sr-only"> : {f.name}</span></span> <Arrow /></Link>
              <a href={f.linkedin} target="_blank" rel="noopener noreferrer" className="bx-link" aria-label={a("linkedinOf", { name: f.name })}>{a("linkedin")} ↗</a>
            </div>
          </div>
        </section>
      ))}

      <section className="bx-paper bx-wrap bx-sec" aria-labelledby="founders-axes">
        <h2 id="founders-axes" className="bx-h2 bx-h2-md" style={{ marginBottom: "clamp(28px, 3vw, 52px)" }}>{t("axesTitle")}</h2>
        <div className="bx-pillars">
          {(["meet", "learn", "observe"] as const).map((k) => (
            <article key={k}>
              <h3 className="bx-h3">{about(`${k}Title`)}</h3>
              <p className="bx-body">{about(`${k}Text`)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bx-wrap bx-sec bx-grid" style={{ alignItems: "end" }} aria-labelledby="founders-next">
        <h2 id="founders-next" className="bx-h2" style={at("1 / span 7")}>{a("ctaTitle")}</h2>
        <div className="bx-actions" style={at("8 / span 5")}>
          <Link href="/evenements" className="ed-btn ed-btn-dark">{a("ctaEvents")} <Arrow /></Link>
          <Link href="/mission" className="bx-link">{about("missionLink")}</Link>
          <Link href="/contact" className="bx-link">{pages("items.contact.title")}</Link>
        </div>
      </section>
    </main>
  )
}
