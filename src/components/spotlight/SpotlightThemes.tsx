"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { NodeField } from "@/components/editorial/NodeField"

const KEYS = ["i1", "i2", "i3", "i4", "i5", "i6"] as const

/** Sans profil publié : les six repères réels du programme, sans compte ni donnée. */
export function SpotlightThemes() {
  const t = useTranslations("Spotlight.why.items")
  const p = useTranslations("Pub.spotlight")
  const [current, setCurrent] = useState<(typeof KEYS)[number]>("i1")

  return (
    <section className="bx-dark bx-wrap bx-sec" aria-labelledby="sp-ideas">
      <div className="bx-field-wrap">
        <NodeField
          nodes={KEYS.map((k) => ({ id: k, label: t(`${k}.t`), value: null }))}
          label={p("ideasLabel")}
          selected={current}
          onSelect={(id) => setCurrent(id as (typeof KEYS)[number])}
        />
        <div className="bx-field-side">
          <h2 id="sp-ideas" className="bx-h2" dangerouslySetInnerHTML={{ __html: p.raw("ideasTitle") as string }} />
          <p className="bx-body">{p("ideasThemes")}</p>
          <div className="bx-field-now" aria-live="polite">
            <h3 className="bx-h3">{t(`${current}.t`)}</h3>
            <p className="bx-body">{t(`${current}.d`)}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
