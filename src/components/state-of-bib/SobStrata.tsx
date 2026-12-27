"use client"

import { useMemo } from "react"
import { useLocale, useTranslations } from "next-intl"
import type { SobCohort } from "./types"
import { COHORT_KEYS, cohortSeries, type CohortKey } from "@/lib/sob/explore"
import { useSobExplorer } from "./SobExplorer"
import { useMonthLabel } from "./SobEcosystems"

const FACE: Record<CohortKey, [front: string, side: string, top: string, text: string]> = {
  devs_0_1y: ["#D9C49A", "#C4AD7F", "#E8D9B8", "#141414"],
  devs_1_2y: ["#8A6A2F", "#6F5424", "#A5854A", "#FFFFFF"],
  devs_2y_plus: ["#1C1B19", "#0E0E0D", "#3A3833", "#F5F1E9"],
}

/** Trois strates au dernier mois affiché : l'épaisseur de chaque strate est sa part exacte. */
export function SobStrata({ cohort, labels }: { cohort: SobCohort; labels: Record<CohortKey, { short: string; name: string }> }) {
  const t = useTranslations("Pub.sob.strata")
  const locale = useLocale()
  const month = useMonthLabel()
  const { filters } = useSobExplorer()
  const last = useMemo(() => cohortSeries(cohort, { ...filters, cohorts: [...COHORT_KEYS] }).filter((p) => p.total && COHORT_KEYS.every((k) => p.values[k] !== null)).at(-1), [cohort, filters])
  if (!last?.total) return null
  const nf = new Intl.NumberFormat(locale)
  const pf = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 })
  // Les plus anciens forment le socle, les nouveaux venus le sommet.
  const H = 300
  const layers = COHORT_KEYS.map((k, i) => {
    const total = last.total as number
    const before = COHORT_KEYS.slice(0, i).reduce((a, b) => a + (last.values[b] as number) / total, 0)
    const share = (last.values[k] as number) / total
    return { k, share, y: 70 + before * H, h: share * H }
  })

  return (
    <figure className="bx-strata">
      <figcaption className="bx-h3">{t("title", { month: month(last.month) })}</figcaption>
      <div>
        <svg viewBox="0 0 640 390" aria-hidden="true">
          {[...layers].reverse().map(({ k, y, h }) => {
            const [front, side, top] = FACE[k]
            return (
              <g key={k} stroke="#FAF8F4" strokeWidth="1.5" strokeLinejoin="round">
                <path d={`M10 ${y} L150 ${y - 60} H630 L490 ${y} Z`} fill={top} />
                <path d={`M10 ${y} H490 V${y + h} H10 Z`} fill={front} />
                <path d={`M490 ${y} L630 ${y - 60} V${y + h - 60} L490 ${y + h} Z`} fill={side} />
              </g>
            )
          })}
        </svg>
        <dl>
          {layers.map(({ k, share }) => (
            <div key={k}>
              <dt><span style={{ background: FACE[k][0] }} aria-hidden="true" />{labels[k].short} · {labels[k].name}</dt>
              <dd><b className="bx-num">{pf.format(share)}</b> {nf.format(last.values[k] as number)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="bx-note">{t("note")}</p>
    </figure>
  )
}
