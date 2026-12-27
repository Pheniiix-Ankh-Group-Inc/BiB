import { TrackView } from "@/components/analytics/TrackView"
import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { intlLocale } from "@/lib/content/locales"
import { sobFreshness } from "@/lib/sob/freshness"
import { SobMap } from "@/components/state-of-bib/SobMap"
import { SobEcosystems } from "@/components/state-of-bib/SobEcosystems"
import { SobCohort } from "@/components/state-of-bib/SobCohort"
import { SobExplorerProvider } from "@/components/state-of-bib/SobExplorer"
import { SobPeriodBar } from "@/components/state-of-bib/SobPeriodBar"
import { LazyMount } from "@/components/state-of-bib/LazyMount"
import { Link } from "@/i18n/navigation"
import { isSobAvailable, loadSobState, loadSobTrend } from "@/lib/sob/load"
import { AnimatedNumber } from "@/components/state-of-bib/AnimatedNumber"
import { SobCities } from "@/components/state-of-bib/SobCities"
import { SobEcoField } from "@/components/state-of-bib/SobEcoField"
import { SobGlobe } from "@/components/state-of-bib/SobGlobe"
import { SobRelief } from "@/components/state-of-bib/SobRelief"
import { SobStrata } from "@/components/state-of-bib/SobStrata"
import { Arrow } from "@/components/editorial/Arrow"
import { filterParams } from "@/lib/sob/explore"
import { sceneData } from "@/lib/sob/scene"
import { DeltaBar } from "@/components/state-of-bib/DeltaBars"
import { SceneIndex } from "@/components/state-of-bib/SceneIndex"
import { publicEcosystems } from "@/lib/sob/ecosystems"
import { SobTrend } from "@/components/state-of-bib/SobTrend"
import { getPublishedInsight } from "@/lib/sob/insights"
import { localizeSnapshot } from "@/lib/geo/names"
import { SCOPE_COUNTRIES } from "@/lib/sob/scope"
import { listSobVersions, loadSobVersion, loadSobDeltas } from "@/lib/sob/history"

// A temporary read error must not be embedded in a 15-minute static page.
// The expensive verified dataset itself remains cached (positive results only).
export const dynamic = "force-dynamic"

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "StateOfBib.meta" })
  return {
    title: t("title"),
    description: t("description"),
    openGraph: { title: t("title"), description: t("description"), type: "article" },
  }
}


/** « § 01  Mouvement Un » → « § 01 · Mouvement Un ». */
const movementNum = (raw: string) => raw.replace(/\s{2,}/, " · ")

const at = (d: string, t?: string) => ({ "--d": d, "--t": t ?? "1 / -1" }) as React.CSSProperties

/**
 * State of BIB : ouverture, indicateur principal, relief, évolution, analyse
 * publiée (si un administrateur l'a validée), puis cinq mouvements reliés aux
 * filtres partagés. Tous les chiffres viennent de la version vérifiée affichée ;
 * sans version valide, la page montre un état d'indisponibilité. Fournisseurs
 * et licences : page /data-sources uniquement.
 */
