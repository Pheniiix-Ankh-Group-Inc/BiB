import type { Metadata } from "next"
import Image from "next/image"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { EditorialImage, hasVisual, visualCaption } from "@/components/ui/EditorialImage"
import { FOUNDERS } from "@/components/about/FounderProfile"
import { Arrow } from "@/components/editorial/Arrow"
import { PageOpen, at } from "@/components/editorial/layout"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const a = await getTranslations({ locale, namespace: "Site.about" })
  const t = await getTranslations({ locale, namespace: "Institutional.about" })
  // « À propos » seul : le gabarit ajoute déjà « | Black in Blockchain ».
  return { title: a("eyebrow"), description: t("intro") }
}

/**
 * À propos : présentation, prémisse (manifeste), démarche, activités et
 * aperçu des fondateurs (ancre #fondateurs, page détaillée : /fondateurs).
 */
export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "Institutional.about" })
  const p = await getTranslations({ locale, namespace: "Site.pages" })
  const a = await getTranslations({ locale, namespace: "Site.about" })
  const m = await getTranslations({ locale, namespace: "Manifesto" })
  const founders = await Promise.all(
    FOUNDERS.map(async (f) => {
      const ft = await getTranslations({ locale, namespace: f.ns })
      return { ...f, name: ft("name"), role: ft("role") }
    }),
  )
  const x = await getTranslations({ locale, namespace: "Pub.about" })
  const activities = [
    { href: "/evenements", title: t("meetTitle"), text: t("meetText") },
    { href: "/resources", title: t("learnTitle"), text: t("learnText") },
    { href: "/state_of_bib", title: t("observeTitle"), text: t("observeText") },
    { href: "/startup-spotlight", title: x("spotlightTitle"), text: x("spotlightText") },
  ]

  return (
    <main>
      <PageOpen title={x.raw("title") as string} lede={t("intro")} />
      {hasVisual("about") && (
        <figure className="bx-fig">
          <EditorialImage name="about" locale={locale} ratio="pano" sizes="100vw" priority />
          <figcaption className="bx-wrap">{await visualCaption("about", locale)}</figcaption>
        </figure>
      )}

      <section className="bx-wrap bx-sec bx-grid" aria-labelledby="about-premise">
        <h2 id="about-premise" className="bx-h3" style={at("1 / span 3")}>{a("premiseTitle")}</h2>
        <div className="bx-stack" style={at("4 / span 9")}>
          <p className="bx-statement" dangerouslySetInnerHTML={{ __html: m.raw("quote") as string }} />
          <div className="ed-prose" style={{ marginTop: "1rem" }}>
            <p dangerouslySetInnerHTML={{ __html: m.raw("body1") as string }} />
            <p dangerouslySetInnerHTML={{ __html: m.raw("body2") as string }} />
          </div>
        </div>
      </section>

      <section className="bx-split bx-split-flip bx-stone" aria-labelledby="about-approach">
        <div className="bx-split-media">
          <EditorialImage name="home" locale={locale} ratio="fill" sizes="(max-width: 900px) 100vw, 50vw" />
          <p className="bx-split-cap">{await visualCaption("home", locale)}</p>
        </div>
        <div className="bx-split-text">
          <h2 id="about-approach" className="bx-h2 bx-h2-md">{t("approachTitle")}</h2>
          <p className="bx-lede">{t("approachText")}</p>
          <Link href="/mission" className="bx-link">{t("missionLink")} <Arrow /></Link>
        </div>
      </section>

      <section className="bx-wrap bx-sec bx-grid" aria-labelledby="about-activities">
        <h2 id="about-activities" className="bx-h2 bx-h2-md" style={at("1 / span 4")}>{t("activitiesTitle")}</h2>
        <ul className="bx-rows" style={at("5 / span 8")}>
          {activities.map((y) => (
            <li key={y.href}>
              <Link href={y.href} className="bx-row">
                <h3 className="bx-h3">{y.title}</h3>
                <span className="bx-body">{y.text}</span>
                <span className="bx-link" aria-hidden="true"><Arrow /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="fondateurs" aria-labelledby="about-founders">
        <div className="bx-wrap bx-grid" style={{ alignItems: "end", paddingBottom: "clamp(32px, 4vw, 72px)" }}>
          <h2 id="about-founders" className="bx-h2" style={at("1 / span 7")}>{a("foundersTitle")}</h2>
          <div style={at("9 / span 4")}><Link href="/fondateurs" className="bx-link">{t("foundersLink")} <Arrow /></Link></div>
        </div>
        <div className="bx-portraits">
          {founders.map((f) => (
            <article key={f.slug} className="bx-portrait">
              <Image src={f.image} alt={f.name} fill sizes="(max-width: 767px) 100vw, 50vw" />
              <div className="bx-portrait-cap">
                <h3 className="bx-h2 bx-h2-md">{f.name}</h3>
                <p>{f.role}</p>
                <div className="bx-actions">
                  <Link href={`/fondateurs/${f.slug}`} className="bx-link"><span>{a("readProfile")}<span className="sr-only"> : {f.name}</span></span> <Arrow /></Link>
                  <a href={f.linkedin} target="_blank" rel="noopener noreferrer" className="bx-link" aria-label={a("linkedinOf", { name: f.name })}>{a("linkedin")} ↗</a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bx-wrap bx-sec bx-grid" style={{ alignItems: "end" }} aria-labelledby="about-next">
        <h2 id="about-next" className="bx-h2" style={at("1 / span 7")}>{t("missionCta")}</h2>
        <div className="bx-actions" style={at("8 / span 5")}>
          <Link href="/mission" className="ed-btn ed-btn-dark">{t("missionLink")} <Arrow /></Link>
          <Link href="/evenements" className="bx-link">{a("ctaEvents")}</Link>
          <Link href="/contact" className="bx-link">{p("items.contact.title")}</Link>
        </div>
      </section>
    </main>
  )
}
