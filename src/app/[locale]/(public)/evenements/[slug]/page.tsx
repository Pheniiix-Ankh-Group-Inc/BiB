import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { getPublishedEventBySlug } from "@/lib/events/queries"
import { eventText } from "@/lib/events/text"
import { publicMediaUrl } from "@/lib/supabase/public"
import { EventDetail } from "@/components/events/EventDetail"
import { getPublishedStories } from "@/lib/stories/queries"
import { at } from "@/components/editorial/layout"
import { pickTranslation } from "@/lib/content/locales"

export const revalidate = 300

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const { event } = await getPublishedEventBySlug(slug)
  if (!event) return {}
  const tx = eventText(event, locale)
  const t = await getTranslations({ locale, namespace: "Events" })
  return { title: tx.title, description: tx.summary ?? t("metaDescription") }
}

export default async function EventPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const { event, cover } = await getPublishedEventBySlug(slug)
  if (!event) notFound()
  const t = await getTranslations({ locale, namespace: "Events" })
  const s = await getTranslations({ locale, namespace: "Site.events" })
  // Rétrospectives « BIB en action » associées à cet événement.
  const { stories } = await getPublishedStories()
  const retros = stories.filter((st) => st.event_id === event.id)

  return (
    <EventDetail
      event={event}
      locale={locale}
      cover={cover}
      coverUrl={publicMediaUrl(cover?.public_path)}
      backLink={<Link href="/evenements" className="ed-link">← {t("back")}</Link>}
      related={
        retros.length > 0 ? (
          <section className="bx-paper bx-wrap bx-sec bx-grid" aria-labelledby="ev-retros">
              <h2 id="ev-retros" className="bx-h2 bx-h2-md" style={at("1 / span 4")}>{s("retrospective")}</h2>
              <ul className="bx-rows" style={at("5 / span 8")}>
                {retros.map((st) => (
                  <li key={st.id}>
                    <Link href={`/en-action/${st.slug}`} className="bx-row"><span className="bx-h3">{pickTranslation(st.story_translations, locale)?.value.title ?? st.slug}</span></Link>
                  </li>
                ))}
              </ul>
          </section>
        ) : null
      }
    />
  )
}
