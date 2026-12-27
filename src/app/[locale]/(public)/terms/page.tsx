import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { useTranslations } from "next-intl"
import { LegalPage } from "@/components/pages/LegalPage"


export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "terms.metadata" })
  return { title: t("title"), description: t("description") }
}

export default function TermsPage() {
  const t = useTranslations("terms")

  const sections = (["publisher", "hosting", "ip", "liability", "financial", "law", "modifications", "contact"] as const).map((k) => ({ id: k, title: t(`sections.${k}.title`) }))

  return (
    <LegalPage title={t("header.title")} updated={t("header.lastUpdated")} sections={sections}>

          {/* 1. Publisher */}
          <section id="publisher" className="legal-section">
            <h2 className="legal-heading">
              {t("sections.publisher.title")}
            </h2>

            <p className="text-base">
              <strong className="legal-strong">
                {t("sections.publisher.content.organization")}
              </strong>{" "}
              Black in Blockchain
              <br />

              <strong className="legal-strong">
                {t("sections.publisher.content.legalForm")}
              </strong>{" "}
              Non-profit organization (OBNL) registered in Canada
              <br />

              <strong className="legal-strong">
                {t("sections.publisher.content.registration")}
              </strong>{" "}
              <br />

              <strong className="legal-strong">
                {t("sections.publisher.content.office")}
              </strong>{" "}
              <br />

              <strong className="legal-strong">
                {t("sections.publisher.content.email")}
              </strong>{" "}
              contact@anbachain.org
              <br />

              <strong className="legal-strong">
                {t("sections.publisher.content.representative")}
              </strong>
            </p>
          </section>

          {/* 2. Hosting */}
          <section id="hosting" className="legal-section">
            <h2 className="legal-heading">
              {t("sections.hosting.title")}
            </h2>

            <p className="text-base">
              <strong className="legal-strong">
                {t("sections.hosting.frontend")}
              </strong>
              <br />
              Vercel Inc. — 340 S Lemon Ave #4133, Walnut, CA 91789, United States
              <br />
              <a
                href="https://vercel.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--accent)" }}
              >
                vercel.com
              </a>
            </p>

            <p className="text-base" style={{ marginTop: "1rem" }}>
              <strong className="legal-strong">
                {t("sections.hosting.backend")}
              </strong>
              <br />
              Supabase Inc.
            </p>

            <p className="text-base" style={{ marginTop: "1rem" }}>
              <strong className="legal-strong">
                {t("sections.hosting.backend")}
              </strong>
              <br />
              AWS
            </p>
          </section>

          {/* 3. IP */}
          <section id="ip" className="legal-section">
            <h2 className="legal-heading">
              {t("sections.ip.title")}
            </h2>

            <p className="text-base">
              {t("sections.ip.p1")}
            </p>

            <p className="text-base" style={{ marginTop: "1rem" }}>
              {t("sections.ip.p2")}
            </p>
          </section>

          {/* 4. Liability */}
          <section id="liability" className="legal-section">
            <h2 className="legal-heading">
              {t("sections.liability.title")}
            </h2>

            <p className="text-base">
              {t("sections.liability.p1")}
            </p>

            <p className="text-base" style={{ marginTop: "1rem" }}>
              {t("sections.liability.p2")}
            </p>
          </section>

          {/* 5. Financial */}
          <section id="financial" className="legal-section">
            <h2 className="legal-heading">
              {t("sections.financial.title")}
            </h2>

            <p className="text-base">
              {t("sections.financial.p1")}
            </p>

            <p className="text-base" style={{ marginTop: "1rem" }}>
              {t("sections.financial.p2")}
            </p>
          </section>

          {/* 6. Law */}
          <section id="law" className="legal-section">
            <h2 className="legal-heading">
              {t("sections.law.title")}
            </h2>

            <p className="text-base">
              {t("sections.law.p1")}
            </p>
          </section>

          {/* 7. Modifications */}
          <section id="modifications" className="legal-section">
            <h2 className="legal-heading">
              {t("sections.modifications.title")}
            </h2>

            <p className="text-base">
              {t("sections.modifications.p1")}
            </p>
          </section>

          {/* 8. Contact */}
          <section id="contact" className="legal-section">
            <h2 className="legal-heading">
              {t("sections.contact.title")}
            </h2>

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
