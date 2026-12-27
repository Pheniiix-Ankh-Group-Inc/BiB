import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { getPublishedEvents } from "@/lib/events/queries"
import { splitByTiming } from "@/lib/events/temporal"
import { getPublishedStories } from "@/lib/stories/queries"
import { toPublicMediaViews } from "@/lib/stories/media-views"
import { intlLocale, pickTranslation } from "@/lib/content/locales"
import { localizeSnapshot } from "@/lib/geo/names"
import { isSobAvailable, loadSobState } from "@/lib/sob/load"
import { EventCard } from "@/components/events/EventCard"
import { NewsletterForm } from "@/components/newsletter/NewsletterForm"
import { EditorialImage, visualCaption } from "@/components/ui/EditorialImage"
import { HeroFilm } from "@/components/editorial/HeroFilm"
import { ReliefScene } from "@/components/editorial/ReliefScene"
import { Arrow } from "@/components/editorial/Arrow"
import { HERO_FILM, firstVisual } from "@/lib/editorial/visuals"
import { sceneData } from "@/lib/sob/scene"
import { getSpotlightProfiles } from "@/lib/spotlight/profiles"
import { Reveal } from "@/components/ui/Reveal"
import Image from "next/image"
import { FOUNDERS } from "@/components/about/FounderProfile"

// Keep the homepage current during brief upstream outages and recoveries;
// verified State of BIB data itself still uses its protected 15-minute cache.
export const dynamic = "force-dynamic"

type Props = { params: Promise<{ locale: string }> }

const RUBRICS = ["blockchain_insights", "blockchain_news", "bib_events", "bib_highlights"] as const

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Meta" })
  return {
    title: t("title"),
    description: t("description"),
    openGraph: { title: t("title"), description: t("description"), type: "website" },
  }
}

/**
 * Accueil : film, mission 50/50, relief de l'activité, Startup Spotlight,
 * communauté, fondateurs, newsletter. Les ancres historiques sont conservées
 * (#a-propos, #ce-que-nous-faisons, #notre-cap, #state-of-bib, #evenements,
 * #en-action, #newsletter).
 *
 * Uniquement des contenus réels : textes validés, événements et rétrospectives
 * publiés, chiffres du dernier instantané State of BIB. Un visuel générique
 * est toujours légendé comme tel (voir src/lib/editorial/visuals.ts).
 */
