"use client"

import Image from "next/image"
import { useMemo, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Arrow } from "@/components/editorial/Arrow"
import { NodeField } from "@/components/editorial/NodeField"
import { usePrefersReducedMotion } from "@/lib/dom/motion"
import { NO_FILTERS, SPOTLIGHT_SORTS, facet, filterProfiles, type SpotlightFilters, type SpotlightProfile, type SpotlightSort } from "@/lib/spotlight/gallery"

/**
 * « Idées en réseau » (sphères de secteurs) et galerie des profils publiés,
 * avec les mêmes filtres. Aucun montant n'est affiché : le type des profils
 * n'en comporte pas. Les profils gardés vivent en mémoire, le temps de la
 * visite : ni compte, ni stockage, ni mesure.
 */
export function SpotlightExplorer({ profiles }: { profiles: SpotlightProfile[] }) {
  const t = useTranslations("Pub.spotlight")
  const locale = useLocale()
  const reduced = usePrefersReducedMotion()
  const gallery = useRef<HTMLElement>(null)
  const [f, setF] = useState<SpotlightFilters>(NO_FILTERS)
  const [kept, setKept] = useState<ReadonlySet<string>>(new Set())

  const sectors = useMemo(() => facet(profiles, "sector"), [profiles])
  const regions = useMemo(() => facet(profiles, "region"), [profiles])
  const stages = useMemo(() => facet(profiles, "stage"), [profiles])
  const nodes = useMemo(() => sectors.map((s) => ({ id: s.value, label: s.value, value: s.count, valueText: t("profiles", { n: s.count }) })), [sectors, t])
  const shown = useMemo(() => filterProfiles(profiles, f, locale), [profiles, f, locale])
  const set = (patch: Partial<SpotlightFilters>) => setF((c) => ({ ...c, ...patch }))
  const pick = (sector: string) => {
    set({ sector: f.sector === sector ? "" : sector })
    gallery.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
  }
  const toggle = (id: string) =>
    setKept((c) => {
      const n = new Set(c)
      if (!n.delete(id)) n.add(id)
      return n
    })
  const hasDates = profiles.some((p) => p.publishedAt)

  return (
    <>
      <section className="bx-dark bx-wrap bx-sec" aria-labelledby="sp-ideas">
        <div className="bx-field-wrap">
          <NodeField nodes={nodes} label={t("sector")} selected={f.sector || null} onSelect={pick} />
          <div className="bx-field-side">
            <h2 id="sp-ideas" className="bx-h2" dangerouslySetInnerHTML={{ __html: t.raw("ideasTitle") as string }} />
            <p className="bx-body">{t("ideasSectors")}</p>
            <ul className="bx-chips">
              {sectors.map((s) => (
                <li key={s.value}><button type="button" aria-pressed={f.sector === s.value} onClick={() => pick(s.value)}>{s.value} <span>{s.count}</span></button></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section ref={gallery} id="galerie" className="bx-sec" aria-labelledby="sp-gallery">
        <div className="bx-wrap">
          <h2 id="sp-gallery" className="bx-h2" dangerouslySetInnerHTML={{ __html: t.raw("galleryTitle") as string }} />
          <div className="bx-filters" role="search">
            <label className="sob-control">
              <span>{t("search")}</span>
              <input className="ed-input" type="search" value={f.q} onChange={(e) => set({ q: e.target.value })} />
            </label>
            {([["sector", sectors], ["region", regions], ["stage", stages]] as const).map(([k, list]) =>
              list.length > 0 ? (
                <label key={k} className="sob-control">
                  <span>{t(k)}</span>
                  <select className="ed-input" value={f[k]} onChange={(e) => set({ [k]: e.target.value })}>
                    <option value="">{t("all")}</option>
                    {list.map((o) => <option key={o.value} value={o.value}>{o.value}</option>)}
                  </select>
                </label>
              ) : null,
            )}
            <label className="sob-control">
              <span>{t("sort")}</span>
              <select className="ed-input" value={f.sort} onChange={(e) => set({ sort: e.target.value as SpotlightSort })}>
                {SPOTLIGHT_SORTS.filter((s) => s !== "recent" || hasDates).map((s) => <option key={s} value={s}>{t(`sorts.${s}`)}</option>)}
              </select>
            </label>
            <button type="button" className="ed-btn ed-btn-line" onClick={() => setF(NO_FILTERS)}>{t("reset")}</button>
          </div>
          <p className="bx-body" role="status">{shown.length === 0 ? t("none") : t("profiles", { n: shown.length })}</p>
        </div>
        <ul className="bx-mosaic">
          {shown.map((p) => {
            const meta = [p.sector, p.stage].filter(Boolean).join(" · ")
            const place = [p.city, p.country].filter(Boolean).join(", ")
            return (
              <li key={p.id} className="bx-tile">
                <div className="bx-zoom bx-tile-media">
                  {p.media && <Image src={p.media.src} alt={p.media.alt} fill sizes="(max-width: 767px) 100vw, 58vw" />}
                  <button type="button" className="bx-round" aria-pressed={kept.has(p.id)} aria-label={t(kept.has(p.id) ? "saved" : "save", { name: p.title })} onClick={() => toggle(p.id)}>
                    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2.5h10v13l-5-3.6-5 3.6z" fill={kept.has(p.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4" /></svg>
                  </button>
                </div>
                <div className="bx-tile-text">
                  {meta && <p className="bx-meta">{meta}</p>}
                  <h3 className="bx-h2 bx-h2-md">{p.storyHref ? <Link href={p.storyHref}>{p.title}</Link> : p.title}</h3>
                  <p className="bx-body bx-clamp">{p.summary}</p>
                  {place && <p className="bx-meta">{place}</p>}
                  {p.media?.credit && <p className="bx-meta">© {p.media.credit}</p>}
                  {p.storyHref && <Link href={p.storyHref} className="bx-link"><span>{t("read")}<span className="sr-only"> : {p.title}</span></span> <Arrow /></Link>}
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
