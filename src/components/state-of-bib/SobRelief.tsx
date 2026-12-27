"use client"

import { useMemo } from "react"
import { useLocale, useTranslations } from "next-intl"
import type { SceneCountry } from "@/lib/sob/scene"
import { countryStats } from "@/lib/sob/explore"
import { ReliefScene } from "@/components/editorial/ReliefScene"
import { useSobExplorer } from "./SobExplorer"

/** Relief relié aux filtres : région, métrique et pays sélectionné. */
export function SobRelief({ countries }: { countries: SceneCountry[] }) {
  const t = useTranslations("Pub.sob")
  const m = useTranslations("SobExplore.filters.metrics")
  const locale = useLocale()
  const { filters, update } = useSobExplorer()
  const { region, metric, country } = filters
  const points = useMemo(() => {
    const stats = countryStats(countries, { region, metric })
    return countries.flatMap((c) => {
      const s = stats.get(c.iso_a3)
      return s ? [{ id: s.iso, label: s.name, value: s.value, at: c.at }] : []
    })
  }, [countries, region, metric])
  const max = Math.max(0, ...points.map((p) => p.value ?? 0))
  const label = m(metric)

  return (
    <ReliefScene
      points={points}
      region={region}
      locale={locale}
      named={10}
      selected={country}
      onSelect={(id) => update({ country: id === country ? null : id })}
      labels={{
        scene: t("relief.label", { metric: label }),
        scale: t("relief.scale", { value: `${new Intl.NumberFormat(locale).format(max)} (${label})` }),
        note: t("relief.note"),
        empty: t("relief.empty"),
        table: t("table"),
        country: t("relief.country"),
        metric: label,
      }}
    />
  )
}