export default async function HomePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, p, tn, hb, ti, tia, ta, tsob, nav] = await Promise.all([
    getTranslations({ locale, namespace: "Site.home" }),
    getTranslations({ locale, namespace: "Pub" }),
    getTranslations({ locale, namespace: "Newsletter" }),
    getTranslations({ locale, namespace: "HomeBlocks" }),
    getTranslations({ locale, namespace: "Institutional" }),
    getTranslations({ locale, namespace: "InAction" }),
    getTranslations({ locale, namespace: "Site.about" }),
    getTranslations({ locale, namespace: "SobExplore.filters.metrics" }),
    getTranslations({ locale, namespace: "Site.nav" }),
  ])
  const [{ events }, { stories, media, testimonials }, sob, { profiles }] = await Promise.all([
    getPublishedEvents(),
    getPublishedStories(),
    loadSobState(),
    getSpotlightProfiles(),
  ])
  const { upcoming, ongoing } = splitByTiming(events)
  const nextEvents = [...ongoing, ...upcoming].slice(0, 3)
  const views = toPublicMediaViews(media, locale)
  const dayFormat = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "long", timeZone: "UTC" })
  const [lead, ...moreStories] = stories.slice(0, 3).map((s) => {
    const tr = pickTranslation(s.story_translations, locale)
    return {
      slug: s.slug,
      title: tr?.value.title ?? s.slug,
      summary: tr?.value.summary ?? null,
      cover: s.cover_media_id ? views[s.cover_media_id] : undefined,
      date: s.occurred_on ? dayFormat.format(new Date(`${s.occurred_on}T00:00:00Z`)) : null,
    }
  })
  // Témoignages publiés (vue testimonials_public), dans la langue de la page uniquement.
  const quotes = testimonials.filter((q) => q.locale === locale).slice(0, 2)

  const loc = intlLocale(locale)
  const nf = new Intl.NumberFormat(loc)
  // Sans version State of BIB valide, aucun chiffre ni relief n'est affiché.
  const h = isSobAvailable(sob) ? sob.headline : null
  const relief = isSobAvailable(sob) ? sceneData(sob, localizeSnapshot(sob, locale)).countries : []
  const reliefMax = Math.max(0, ...relief.map((c) => c.devs_active_28d))
  const kpis = h
    ? ([
        { v: h.devs_active_28d, k: "devs" },
        { v: h.countries, k: "countries" },
        { v: h.cities, k: "cities" },
        { v: h.ecosystems, k: "ecosystems" },
        { v: h.commits_lifetime, k: "commits" },
      ] as const)
    : []

  const founders = await Promise.all(
    FOUNDERS.map(async (f) => {
      const ft = await getTranslations({ locale, namespace: f.ns })
      return { ...f, name: ft("name"), role: ft("role") }
    }),
  )
  const pillars = [
    { k: "connect", href: "/evenements", label: p("mission.actConnect") },
    { k: "share", href: "/resources", label: p("mission.actShare") },
    { k: "highlight", href: "/startup-spotlight", label: p("mission.actHighlight") },
  ] as const

  const heroVisual = firstVisual("hero", "sob")!
  const missionVisual = firstVisual("mission", "home")!
  const spotlightVisual = firstVisual("spotlight")
  const portrait = profiles.find((x) => x.media)?.media
  const filmCaption = HERO_FILM ? p("home.filmCaption") : await visualCaption(heroVisual, locale)
  const poster = <EditorialImage name={heroVisual} locale={locale} ratio="fill" sizes="100vw" priority />

  return (
    <main>
      {/* 1. Film d'ouverture (affiche seule tant qu'aucun film autorisé n'est déposé) */}
      <section className="bx-film" aria-labelledby="home-title">
        {HERO_FILM ? (
          <HeroFilm src={HERO_FILM.file} pauseLabel={p("home.pause")} playLabel={p("home.play")}>{poster}</HeroFilm>
        ) : (
          <div className="bx-film-media">{poster}</div>
        )}
        <div className="bx-film-text">
          <h1 id="home-title" dangerouslySetInnerHTML={{ __html: p.raw("home.heroTitle") as string }} />
          <p>{p("home.heroLede")}</p>
          <div className="bx-actions">
            <Link href="/evenements" className="ed-btn bx-btn-light">{t("ctaEvents")} <Arrow /></Link>
            <Link href="/state_of_bib" className="ed-btn bx-btn-ghost">{t("ctaSob")}</Link>
          </div>
        </div>
        <div className="bx-film-bar">
          <Link href="/startup-spotlight">
            <strong>{p("home.builders")}</strong>
            <span>{p("home.buildersText")}&nbsp;<Arrow /></span>
          </Link>
          <p className="bx-film-side">{filmCaption}</p>
        </div>
      </section>

      {/* 2. Mission : 50/50 intégral, puis les trois engagements */}
      <section id="a-propos" className="bx-split" aria-labelledby="home-mission">
        <div className="bx-split-media">
          <EditorialImage name={missionVisual} locale={locale} ratio="fill" sizes="(max-width: 900px) 100vw, 50vw" />
          <p className="bx-split-cap">{await visualCaption(missionVisual, locale)}</p>
        </div>
        <div className="bx-split-text">
          <p className="bx-eyebrow">{ti("mission.eyebrow")}</p>
          <h2 id="home-mission" className="bx-h2" dangerouslySetInnerHTML={{ __html: p.raw("home.missionTitle") as string }} />
          <p className="bx-lede">{ti("mission.intro")}</p>
          <Link href="/mission" className="bx-link">{p("home.missionCta")} <Arrow /></Link>
        </div>
      </section>

      <section id="ce-que-nous-faisons" className="bx-wrap bx-rule" aria-labelledby="home-pillars" style={{ paddingTop: "var(--sec)", paddingBottom: "var(--sec)" }}>
        <h2 id="home-pillars" className="bx-h2 bx-h2-md" style={{ marginBottom: "clamp(28px, 3vw, 52px)" }}>{ti("mission.pillarsTitle")}</h2>
        <div className="bx-pillars">
          {pillars.map((a) => (
            <article key={a.k}>
              <h3 className="bx-h3">{ti(`mission.${a.k}Title`)}</h3>
              <p className="bx-body">{ti(`mission.${a.k}Text`)}</p>
              <Link href={a.href} className="bx-link">{a.label} <Arrow /></Link>
            </article>
          ))}
        </div>
        <div id="notre-cap" className="bx-grid" style={{ marginTop: "clamp(48px, 6vw, 104px)" }}>
          <h3 className="bx-h3" style={{ "--d": "1 / span 4", "--t": "1 / span 2" } as React.CSSProperties}>{ti("mission.methodTitle")}</h3>
          <p className="bx-statement" style={{ "--d": "5 / span 8", "--t": "3 / span 4", fontSize: "clamp(1.5rem, 2.3vw, 2.25rem)" } as React.CSSProperties}>{ti("mission.methodText")}</p>
        </div>
      </section>

      {/* 3. State of BIB : relief de l'activité */}
      <section id="state-of-bib" className="bx-stone bx-sec" aria-labelledby="home-sob">
        <div className="bx-wrap bx-grid" style={{ alignItems: "end" }}>
          <div className="bx-stack" style={{ "--d": "1 / span 7", "--t": "1 / -1" } as React.CSSProperties}>
            <p className="bx-eyebrow">{hb("sobTitle")}</p>
            <h2 id="home-sob" className="bx-h2" dangerouslySetInnerHTML={{ __html: p.raw("home.reliefTitle") as string }} />
          </div>
          <div className="bx-stack" style={{ "--d": "9 / span 4", "--t": "1 / -1" } as React.CSSProperties}>
            <p className="bx-body">{t("sobTeaser")}</p>
            <Link href="/state_of_bib" className="bx-link">{t("ctaSob")} <Arrow /></Link>
          </div>
        </div>
        {h ? (
          <>
            <div style={{ marginTop: "clamp(12px, 2vw, 32px)" }}>
              <ReliefScene
                points={relief.map((c) => ({ id: c.iso_a3, label: c.name, value: c.devs_active_28d, at: c.at }))}
                region="all"
                locale={loc}
                labels={{
                  scene: p("sob.relief.label", { metric: tsob("devs_active_28d") }),
                  scale: p("sob.relief.scale", { value: `${nf.format(reliefMax)} (${tsob("devs_active_28d")})` }),
                  note: p("sob.relief.note"),
                  empty: p("sob.relief.empty"),
                  table: p("sob.table"),
                  country: p("sob.relief.country"),
                  metric: tsob("devs_active_28d"),
                }}
              />
            </div>
            <div className="bx-wrap" style={{ marginTop: "clamp(28px, 3vw, 52px)" }}>
              <div className="bx-facts">
                {kpis.map((k) => (
                  <div key={k.k} className="bx-fact">
                    <span className="bx-num">{nf.format(k.v)}</span>
                    <span>{t(`kpi.${k.k}`)}</span>
                  </div>
                ))}
              </div>
              <p className="bx-meta" style={{ marginTop: "1.75rem", color: "#5F5A52" }}>{hb("sobNote", { date: h.snapshot_date })} · {t("sobScope")}</p>
            </div>
          </>
        ) : (
          <div className="bx-wrap" style={{ marginTop: "clamp(28px, 3vw, 52px)" }}>
            <p className="bx-note" role="status">{hb("sobUnavailable")}</p>
          </div>
        )}
      </section>

      {/* 4. Startup Spotlight : couverture humaine, ou composition typographique sans photo autorisée */}
      <section className={spotlightVisual || portrait ? "bx-cover" : "bx-dark"} aria-labelledby="home-spotlight">
        {portrait ? (
          <div className="ed-media ed-media-fill">
            <Image src={portrait.src} alt={portrait.alt} fill sizes="100vw" />
          </div>
        ) : (
          spotlightVisual && <EditorialImage name={spotlightVisual} locale={locale} ratio="fill" sizes="100vw" />
        )}
        <div className={spotlightVisual || portrait ? "bx-cover-text" : "bx-wrap bx-sec bx-stack"}>
          <p className="bx-eyebrow">{nav("spotlight")}</p>
          <h2 id="home-spotlight" className="bx-h1" dangerouslySetInnerHTML={{ __html: p.raw("home.spotlightTitle") as string }} />
          <p className="bx-lede">{p("home.spotlightText")}</p>
          <Link href="/startup-spotlight" className="ed-btn bx-btn-light">{p("home.spotlightCta")} <Arrow /></Link>
        </div>
        {!portrait && spotlightVisual && <p className="bx-cover-note">{await visualCaption(spotlightVisual, locale)}</p>}
      </section>

      {/* 5. Événements à venir */}
      <section id="evenements" className="bx-split bx-split-57" aria-labelledby="home-events">
        <div className="bx-split-media">
          <EditorialImage name="events" locale={locale} ratio="fill" sizes="(max-width: 900px) 100vw, 42vw" />
          <p className="bx-split-cap">{await visualCaption("events", locale)}</p>
        </div>
        <div className="bx-split-text">
          <h2 id="home-events" className="bx-h2" dangerouslySetInnerHTML={{ __html: p.raw("home.communityTitle") as string }} />
          <p className="bx-lede">{p("home.communityText")}</p>
          <div style={{ width: "100%" }}>
            <h3 className="bx-eyebrow" style={{ marginBottom: "0.75rem" }}>{hb("eventsTitle")}</h3>
            {nextEvents.length === 0 ? (
              <p className="bx-note">{t("noEvents")}</p>
            ) : (
              <div className="ed-event-list">
                {nextEvents.map((e) => <EventCard key={e.id} event={e} locale={locale} />)}
              </div>
            )}
          </div>
          <Link href="/evenements" className="bx-link">{t("eventsCalendar")} <Arrow /></Link>
        </div>
      </section>

      {/* 6. BIB en action : récits publiés et images autorisées uniquement */}
      <section id="en-action" className="bx-paper bx-sec bx-wrap" aria-labelledby="home-in-action">
        <div className="bx-grid" style={{ alignItems: "end" }}>
          <h2 id="home-in-action" className="bx-h2" style={{ "--d": "1 / span 6", "--t": "1 / -1" } as React.CSSProperties}>{hb("inActionTitle")}</h2>
          <div className="bx-stack" style={{ "--d": "8 / span 5", "--t": "1 / -1" } as React.CSSProperties}>
            <p className="bx-body">{lead ? p("home.inActionText") : t("inActionEmpty")}</p>
            <Link href="/en-action" className="bx-link">{p("home.inActionCta")} <Arrow /></Link>
          </div>
        </div>
        {lead && (
          <Reveal>
            <Link href={`/en-action/${lead.slug}`} className="bx-story-lead" style={{ marginTop: "clamp(32px, 4vw, 72px)" }}>
              {lead.cover && (
                <span className="bx-zoom">
                  {/* eslint-disable-next-line @next/next/no-img-element -- fichiers Supabase Storage */}
                  <img src={lead.cover.url} alt={lead.cover.alt} loading="lazy" />
                </span>
              )}
              <span className="bx-stack">
                {lead.date && <span className="bx-meta">{lead.date}</span>}
                <span className="bx-h2 bx-h2-md" role="heading" aria-level={3}>{lead.title}</span>
                {lead.summary && <span className="bx-body">{lead.summary}</span>}
              </span>
            </Link>
          </Reveal>
        )}
        {moreStories.length > 0 && (
          <div className="bx-stories" style={{ marginTop: "clamp(32px, 4vw, 72px)" }}>
            {moreStories.map((s) => (
              <Link key={s.slug} href={`/en-action/${s.slug}`} className="bx-story">
                {s.cover && (
                  <span className="bx-zoom">
                    {/* eslint-disable-next-line @next/next/no-img-element -- fichiers Supabase Storage */}
                    <img src={s.cover.url} alt={s.cover.alt} loading="lazy" />
                  </span>
                )}
                {s.date && <span className="bx-meta">{s.date}</span>}
                <span className="bx-h3" role="heading" aria-level={3}>{s.title}</span>
              </Link>
            ))}
          </div>
        )}
        {quotes.length > 0 && (
          <Reveal className="ed-quotes">
            <h3 className="ed-eyebrow">{tia("testimonials")}</h3>
            {quotes.map((q) => (
              <figure key={q.id} className="ed-testimonial">
                <blockquote>{q.quote}</blockquote>
                <figcaption>
                  <strong>{q.author_name}</strong>
                  {q.author_role && <span> · {q.author_role}</span>}
                </figcaption>
              </figure>
            ))}
          </Reveal>
        )}
      </section>

      {/* 7. Fondateurs */}
      <section aria-labelledby="home-founders">
        <div className="bx-wrap bx-grid" style={{ alignItems: "end", paddingTop: "var(--sec)", paddingBottom: "clamp(32px, 4vw, 72px)" }}>
          <h2 id="home-founders" className="bx-h2" style={{ "--d": "1 / span 6", "--t": "1 / -1" } as React.CSSProperties}>{ta("foundersTitle")}</h2>
          <div className="bx-stack" style={{ "--d": "8 / span 5", "--t": "1 / -1" } as React.CSSProperties}>
            <p className="bx-body">{p("home.foundersText")}</p>
            <Link href="/fondateurs" className="bx-link">{p("home.foundersCta")} <Arrow /></Link>
          </div>
        </div>
        <div className="bx-portraits">
          {founders.map((f) => (
            <article key={f.slug} className="bx-portrait">
              <Image src={f.image} alt={f.name} fill sizes="(max-width: 767px) 100vw, 50vw" />
              <div className="bx-portrait-cap">
                <h3 className="bx-h2 bx-h2-md">{f.name}</h3>
                <p>{f.role}</p>
                <Link href={`/fondateurs/${f.slug}`} className="bx-link"><span>{ta("readProfile")}<span className="sr-only"> : {f.name}</span></span> <Arrow /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 8. Newsletter */}
      <section id="newsletter" className="bx-split bx-split-57 bx-stone" aria-labelledby="home-newsletter">
        <div className="bx-split-media">
          <EditorialImage name="newsletter" locale={locale} ratio="fill" sizes="(max-width: 900px) 100vw, 42vw" />
        </div>
        <div className="bx-split-text">
          <h2 id="home-newsletter" className="bx-h2">{tn("title")}</h2>
          <p className="bx-lede">{tn("intro")}</p>
          <div className="bx-news">
            <NewsletterForm />
            <ul>
              {RUBRICS.map((r) => (
                <li key={r}>
                  <strong>{tn(`rubrics.${r}.title`)}</strong>
                  <span>{tn(`rubrics.${r}.desc`)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 9. Clôture */}
      <section className="bx-wrap bx-sec bx-grid" aria-labelledby="home-closing" style={{ alignItems: "end" }}>
        <h2 id="home-closing" className="bx-h1" style={{ "--d": "1 / span 8", "--t": "1 / -1" } as React.CSSProperties} dangerouslySetInnerHTML={{ __html: p.raw("home.closing") as string }} />
        <div className="bx-actions" style={{ "--d": "9 / span 4", "--t": "1 / -1" } as React.CSSProperties}>
          <Link href="/evenements" className="ed-btn ed-btn-dark">{ta("ctaEvents")} <Arrow /></Link>
          <Link href="/contact" className="bx-link">{p("home.contact")}</Link>
        </div>
      </section>
    </main>
  )
}
