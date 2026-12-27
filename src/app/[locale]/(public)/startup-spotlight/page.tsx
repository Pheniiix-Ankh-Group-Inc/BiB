import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { getPublishedEvents } from "@/lib/events/queries"
import { eventText } from "@/lib/events/text"
import { normalizeLumaUrl } from "@/lib/luma"
import { formatSpotlightDate, selectSpotlightEvent } from "@/lib/events/spotlight"
import { getSpotlightProfiles } from "@/lib/spotlight/profiles"
import { firstVisual } from "@/lib/editorial/visuals"
import { EditorialImage, visualCaption } from "@/components/ui/EditorialImage"
import { Arrow } from "@/components/editorial/Arrow"
import { at } from "@/components/editorial/layout"
import { SpotlightExplorer } from "@/components/spotlight/SpotlightExplorer"
import { SpotlightFeatured } from "@/components/spotlight/SpotlightFeatured"
import { SpotlightThemes } from "@/components/spotlight/SpotlightThemes"
import Image from "next/image"

export const revalidate = 300

type Props = { params: Promise<{ locale: string }> }

const PILLARS = ["p1", "p2", "p3"] as const
const REASONS = ["visibility", "voice", "experience"] as const

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Spotlight.meta" })
  return {
    title: t("title"),
    description: t("description"),
    openGraph: { title: t("title"), description: t("description"), type: "website" },
    // Aucun portrait publié : page exclue de l'indexation, comme avant la refonte.
    robots: { index: false, follow: false },
  }
}

/**
 * Startup Spotlight : couverture, portrait vedette, raisons d'être, idées en
 * réseau, galerie, récits, Founder Story Live et newsletter. Sans profil
 * publié, chaque section montre un état d'attente réel. Aucun montant, nulle part.
 */
