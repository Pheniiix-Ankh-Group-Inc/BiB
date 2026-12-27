"use client"

import Image from "next/image"
import { useState } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Arrow } from "@/components/editorial/Arrow"
import type { SpotlightProfile } from "@/lib/spotlight/gallery"

/** Portrait vedette 50/50 ; un sélecteur de noms apparaît s'il y a plusieurs profils. */
export function SpotlightFeatured({ profiles }: { profiles: SpotlightProfile[] }) {
  const t = useTranslations("Pub.spotlight")
  const [i, setI] = useState(0)
  const p = profiles[i]

  return (
    <section id="featured" className="bx-split bx-split-portrait bx-split-tall" aria-labelledby="sp-featured">
      <div className="bx-split-media">
        {p.media && <Image key={p.id} src={p.media.src} alt={p.media.alt} fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: "cover", objectPosition: "center 25%" }} />}
        {p.media?.credit && <p className="bx-split-cap">© {p.media.credit}</p>}
      </div>
      <div className="bx-split-text">
        <h2 id="sp-featured" className="bx-h3">{t("featuredTitle")}</h2>
        {profiles.length > 1 && (
          <div className="sob-seg" role="group" aria-label={t("featuredTitle")}>
            {profiles.map((x, n) => <button key={x.id} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{x.title}</button>)}
          </div>
        )}
        <div className="bx-stack" aria-live="polite">
          <p className="bx-h2">{p.title}</p>
          <p className="bx-meta">{[p.sector, p.stage, p.city, p.country].filter(Boolean).join(" · ")}</p>
          <p className="bx-lede">{p.summary}</p>
          {p.storyHref && <Link href={p.storyHref} className="ed-btn ed-btn-dark">{t("read")} <Arrow /></Link>}
        </div>
      </div>
    </section>
  )
}
