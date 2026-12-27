// Faux Supabase LOCAL, en lecture seule, pour vérifier les états remplis du
// site public (événements, rétrospectives, versions State of BIB). Contenus
// FICTIFS, explicitement nommés comme tels. N'écoute que sur 127.0.0.1 et
// refuse toute écriture.
//
// node tests/helpers/mock-supabase.mjs 54999 &
// NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54999 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=test \
// SUPABASE_SECRET_KEY=test SPOTLIGHT_FIXTURE_FILE=tests/helpers/spotlight-fixture.json pnpm dev
import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import http from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { buildSobFixture } from "./sob-fixture.mjs"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const port = Number(process.argv[2] ?? 54999)
const DAY = 86400000
const iso = (d) => new Date(Date.now() + d * DAY).toISOString()
const day = (d) => iso(d).slice(0, 10)

// State of BIB : trois versions, dont une courante.
const NAMES = { "meta.json": "meta", "headline.json": "headline", "country_map.json": "countryMap", "top_cities.json": "topCities", "ecosystem_mix.json": "ecoMix", "tenure_cohort.json": "cohort" }
const files = new Map()
const versions = []
for (const [i, ago] of [0, 7, 14].entries()) {
  const v = `test-v${3 - i}`
  const f = await buildSobFixture({ snapshotDate: day(-ago), version: v })
  const arts = Object.entries(NAMES).map(([name, key]) => {
    const body = JSON.stringify(f[key])
    files.set(`${v}/${name}`, body)
    return { name, storage_path: `${v}/${name}`, sha256: createHash("sha256").update(body).digest("hex") }
  })
  versions.push({ id: v, provider_version: v, status: i ? "superseded" : "published", as_of_date: day(-ago), published_at: iso(-ago), decided_at: iso(-ago), pipeline_version: "test", source_fingerprint: "test", is_current: i === 0, dataset_artifacts: arts, devs: f.headline.devs_active_28d - i * 23 })
}

const tr = (title, summary, more = {}) => ["fr", "en", "es"].map((locale) => ({ locale, title: `${title} (${locale})`, summary, ...more }))
const text = "Contenu de test local : cet événement n'existe pas."
const event = (n, start, end, extra = {}) => ({
  id: `ev-${n}`, slug: `test-${n}`, status: "published", starts_at: iso(start), ends_at: iso(end), time_zone: "America/Toronto", mode: "in_person", venue_name: "Lieu de test", address: null,
  city: "Montréal", country_code: "CA", online_url: null, luma_url: `https://lu.ma/test-${n}`, cover_media_id: null, published_at: iso(-60), archived_at: null, updated_at: iso(-1), source: "luma",
  source_title: null, source_description: null, source_location: null, source_image_url: null, source_status: "confirmed", missing_since: null,
  event_translations: tr(`Événement de test ${n}`, text, { description: `${text}\n\nSecond paragraphe de test.` }), ...extra,
})
const events = [
  event(1, -0.05, 0.1), event(2, 9, 9.1, { event_translations: tr("Startup Spotlight, test 2", text, { description: text }), cover_media_id: "m-events-2496" }), event(3, 24, 24.1, { mode: "online", city: null }),
  event(4, 30, 30.1, { source_status: "cancelled" }), ...Array.from({ length: 24 }, (_, i) => event(5 + i, -20 - i * 16, -19.9 - i * 16)),
]
const IMAGES = ["home-2880", "events-2496", "sob-2720", "about-2880", "newsletter-1824"]
const media = IMAGES.map((n) => ({ id: `m-${n}`, kind: "image", public_path: `${n}.jpg`, mime_type: "image/jpeg", width: 2400, height: 1500, duration_seconds: null, alt_text: { fr: `Image de test ${n}`, en: `Test image ${n}`, es: `Imagen de prueba ${n}` }, credit: "Test", poster_media_id: null, subtitles_media_id: null }))
const stories = [1, 2, 3, 4, 5].map((n) => ({
  id: `st-${n}`, slug: `test-recit-${n}`, status: "published", event_id: `ev-${n + 4}`, occurred_on: day(-20 * n), cover_media_id: `m-${IMAGES[n - 1]}`, featured_video_id: null, published_at: iso(-n), updated_at: iso(-n),
  story_translations: tr(`Rétrospective de test ${n}`, "Récit de test local, sans rapport avec un événement réel.", { body: "Premier paragraphe de test.\n\nDeuxième paragraphe de test, un peu plus long pour vérifier la colonne de lecture et le rythme du texte.", seo_description: null }),
  story_media: IMAGES.map((m, position) => ({ media_id: `m-${m}`, position, caption: { fr: `Légende ${position + 1}`, en: `Caption ${position + 1}`, es: `Pie ${position + 1}` } })),
}))
const testimonials = ["fr", "en", "es"].flatMap((locale) => [1, 2].map((n) => ({ id: `t-${locale}-${n}`, story_id: "st-1", event_id: null, locale, quote: `Citation de test ${n}, écrite pour vérifier la mise en page.`, author_name: `Personne fictive ${n}`, author_role: "Test", position: n })))
const insights = versions.slice(0, 2).map((v) => ({ version: v, locale: "fr", status: "published", content: { title: `Analyse de test ${v.provider_version}`, rendered_body: "Texte de test.", limitations: "Limites de test." }, sources: [{ as_of_date: v.as_of_date }] }))
const deltas = [["devs_active_28d", 1516, 1539], ["countries", 71, 71], ["cities", 690, 684]].map(([metric_key, previous_value, current_value]) => ({ metric_key, previous_value, current_value, delta: current_value - previous_value, relative_change: (current_value - previous_value) / previous_value, change_kind: "changed" }))

const eq = (q, k) => q.get(k)?.replace(/^eq\./, "")
const TABLES = {
  events: () => events,
  stories: () => stories,
  testimonials_public: () => testimonials,
  media_public: (q) => media.filter((m) => (q.get("id") ?? "").includes(m.id)),
  dataset_versions: (q) => versions.filter((v) => (!eq(q, "provider_version") || v.provider_version === eq(q, "provider_version")) && (eq(q, "is_current") !== "true" || v.is_current)),
  dataset_version_deltas: (q) => (eq(q, "dataset_version_id") === "test-v1" ? [] : deltas),
  metric_observations: () => versions.map((v) => ({ as_of_date: v.as_of_date, value: v.devs, dataset_versions: { provider_version: v.provider_version, status: v.status } })).reverse(),
  sob_insights: (q) => insights.filter((i) => i.locale === eq(q, "locale") && (eq(q, "dataset_versions.provider_version") ? i.version.provider_version === eq(q, "dataset_versions.provider_version") : i.version.is_current)),
}

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://x")
    const send = (code, body, type = "application/json") => res.writeHead(code, { "content-type": type }).end(body)
    if (req.method !== "GET" && req.method !== "HEAD") return send(405, "{}")
    const table = url.pathname.match(/^\/rest\/v1\/(\w+)$/)?.[1]
    if (table && TABLES[table]) return send(200, JSON.stringify(TABLES[table](url.searchParams)))
    const art = url.pathname.match(/bib-sob-candidates\/(.+)$/)?.[1]
    if (art && files.has(art)) return send(200, files.get(art))
    const img = url.pathname.match(/bib-media-public\/([a-z0-9-]+\.jpg)$/)?.[1]
    if (img) return send(200, await readFile(path.join(ROOT, "public/images/editorial", img)).catch(() => ""), "image/jpeg")
    send(404, "{}")
  })
  .listen(port, "127.0.0.1", () => console.log(`faux Supabase : http://127.0.0.1:${port}`))
