import { useTranslations } from "next-intl"
import NextLink from "next/link"
import { Link } from "@/i18n/navigation"

/**
 * Pied de page noir. Uniquement des pages publiées : /membership reste
 * accessible par son adresse mais n'est pas mise en avant tant qu'elle est
 * en préparation.
 */
export function Footer() {
  const t = useTranslations("Site.footer")
  const p = useTranslations("Pub")
  const nav = useTranslations("Site.nav")
  const pages = useTranslations("Site.pages.items")

  return (
    <footer className="ed-footer">
      <p className="bx-sign" aria-hidden="true">
        Black <em>in</em> Blockchain
      </p>
      <div className="bx-foot">
        <p>{p("footer.tagline")}</p>
        <nav aria-labelledby="foot-explore">
          <h2 id="foot-explore">{t("explore")}</h2>
          <Link href="/state_of_bib">{nav("stateOfBib")}</Link>
          <Link href="/startup-spotlight">{nav("spotlight")}</Link>
          <Link href="/resources">{pages("resources.title")}</Link>
        </nav>
        <nav aria-labelledby="foot-community">
          <h2 id="foot-community">{p("footer.community")}</h2>
          <Link href="/evenements">{nav("events")}</Link>
          <Link href="/en-action">{nav("inAction")}</Link>
          <Link href="/#newsletter">{t("newsletter")}</Link>
        </nav>
        <nav aria-labelledby="foot-information">
          <h2 id="foot-information">{p("footer.information")}</h2>
          <Link href="/about">{nav("about")}</Link>
          <Link href="/mission">{pages("mission.title")}</Link>
          <Link href="/fondateurs">{p("common.founders")}</Link>
          <Link href="/press">{pages("press.title")}</Link>
          <Link href="/contact">{pages("contact.title")}</Link>
        </nav>
        <nav aria-labelledby="foot-legal">
          <h2 id="foot-legal">{t("legal")}</h2>
          <Link href="/terms">{t("terms")}</Link>
          <Link href="/privacy">{t("privacy")}</Link>
          <Link href="/cookies">{t("cookies")}</Link>
          <Link href="/data-sources">{t("dataSources")}</Link>
        </nav>
      </div>
      <div className="bx-foot-end">
        <span>{t("copyright", { year: new Date().getFullYear() })}</span>
        {/* Accès interne (hors routage de langue) : lien Next.js sans préfixe de langue vers /login. */}
        <NextLink href="/login" className="ed-footer-team" rel="nofollow" prefetch={false}>
          {t("team")}
        </NextLink>
      </div>
    </footer>
  )
}