export default async function StartupSpotlightPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, p, c, e] = await Promise.all([
    getTranslations({ locale, namespace: "Spotlight" }),
    getTranslations({ locale, namespace: "Pub.spotlight" }),
    getTranslations({ locale, namespace: "Pub.home" }),
    getTranslations({ locale, namespace: "Events" }),
  ])
  const [{ events }, { profiles, fixture }] = await Promise.all([getPublishedEvents(), getSpotlightProfiles()])
  const spotlightEvent = selectSpotlightEvent(events, locale)
  const eventDate = spotlightEvent ? formatSpotlightDate(spotlightEvent, locale) : null
  const luma = spotlightEvent ? normalizeLumaUrl(spotlightEvent.luma_url) : null
  const cover = profiles.find((x) => x.media)?.media ?? null
  const visual = firstVisual("spotlight", "about")

  return (
    <main>
      {fixture && <p className="bx-fixture" role="note">{p("fixture")}</p>}

      {/* 1. Couverture */}
      <section className="bx-split bx-dark bx-split-tall" aria-labelledby="sp-hero">
        <div className="bx-split-text">
          <p className="bx-eyebrow">{t("hero.title")} {t("hero.titleEm")}</p>
          <h1 id="sp-hero" className="bx-h1" dangerouslySetInnerHTML={{ __html: p.raw("title") as string }} />
          <p className="bx-lede">{t("hero.lede")}</p>
          <div className="bx-actions">
            <a className="ed-btn bx-btn-light" href="#featured">{p("ctaBuilders")} <Arrow /></a>
            <a className="ed-btn bx-btn-ghost" href="#live">{p("ctaLive")}</a>
          </div>
        </div>
        <div className="bx-split-media">
          {cover ? (
            <Image src={cover.src} alt={cover.alt} fill priority sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: "cover" }} />
          ) : (
            visual && (
              <>
                <EditorialImage name={visual} locale={locale} ratio="fill" sizes="(max-width: 900px) 100vw, 50vw" priority />
                <p className="bx-split-cap">{await visualCaption(visual, locale)}</p>
              </>
            )
          )}
        </div>
      </section>

      {/* 2. Les bâtisseurs */}
      {profiles.length > 0 ? (
        <SpotlightFeatured profiles={profiles.slice(0, 4)} />
      ) : (
        <section id="featured" className="bx-wrap bx-sec bx-grid" aria-labelledby="sp-featured">
          <h2 id="sp-featured" className="bx-h3" style={at("1 / span 3")}>{p("featuredTitle")}</h2>
          <div className="bx-stack" role="status" style={at("4 / span 9")}>
            <p className="bx-h2">{p("featuredEmpty")}</p>
            <p className="bx-lede">{t("status.featured")}</p>
          </div>
          <dl className="bx-pillars">
            {PILLARS.map((k) => (
              <div key={k}><dt className="bx-h3">{t(`hero.pillars.${k}.t`)}</dt><dd className="bx-body">{t(`hero.pillars.${k}.d`)}</dd></div>
            ))}
          </dl>
        </section>
      )}

      {/* 3. Pourquoi */}
      <section className="bx-paper bx-wrap bx-sec bx-grid" aria-labelledby="sp-why">
        <div className="bx-stack" style={at("1 / span 5")}>
          <h2 id="sp-why" className="bx-h2" dangerouslySetInnerHTML={{ __html: p.raw("whyTitle") as string }} />
          <p className="bx-body">{t("why.intro")}</p>
        </div>
        <div className="bx-reasons" style={at("7 / span 6")}>
          {REASONS.map((k) => (
            <div key={k}>
              <h3 className="bx-h3">{p(k)}</h3>
              <p className="bx-lede">{p(`${k}Text`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4 et 5. Idées en réseau, galerie */}
      {profiles.length > 0 ? (
        <SpotlightExplorer profiles={profiles} />
      ) : (
        <>
          <SpotlightThemes />
          <section id="galerie" className="bx-wrap bx-sec bx-grid" aria-labelledby="sp-gallery">
            <h2 id="sp-gallery" className="bx-h2" style={at("1 / span 7")} dangerouslySetInnerHTML={{ __html: p.raw("galleryTitle") as string }} />
            <p className="bx-note" style={at("8 / span 5")}>{p("galleryEmpty")}</p>
          </section>
        </>
      )}

      {/* 6. Récits */}
      <section className="bx-stone bx-wrap bx-sec bx-grid" aria-labelledby="sp-stories">
        <h2 id="sp-stories" className="bx-h2 bx-h2-md" style={at("1 / span 5")}>{t("stories.title")}</h2>
        <div style={at("7 / span 6")}>
          {profiles.some((x) => x.storyHref) ? (
            <ul className="bx-rows">
              {profiles.filter((x) => x.storyHref).map((x) => (
                <li key={x.id}><Link href={x.storyHref!} className="bx-row"><span className="bx-h3">{x.title}</span><span className="bx-body">{x.summary}</span><Arrow /></Link></li>
              ))}
            </ul>
          ) : (
            <p className="bx-lede">{t("status.stories")}</p>
          )}
        </div>
      </section>

      {/* 7. Founder Story Live */}
      <section id="live" className="bx-dark bx-wrap bx-sec bx-grid" style={{ background: "var(--footer)" }} aria-labelledby="sp-live">
        <div className="bx-stack" style={at("1 / span 7")}>
          <h2 id="sp-live" className="bx-h1">{t("live.title")} <em>{t("live.titleEm")}</em></h2>
          <p className="bx-lede">{t("live.text")}</p>
          <p className="bx-h3">{spotlightEvent ? eventText(spotlightEvent, locale).title : t("status.guests")}</p>
        </div>
        <div className="bx-stack" style={at("9 / span 4")}>
          <dl className="bx-live">
            <div><dt>{t("live.when")}</dt><dd>{eventDate ?? t("status.pending")}</dd></div>
            <div><dt>{t("live.city")}</dt><dd>{spotlightEvent?.city ?? t("status.pending")}</dd></div>
            <div><dt>{t("live.venue")}</dt><dd>{spotlightEvent?.source_location || spotlightEvent?.venue_name || spotlightEvent?.address || t("status.pending")}</dd></div>
          </dl>
          <div className="bx-actions">
            <Link href={spotlightEvent ? `/evenements/${spotlightEvent.slug}` : "/evenements"} className="ed-btn bx-btn-light">{spotlightEvent ? e("viewDetails") : t("status.viewEvents")} <Arrow /></Link>
            {luma && <a href={luma} target="_blank" rel="noopener noreferrer" className="bx-link">{e("registerLuma")} ↗</a>}
          </div>
          <p className="bx-meta">{spotlightEvent ? t("status.eventDetails") : t("status.noConfirmedEvent")}</p>
        </div>
      </section>

      {/* 8. Suite */}
      <section className="bx-wrap bx-sec bx-grid" style={{ alignItems: "end" }} aria-labelledby="sp-next">
        <h2 id="sp-next" className="bx-h2" style={at("1 / span 7")} dangerouslySetInnerHTML={{ __html: p.raw("nextTitle") as string }} />
        <div className="bx-stack" style={at("8 / span 5")}>
          <p className="bx-body">{p("nextText")}</p>
          <p className="bx-body">{t("newsletter.text")}</p>
          <div className="bx-actions">
            <Link href="/#newsletter" className="ed-btn ed-btn-dark">{t("newsletter.cta")}</Link>
            <Link href="/contact" className="bx-link">{c("contact")}</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