export default async function StateOfBibPage({ params, searchParams }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, s, p, home] = await Promise.all([
    getTranslations({ locale, namespace: "StateOfBib" }),
    getTranslations({ locale, namespace: "Site.sob" }),
    getTranslations({ locale, namespace: "Pub.sob" }),
    getTranslations({ locale, namespace: "Site.home" }),
  ])
  const query = await searchParams
  const selectedVersion = typeof query.version === "string" && query.version ? query.version : undefined
  const [snapshot, trend, versions] = await Promise.all([
    selectedVersion ? loadSobVersion(selectedVersion) : loadSobState(),
    loadSobTrend("devs_active_28d"),
    listSobVersions(),
  ])
  const title = (
    <h1 className="bx-h1">
      {s("titleStart")} <em>{s("titleIn")}</em> {s("titleEnd")}
    </h1>
  )
  if (!isSobAvailable(snapshot)) {
    return (
      <main>
        <section className="bx-open bx-grid" style={{ rowGap: "clamp(28px, 4vw, 64px)", paddingBottom: "var(--sec)" }}>
          <div style={at("1 / span 11")}>{title}</div>
          <div className="bx-stack" style={at("1 / span 7")}>
            <div className="bx-note bx-stack" role="status">
              <h2 className="bx-h3">{s("unavailableTitle")}</h2>
              <p>{selectedVersion ? p("archiveMissing") : s("unavailableText")}</p>
            </div>
            <div className="bx-actions">
              {selectedVersion && <Link href="/state_of_bib" className="ed-btn ed-btn-dark">{p("backLatest")} <Arrow /></Link>}
              <Link href="/data-sources" className="bx-link">{s("methodLink")} <Arrow /></Link>
            </div>
          </div>
        </section>
      </main>
    )
  }
  // Pays et villes dans la langue de la page (codes ISO inchangés).
  const localized = localizeSnapshot(snapshot, locale)
  const { meta, headline, countryMap, cohort, origin } = localized
  const ecoMix = publicEcosystems(localized.ecoMix)
  const hasEcosystems = ecoMix.ecosystems.length > 0
  const scene = sceneData(snapshot, localized)
  // Analyse : uniquement si elle a été publiée, pour cette version et cette langue.
  const [deltas, insight] = await Promise.all([loadSobDeltas(snapshot.version), getPublishedInsight(locale, snapshot.version)])
  const loc = intlLocale(locale)
  const nf = new Intl.NumberFormat(loc)
  const signed = new Intl.NumberFormat(loc, { signDisplay: "exceptZero" })
  const percent = new Intl.NumberFormat(loc, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" })
  const longDate = new Intl.DateTimeFormat(loc, { dateStyle: "long", timeZone: "UTC" })
  const asOf = longDate.format(new Date(`${headline.snapshot_date}T00:00:00Z`))
  const freshness = sobFreshness(headline.snapshot_date)
  const shownVersion = versions.find((v) => v.provider_version === snapshot.version)
  const archived = !!selectedVersion && shownVersion?.is_current === false
  const maxRelative = Math.max(0.0001, ...deltas.map((d) => Math.abs(d.relative_change ?? 0)))
  const cohortLabels = {
    devs_0_1y: { short: t("m4.newcomersShort"), name: t("m4.newcomersName") },
    devs_1_2y: { short: t("m4.apprenticedShort"), name: t("m4.apprenticedName") },
    devs_2y_plus: { short: t("m4.eldersShort"), name: t("m4.eldersName") },
  }
  const movement = (m: "m1" | "m2" | "m3" | "m4" | "m5", rich = false) => (
    <div className="sob-movement-head">
      <div>
        <p className="sob-section-num">{movementNum(t(`${m}.num`))}</p>
        <h2 className="sob-movement-title" dangerouslySetInnerHTML={{ __html: t.raw(`${m}.title`) }} />
      </div>
      <div className="sob-movement-lede">
        {rich ? <p dangerouslySetInnerHTML={{ __html: t.raw(`${m}.lede1`) }} /> : <p>{t(`${m}.lede1`)}</p>}
        <p>{t(`${m}.lede2`)}</p>
      </div>
    </div>
  )

  return (
    <main>
      <TrackView event="state_of_bib_view" props={{ version: meta.dataset_version || null }} />

      <SceneIndex
        label={p("scenes.label")}
        scenes={(["numbers", "relief", "trend", "atlas", "cities", "ecosystems", "cohorts", "method"] as const).map((k) => ({ id: `scene-${k}`, label: p(`scenes.${k}`) }))}
      />

      {/* Ouverture : date, version, périmètre */}
      <section className="bx-open bx-grid" style={{ rowGap: "clamp(28px, 4vw, 64px)" }}>
        <div style={at("1 / span 11")}>{title}</div>
        <div className="bx-stack" style={at("1 / span 6")}>
          <p className="bx-lede">{s("lede")}</p>
          <p className="bx-body">{s("diaspora")}</p>
          <Link href="/data-sources" className="bx-link">{s("methodLink")} <Arrow /></Link>
        </div>
        {versions.length > 0 && (
          <form method="get" className="bx-version" style={at("8 / span 5")}>
            {filterParams(query).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <label htmlFor="sob-version">{p("choose")}</label>
            <div>
              <select id="sob-version" name="version" defaultValue={selectedVersion ?? ""} className="ed-input">
                <option value="">{p("latest")}</option>
                {versions.map((v) => <option key={v.provider_version} value={v.provider_version}>{v.as_of_date ? `${longDate.format(new Date(`${v.as_of_date}T00:00:00Z`))} · ` : ""}{v.provider_version}</option>)}
              </select>
              <button type="submit" className="ed-btn ed-btn-dark">{p("view")}</button>
            </div>
          </form>
        )}
        <dl className="sob-facts">
          <div><dt>{s("facts.asOf")}</dt><dd>{asOf}</dd></div>
          {snapshot.publishedAt && <div><dt>{p("publishedOn")}</dt><dd>{longDate.format(new Date(snapshot.publishedAt))}</dd></div>}
          <div><dt>{s("facts.scope")}</dt><dd>{s("facts.scopeVal", { n: meta.scope.countries_in_scope, total: SCOPE_COUNTRIES })}</dd></div>
          <div><dt>{s("facts.version")}</dt><dd>{snapshot.version}</dd></div>
        </dl>
        {(archived || freshness.stale || origin === "fallback") && (
          <div className="bx-stack">
            {archived && <p className="bx-note" role="note">{p("archive")} <Link href="/state_of_bib" style={{ textDecoration: "underline", textUnderlineOffset: "4px" }}>{p("backLatest")}</Link></p>}
            {freshness.stale && <p className="bx-note" role="note">{s("stale", { date: asOf })}</p>}
            {origin === "fallback" && <p className="bx-note" role="note">{s("fallback")}</p>}
          </div>
        )}
      </section>

      {/* Lecture immédiate */}
      <section id="scene-numbers" className="bx-paper bx-wrap bx-sec" aria-labelledby="sob-headline">
        <div className="bx-grid" style={{ alignItems: "end" }}>
          <h2 id="sob-headline" className="sob-hero-number" style={at("1 / span 7")}><AnimatedNumber value={headline.devs_active_28d} locale={loc} /></h2>
          <p className="sob-hero-caption" style={at("8 / span 5")}>
            {t("hero.captionStart")} <b>{nf.format(headline.ecosystems)}</b> {t("hero.captionMid")} <b>{nf.format(headline.cities)}</b> {t("hero.captionMid2")} {t("hero.captionEmEnd")}
          </p>
          <div className="bx-facts sob-headline-facts">
            <div className="bx-fact"><span className="bx-num">{nf.format(headline.commits_lifetime)}</span><span>{home("kpi.commits")}</span></div>
            <div className="bx-fact"><span className="bx-num">{nf.format(headline.countries)}</span><span>{home("kpi.countries")}</span></div>
            <div className="bx-fact"><span className="bx-num">{nf.format(headline.ecosystems)}</span><span>{home("kpi.ecosystems")}</span></div>
            <div className="bx-fact"><span className="bx-num">{nf.format(headline.cities)}</span><span>{home("kpi.cities")}</span></div>
          </div>
          <p className="bx-meta">{s("updated")}</p>
        </div>
        {deltas.length > 0 && (
          <div className="bx-grid" style={{ marginTop: "clamp(40px, 5vw, 88px)" }}>
            <h3 className="bx-h3" style={at("1 / span 4")}>{p("deltasTitle")}</h3>
            <div className="bx-table-scroll sob-deltas" style={at("5 / span 8")} tabIndex={0} role="region" aria-label={p("deltasTitle")}>
              <table className="sob-trend-table">
                <thead><tr>
                  <th scope="col">{p("indicator")}</th>
                  <th scope="col">{p("previous")}</th>
                  <th scope="col">{p("current")}</th>
                  <th scope="col">{p("difference")}</th>
                </tr></thead>
                <tbody>{deltas.map((d) => (
                  <tr key={d.metric_key}>
                    <td>{p.has(`metrics.${d.metric_key}`) ? p(`metrics.${d.metric_key}`) : d.metric_key.replaceAll("_", " ")}</td>
                    <td>{d.previous_value == null ? "—" : nf.format(d.previous_value)}</td>
                    <td>{d.current_value == null ? "—" : nf.format(d.current_value)}</td>
                    <td>
                      <DeltaBar relative={d.relative_change} max={maxRelative} />
                      {d.delta == null ? p(`kinds.${d.change_kind}`) : signed.format(d.delta)}
                      {d.relative_change != null && ` (${percent.format(d.relative_change)})`}
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <p className="bx-meta" style={at("5 / span 8")}>{p("deltaNote")}</p>
          </div>
        )}
      </section>

      <SobExplorerProvider
        months={ecoMix.months}
        countries={countryMap.map((c) => c.iso_a3)}
        ecosystems={ecoMix.ecosystems.map((e) => e.id)}
      >
        {/* Relief de l'activité */}
        <section id="scene-relief" className="bx-stone bx-sec" aria-labelledby="sob-relief">
          <div className="bx-wrap bx-grid" style={{ alignItems: "end" }}>
            <h2 id="sob-relief" className="bx-h2" style={at("1 / span 7")} dangerouslySetInnerHTML={{ __html: p.raw("relief.title") as string }} />
            <p className="bx-body" style={at("8 / span 5")}>{p("relief.text")}</p>
          </div>
          <SobRelief countries={scene.countries} />
        </section>

        {/* Évolution : série de toutes les versions publiées */}
        <section id="scene-trend" className="bx-wrap bx-sec" aria-labelledby="sob-trend">
          <div className="bx-grid">
            <div className="bx-stack" style={at("1 / span 4")}>
              <h2 id="sob-trend" className="bx-h2 bx-h2-md">{s("trendTitle")}</h2>
              <p className="bx-body">{s("trendLabel")}</p>
            </div>
            <div style={at("5 / span 8")}>
              <SobTrend
                points={trend}
                locale={loc}
                labels={{ metric: s("trendLabel"), empty: s("trendEmpty"), table: p("table"), date: s("facts.asOf"), scope: p("trendScope"), axis: p.raw("trendAxis") as string }}
              />
            </div>
          </div>
          {versions.length > 1 && (
            <nav aria-labelledby="sob-versions" className="sob-versions-nav">
              <h3 id="sob-versions" className="bx-h3">{p("versions.title")}</h3>
              <ol className="sob-versions" tabIndex={0} aria-labelledby="sob-versions">
                {versions.slice(0, 12).reverse().map((v) => (
                  <li key={v.provider_version}>
                    <Link href={v.is_current ? "/state_of_bib" : `/state_of_bib?version=${encodeURIComponent(v.provider_version)}`} aria-current={v.provider_version === snapshot.version ? "page" : undefined}>
                      <span>{v.as_of_date ? longDate.format(new Date(`${v.as_of_date}T00:00:00Z`)) : v.provider_version}</span>
                      <small>{v.is_current ? p("versions.current") : v.provider_version}</small>
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </section>

        {insight && (
          <section className="bx-paper bx-wrap bx-sec" aria-labelledby="sob-analysis">
            <div className="bx-grid">
              <div className="bx-stack" style={at("1 / span 5")}>
                <p className="bx-eyebrow">{s("analysis")}</p>
                <h2 id="sob-analysis" className="bx-h2 bx-h2-md">{insight.content.title}</h2>
                <p className="bx-meta">{insight.sources[0]?.as_of_date && `${insight.sources[0].as_of_date} · `}{s("analysisNote")}</p>
              </div>
              <div className="bx-stack" style={at("7 / span 6")}>
                <div className="bx-body" style={{ whiteSpace: "pre-line" }}>{insight.content.rendered_body}</div>
                {insight.content.limitations && <p className="bx-note">{insight.content.limitations}</p>}
              </div>
            </div>
          </section>
        )}

        <div className="sob-sticky-filters">
          <div className="bx-wrap"><SobPeriodBar /></div>
        </div>

        {/* Mouvement 1 : globe, puis la même donnée à plat */}
        <section id="scene-atlas" className="bx-wrap" style={{ paddingTop: "var(--sec)", paddingBottom: "clamp(24px, 3vw, 48px)" }}>{movement("m1")}</section>
        <section id="globe" className="bx-dark" aria-label={p("globe.label", { what: p("globe.countries") })}>
          <SobGlobe countries={scene.countries} cities={scene.cities} asOf={asOf} />
        </section>
        <section className="bx-wrap bx-sec" aria-labelledby="sob-flat">
          <h3 id="sob-flat" className="bx-h3" style={{ marginBottom: "1.75rem" }}>{p("globe.flat")}</h3>
          <SobMap map={countryMap} />
        </section>

        {/* Mouvement 2 : villes */}
        <section id="scene-cities" className="bx-paper bx-wrap bx-sec">
          {movement("m2", true)}
          <SobCities cities={scene.cities} />
        </section>

        {/* Mouvement 3 : écosystèmes */}
        {hasEcosystems ? (
          <>
            <section id="scene-ecosystems" className="bx-dark bx-wrap bx-sec">
              {movement("m3")}
              <SobEcoField ecosystems={ecoMix.ecosystems} />
            </section>
            <section className="bx-wrap bx-sec">
              <LazyMount minHeight={760}>
                <SobEcosystems ecosystems={ecoMix.ecosystems} months={ecoMix.months} />
              </LazyMount>
            </section>
          </>
        ) : (
          <section id="scene-ecosystems" className="bx-dark bx-wrap bx-sec">
            <div className="bx-grid">
              <h2 className="bx-h2 bx-h2-md" style={at("1 / span 5")}>{p("eco.emptyTitle")}</h2>
              <p className="bx-body" style={at("7 / span 6")}>{p("eco.empty")}</p>
            </div>
          </section>
        )}

        {/* Mouvement 4 : ancienneté */}
        <section id="scene-cohorts" className="bx-paper bx-wrap bx-sec">
          {movement("m4")}
          <SobStrata cohort={cohort} labels={cohortLabels} />
          <LazyMount minHeight={520}>
            <SobCohort cohort={cohort} labels={cohortLabels} />
          </LazyMount>
        </section>
      </SobExplorerProvider>

      {/* Mouvement 5 : ce que les données montrent et ne montrent pas */}
      <section id="scene-method" className="bx-stone bx-wrap bx-sec">
        {movement("m5")}
        <div className="sob-method-grid">
          {(["sees", "doesnt"] as const).map((k) => (
            <div key={k} className={`sob-method-col ${k}`}>
              <h3 className="bx-h3">{t(`m5.${k}Heading`).replace(/^[✓✕]\s*/, "")}</h3>
              <ul>
                {([1, 2, 3, 4] as const).map((n) => <li key={n} dangerouslySetInnerHTML={{ __html: t.raw(`m5.${k}${n}`) }} />)}
              </ul>
            </div>
          ))}
        </div>
        <div className="bx-actions" style={{ marginTop: "clamp(32px, 4vw, 64px)" }}>
          <Link href="/data-sources" className="ed-btn ed-btn-dark">{s("methodLink")} <Arrow /></Link>
          <Link href="/#newsletter" className="bx-link">{p("newsletter")} <Arrow /></Link>
        </div>
      </section>
    </main>
  )
}
