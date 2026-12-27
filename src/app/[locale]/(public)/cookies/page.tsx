import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { useTranslations } from "next-intl"
import { LegalPage } from "@/components/pages/LegalPage"


export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "cookies.metadata" })
  return { title: t("title"), description: t("description") }
}

export default function CookiesPage() {
  const t = useTranslations("cookies")

  const sections = (["intro", "usage", "types", "choices", "changes", "contact"] as const).map((k) => ({ id: k, title: t(`sections.${k}.title`) }))

  return (
    <LegalPage title={t("header.title")} updated={t("header.lastUpdated")} sections={sections}>

            {/* 1 */}
            <section id="intro" className="legal-section">
              <h2 className="legal-heading">{t("sections.intro.title")}</h2>
              <p className="text-base">{t("sections.intro.p1")}</p>
              <p className="text-base" style={{ marginTop: "1rem" }}>
                {t("sections.intro.p2")}
              </p>
            </section>

            {/* 2 */}
            <section id="usage" className="legal-section">
              <h2 className="legal-heading">{t("sections.usage.title")}</h2>

              <p className="text-base">{t("sections.usage.intro")}</p>

              {["essential", "analytics", "personalization", "security"].map((key) => (
                <p key={key} className="text-base" style={{ marginTop: "1rem" }}>
                  <strong>{t(`sections.usage.${key}Title`)}</strong>{" "}
                  {t(`sections.usage.${key}`)}
                </p>
              ))}
            </section>

            {/* 3 */}
            <section id="types" className="legal-section">
              <h2 className="legal-heading">{t("sections.types.title")}</h2>

              {["necessary", "analytics", "functional", "thirdparty"].map((key) => (
                <p key={key} className="text-base" style={{ marginTop: "1rem" }}>
                  <strong>{t(`sections.types.${key}Title`)}</strong>{" "}
                  {t(`sections.types.${key}`)}
                </p>
              ))}
            </section>

            {/* 5 */}
            <section id="choices" className="legal-section">
              <h2 className="legal-heading">{t("sections.choices.title")}</h2>

              <p className="text-base">{t("sections.choices.p1")}</p>

              <p className="text-base" style={{ marginTop: "1rem" }}>
                <strong>{t("sections.choices.browserTitle")}</strong>{" "}
                {t("sections.choices.browser")}
              </p>

              <p className="text-base" style={{ marginTop: "1rem" }}>
                <strong>{t("sections.choices.bannerTitle")}</strong>{" "}
                {t("sections.choices.banner")}
              </p>

              <p className="text-base" style={{ marginTop: "1rem" }}>
                {t("sections.choices.p2")}
              </p>
            </section>

            {/* 6 */}
            <section id="changes" className="legal-section">
              <h2 className="legal-heading">{t("sections.changes.title")}</h2>
              <p className="text-base">{t("sections.changes.p1")}</p>
            </section>

            {/* 7 */}
            <section id="contact" className="legal-section">
              <h2 className="legal-heading">{t("sections.contact.title")}</h2>

              <p className="text-base">
                {t("sections.contact.p1")}{" "}
                <a
                  href="mailto:contact@anbachain.org"
                  style={{ color: "var(--accent)" }}
                >
                  contact@anbachain.org
                </a>
              </p>
            </section>
    </LegalPage>
  )
}
