import Image from "next/image"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Arrow } from "@/components/editorial/Arrow"
import { Crumbs, at } from "@/components/editorial/layout"

export const FOUNDERS = [
  { slug: "fadjiah", ns: "fadjiah", image: "/images/fadjiah_collin_mazile.jpg", linkedin: "https://www.linkedin.com/in/fadjiahcollin" },
  { slug: "brice", ns: "brice", image: "/images/brice_mimifir.jpg", linkedin: "https://www.linkedin.com/in/brice-mimifir" },
] as const

/** Paragraphes de la biographie validée, regroupés en chapitres (textes inchangés). */
const CHAPTERS = {
  brice: { path: ["p1", "p4"], expertise: ["p2", "p3"], vision: ["p5"] },
  fadjiah: { path: ["p1", "p2"], expertise: ["p3", "p4"], vision: ["p5", "p6"] },
} as const

/** Profil d'un fondateur : portrait, rôle et biographie en trois chapitres. */
export async function FounderProfile({ locale, ns }: { locale: string; ns: "brice" | "fadjiah" }) {
  const { image, linkedin } = FOUNDERS.find((f) => f.ns === ns)!
  const other = FOUNDERS.find((f) => f.ns !== ns)!
  const [t, o, s, p, c, about] = await Promise.all([
    getTranslations({ locale, namespace: ns }),
    getTranslations({ locale, namespace: other.ns }),
    getTranslations({ locale, namespace: "Site.about" }),
    getTranslations({ locale, namespace: "Pub.founders" }),
    getTranslations({ locale, namespace: "Pub.common" }),
    getTranslations({ locale, namespace: "Institutional.about" }),
  ])

  return (
    <main>
      <section className={`bx-split bx-split-portrait bx-split-tall${ns === "brice" ? " bx-split-flip" : ""}`} aria-labelledby="founder-name">
        <div className="bx-split-media">
          <Image src={image} alt={t("name")} fill priority sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: "cover", objectPosition: "center 22%" }} />
        </div>
        <div className="bx-split-text">
          <Crumbs locale={locale} items={[{ label: c("founders"), href: "/fondateurs" }, { label: t("name") }]} />
          <h1 id="founder-name" className="bx-h1 bx-h1-md">{t("name")}</h1>
          <p className="bx-lede">{t("role")}</p>
          <a href={linkedin} target="_blank" rel="noopener noreferrer" className="bx-link" aria-label={s("linkedinOf", { name: t("name") })}>{s("linkedin")} ↗</a>
        </div>
      </section>

      {(["path", "expertise", "vision"] as const).map((k) => (
        <section key={k} className={`bx-wrap bx-sec bx-grid${k === "expertise" ? " bx-paper" : ""}`} aria-labelledby={`founder-${k}`}>
          <h2 id={`founder-${k}`} className="bx-h2 bx-h2-md" style={at("1 / span 4")}>{p(k)}</h2>
          <div className="bx-stack" style={at("6 / span 7")}>
            {CHAPTERS[ns][k].map((n, i) => <p key={n} className={k === "vision" && i === 0 ? "bx-statement" : "bx-lede"}>{t(`bio.${n}`)}</p>)}
          </div>
        </section>
      ))}

      <section className="bx-stone bx-wrap bx-sec bx-grid" style={{ alignItems: "end" }} aria-labelledby="founder-next">
        <div style={at("1 / span 7")}>
          <p className="bx-eyebrow" style={{ marginBottom: "0.75rem" }}>{p("other")}</p>
          <h2 id="founder-next" className="bx-h2"><Link href={`/fondateurs/${other.slug}`}>{o("name")}</Link></h2>
        </div>
        <div className="bx-actions" style={at("8 / span 5")}>
          <Link href={`/fondateurs/${other.slug}`} className="ed-btn ed-btn-dark">{s("readProfile")} <Arrow /></Link>
          <Link href="/fondateurs" className="bx-link">{p("all")}</Link>
          <Link href="/mission" className="bx-link">{about("missionLink")}</Link>
        </div>
      </section>
    </main>
  )
}
