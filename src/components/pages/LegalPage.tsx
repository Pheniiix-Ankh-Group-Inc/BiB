import type { ReactNode } from "react"
import { useTranslations } from "next-intl"

/** Gabarit des textes juridiques : titre, date, sommaire ancré, colonne de lecture. */
export function LegalPage({ title, updated, sections, children }: { title: string; updated: string; sections: { id: string; title: string }[]; children: ReactNode }) {
  const t = useTranslations("Pub.common")
  return (
    <main>
      <section className="bx-open bx-stack">
        <h1 className="bx-h1 bx-h1-md">{title}</h1>
        <p className="bx-meta">{updated}</p>
      </section>
      <div className="bx-doc">
        <nav className="bx-doc-toc" aria-labelledby="toc-title">
          <h2 id="toc-title">{t("contents")}</h2>
          <ol>{sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ol>
        </nav>
        <div className="legal-content">{children}</div>
      </div>
    </main>
  )
}
