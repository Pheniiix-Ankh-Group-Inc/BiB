import { getTranslations, setRequestLocale } from "next-intl/server"
import { Header } from "@/components/sections/Header"
import { Footer } from "@/components/sections/Footer"

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

/** Coquille du site public : la classe « pub » active la charte de public.css. */
export default async function PublicLayout({ children, params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "Pub.common" })

  return (
    <div className="pub">
      <a href="#contenu" className="bx-skip">{t("skip")}</a>
      <Header />
      <div id="contenu" tabIndex={-1}>{children}</div>
      <Footer />
    </div>
  )
}
