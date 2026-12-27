"use client"

import { useMemo } from "react"
import { useLocale, useTranslations } from "next-intl"
import type { SobEcosystem } from "./types"
import { NodeField } from "@/components/editorial/NodeField"
import { useSobExplorer } from "./SobExplorer"

/** Écosystèmes en sphères : même sélection que les courbes et le classement. */
export function SobEcoField({ ecosystems }: { ecosystems: SobEcosystem[] }) {
  const t = useTranslations("Pub.sob.eco")
  const locale = useLocale()
  const { filters, update } = useSobExplorer()
  const nodes = useMemo(() => {
    const nf = new Intl.NumberFormat(locale)
    return ecosystems.map((e) => ({ id: String(e.id), label: e.name, value: e.devs_recent, valueText: t("devs", { n: nf.format(e.devs_recent) }) }))
  }, [ecosystems, locale, t])
  const current = nodes.find((n) => n.id === String(filters.ecosystem))

  return (
    <div className="bx-field-wrap">
      <NodeField
        nodes={nodes}
        label={t("label")}
        selected={current?.id ?? null}
        onSelect={(id) => update({ ecosystem: filters.ecosystem === Number(id) ? null : Number(id) })}
      />
      <div className="bx-field-side">
        <div aria-live="polite" className="bx-field-now">
          {current && (
            <>
              <p className="bx-h3">{current.label}</p>
              <p className="bx-body">{current.valueText}</p>
            </>
          )}
        </div>
        <p className="bx-body">{t("note")}</p>
        <p className="bx-body">{t("names")}</p>
      </div>
    </div>
  )
}
