import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { getPublishedStories } from "@/lib/stories/queries"
import { toPublicMediaViews } from "@/lib/stories/media-views"
import { intlLocale, pickTranslation } from "@/lib/content/locales"
import type { StoryRecord } from "@/lib/stories/types"
import { Arrow } from "@/components/editorial/Arrow"
import { PageOpen, at } from "@/components/editorial/layout"
import { EditorialImage, visualCaption } from "@/components/ui/EditorialImage"
import { firstVisual } from "@/lib/editorial/visuals"
import type { MediaView } from "@/components/en-action/types"

export const revalidate = 300

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "InAction" })
  return { title: t("metaTitle"), description: t("metaDescription") }
}

/** BIB en action : la rétrospective la plus récente en vedette, puis les autres. */
export default async function InActionPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "InAction" })
  const s = await getTranslations({ locale, namespace: "Site.inAction" })
  const { configured, stories, media, testimonials } = await getPublishedStories()
  const views = toPublicMediaViews(media, locale)
  const dateFmt = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "long", timeZone: "UTC" })
  const [featured, ...rest] = stories
  const x = await getTranslations({ locale, namespace: "Pub.inAction" })

  const info = (st: StoryRecord) => {
    const tr = pickTranslation(st.story_translations, locale)
    const cover: MediaView | undefined = st.cover_media_id ? views[st.cover_media_id] : undefined
    const date = st.occurred_on ? dateFmt.format(new Date(`${st.occurred_on}T00:00:00Z`)) : null
    return { tr, cover, date }
  }

  const lead = featured ? info(featured) : null
  const visual = firstVisual("inAction", "home")
  // Couverture : la photo publiée la plus récente, sinon un visuel légendé comme tel.
  const cover = lead?.cover

  return (
    <main>
      {cover || visual ? (
        <section className="bx-cover" aria-labelledby="action-title">
          {cover ? (
            <div className="ed-media ed-media-fill">
              {/* eslint-disable-next-line @next/next/no-img-element -- fichiers Supabase Storage */}
              <img src={cover.url} alt={cover.alt} fetchPriority="high" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          ) : (
            <EditorialImage name={visual!} locale={locale} ratio="fill" sizes="100vw" priority />
          )}
          <div className="bx-cover-text">
            <p className="bx-eyebrow">{t("title")}</p>
            <h1 id="action-title" className="bx-h1" dangerouslySetInnerHTML={{ __html: x.raw("heroTitle") as string }} />
            <p className="bx-lede">{t("intro")}</p>
          </div>
          <p className="bx-cover-note">{cover ? (cover.credit ? `© ${cover.credit}` : "") : await visualCaption(visual!, locale)}</p>
        </section>
      ) : (
        <PageOpen title={x.raw("heroTitle") as string} lede={t("intro")} />
      )}

      <section className="bx-wrap bx-sec" aria-labelledby="retros">
        <h2 id="retros" className="bx-h2 bx-h2-md" style={{ marginBottom: "clamp(28px, 3vw, 52px)" }}>{t("retrospectives")}</h2>
        {!configured && <p className="bx-note">{t("notConfigured")}</p>}
        {configured && stories.length === 0 && <p className="bx-note">{t("empty")}</p>}
        {featured && lead && (
          <Link href={`/en-action/${featured.slug}`} className="bx-story-lead">
            {lead.cover && (
              <span className="bx-zoom">
                {/* eslint-disable-next-line @next/next/no-img-element -- fichiers Supabase Storage */}
                <img src={lead.cover.url} alt="" loading="lazy" />
              </span>
            )}
            <span className="bx-stack">
              <span className="bx-eyebrow">{x("latest")}</span>
              {lead.date && <span className="bx-meta">{lead.date}</span>}
              <h3 className="bx-h2 bx-h2-md">{lead.tr?.value.title ?? featured.slug}</h3>
              {lead.tr?.value.summary && <span className="bx-body">{lead.tr.value.summary}</span>}
              <span className="bx-link">{t("viewStory")} <Arrow /></span>
            </span>
          </Link>
        )}
        {rest.length > 0 && (
          <div className="bx-magazine">
            {rest.map((st) => {
              const { tr, cover: img, date } = info(st)
              return (
                <Link key={st.id} href={`/en-action/${st.slug}`} className="bx-story">
                  {img && (
                    <span className="bx-zoom">
                      {/* eslint-disable-next-line @next/next/no-img-element -- fichiers Supabase Storage */}
                      <img src={img.url} alt={img.alt} loading="lazy" />
                    </span>
                  )}
                  {date && <span className="bx-meta">{date}</span>}
                  <h3 className="bx-h3">{tr?.value.title ?? st.slug}</h3>
                  {tr?.value.summary && <span className="bx-body">{tr.value.summary}</span>}
                </Link>
              )
            })}
          </div>
        )}
      </section>

      {testimonials.length > 0 && (
        <section className="bx-stone bx-wrap bx-sec bx-grid" aria-labelledby="testimonials">
          <h2 id="testimonials" className="bx-h3" style={at("1 / span 3")}>{t("testimonials")}</h2>
          <div className="bx-reasons" style={at("4 / span 9")}>
            {testimonials.slice(0, 6).map((q) => (
              <figure key={q.id}>
                <blockquote className="bx-statement" lang={q.locale}>{q.quote}</blockquote>
                <figcaption className="bx-body">{q.author_name}{q.author_role ? ` · ${q.author_role}` : ""}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="bx-wrap bx-sec bx-grid bx-rule" style={{ alignItems: "end" }} aria-labelledby="action-next">
        <h2 id="action-next" className="bx-h2" style={at("1 / span 7")}>{s("ctaTitle")}</h2>
        <div className="bx-actions" style={at("8 / span 5")}>
          <Link href="/evenements" className="ed-btn ed-btn-dark">{s("ctaEvents")} <Arrow /></Link>
          <Link href="/#newsletter" className="bx-link">{x("newsletter")}</Link>
        </div>
      </section>
    </main>
  )
}
