import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { useTranslations } from "next-intl"
import { LegalPage } from "@/components/pages/LegalPage"


export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "privacy.metadata" })
  return { title: t("title"), description: t("description") }
}

export default function PrivacyPage() {
  const t = useTranslations("privacy")

  const sections = (["collect", "usage", "sharing", "blockchain", "transfer", "security", "rights", "retention", "links", "changes", "contact"] as const).map((k) => ({ id: k, title: t(`sections.${k}.title`) }))

  return (
    <LegalPage title={t("header.title")} updated={t("header.lastUpdated")} sections={sections}>

            {/* 1 */}
            <section id="collect" className="legal-section">
              <h2 className="legal-heading">{t("sections.collect.title")}</h2>

              <p className="text-base">{t("sections.collect.intro")}</p>

              <p className="text-base" style={{ marginTop: "1rem" }}>
                <strong>{t("sections.collect.providedTitle")}</strong>{" "}
                {t("sections.collect.provided")}
              </p>

              <p className="text-base" style={{ marginTop: "1rem" }}>
                <strong>{t("sections.collect.contentTitle")}</strong>{" "}
                {t("sections.collect.content")}
              </p>

              <p className="text-base" style={{ marginTop: "1rem" }}>
                <strong>{t("sections.collect.autoTitle")}</strong>{" "}
                {t("sections.collect.auto")}
              </p>

              <p className="text-base" style={{ marginTop: "1rem" }}>
                <strong>{t("sections.collect.web3Title")}</strong>{" "}
                {t("sections.collect.web3")}
              </p>
            </section>

            {/* 2 */}
            <section id="usage" className="legal-section">
              <h2 className="legal-heading">{t("sections.usage.title")}</h2>

              <p className="text-base">{t("sections.usage.intro")}</p>

              {[
                "p1","p2","p3","p4","p5","p6","p7"
              ].map((key) => (
                <p key={key} className="text-base">
                  • {t(`sections.usage.${key}`)}
                </p>
              ))}
            </section>

            {/* 3 */}
            <section id="sharing" className="legal-section">
              <h2 className="legal-heading">{t("sections.sharing.title")}</h2>

              <p className="text-base">{t("sections.sharing.p1")}</p>
              <p className="text-base" style={{ marginTop: "1rem" }}>{t("sections.sharing.p2")}</p>
              <p className="text-base" style={{ marginTop: "1rem" }}>{t("sections.sharing.p3")}</p>
              <p className="text-base" style={{ marginTop: "1rem" }}>{t("sections.sharing.p4")}</p>
            </section>

            {/* 4 */}
            <section id="blockchain" className="legal-section">
              <h2 className="legal-heading">{t("sections.blockchain.title")}</h2>

              <p className="text-base">{t("sections.blockchain.p1")}</p>
              <p className="text-base" style={{ marginTop: "1rem" }}>{t("sections.blockchain.p2")}</p>
            </section>

            {/* 5 */}
            <section id="transfer" className="legal-section">
              <h2 className="legal-heading">{t("sections.transfer.title")}</h2>

              <p className="text-base">{t("sections.transfer.p1")}</p>
              <p className="text-base" style={{ marginTop: "1rem" }}>{t("sections.transfer.p2")}</p>
            </section>

            {/* 6 */}
            <section id="security" className="legal-section">
              <h2 className="legal-heading">{t("sections.security.title")}</h2>

              <p className="text-base">{t("sections.security.p1")}</p>
              <p className="text-base" style={{ marginTop: "1rem" }}>{t("sections.security.p2")}</p>
              <p className="text-base" style={{ marginTop: "1rem" }}>{t("sections.security.p3")}</p>
            </section>

            {/* 7 */}
            <section id="rights" className="legal-section">
              <h2 className="legal-heading">{t("sections.rights.title")}</h2>

              <p className="text-base">{t("sections.rights.intro")}</p>

              {["r1","r2","r3","r4","r5","r6"].map((key) => (
                <p key={key} className="text-base">
                  • {t(`sections.rights.${key}`)}
                </p>
              ))}
            </section>

            {/* 8 */}
            <section id="retention" className="legal-section">
              <h2 className="legal-heading">{t("sections.retention.title")}</h2>
              <p className="text-base">{t("sections.retention.p1")}</p>
            </section>

            {/* 9 */}
            <section id="links" className="legal-section">
              <h2 className="legal-heading">{t("sections.links.title")}</h2>
              <p className="text-base">{t("sections.links.p1")}</p>
            </section>

            {/* 10 */}
            <section id="changes" className="legal-section">
              <h2 className="legal-heading">{t("sections.changes.title")}</h2>
              <p className="text-base">{t("sections.changes.p1")}</p>
            </section>

            {/* 11 */}
            <section id="contact" className="legal-section">
              <h2 className="legal-heading">{t("sections.contact.title")}</h2>

              <p className="text-base">
                {t("sections.contact.p1")}
                <a
                  href="mailto:contact@anbachain.org"
                  style={{ color: "var(--accent)", marginLeft: "0.5rem" }}
                >
                  contact@anbachain.org
                </a>
              </p>
            </section>
    </LegalPage>
  )
}
