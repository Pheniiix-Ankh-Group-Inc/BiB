"use client"

import { useLocale, useTranslations } from "next-intl"
import type { SceneCity } from "@/lib/sob/scene"
import { useSobExplorer } from "./SobExplorer"

/** Villes en terrasses : barres à base zéro, chaque rang oriente le globe. */
export function SobCities({ cities }: { cities: SceneCity[] }) {
  const t = useTranslations("StateOfBib.m2")
  const p = useTranslations("Pub.sob")
  const locale = useLocale()
  const { city, setCity, reducedMotion } = useSobExplorer()
  const nf = new Intl.NumberFormat(locale)
  const max = Math.max(1, ...cities.map((c) => c.devs_active_28d))

  return (
    <div>
      <p className="bx-note" style={{ marginBottom: "1.75rem" }}>{p("citiesScope")}</p>
      <ol className="sob-cities">
        {cities.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              className="sob-city-row"
              aria-pressed={city === c.id}
              onClick={() => {
                const next = city === c.id ? null : c.id
                setCity(next)
                if (next && c.at) document.getElementById("globe")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" })
              }}
            >
              <span className="sob-city-rank">{String(c.rank).padStart(2, "0")}</span>
              <span className="sob-city-name">{c.city}<em>{c.country}</em></span>
              <span className="sob-city-bar" style={{ width: `${((c.devs_active_28d / max) * 100).toFixed(1)}%` }} aria-hidden="true" />
              <span className="sob-city-count"><b>{nf.format(c.devs_active_28d)}</b> {t("devs")}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
