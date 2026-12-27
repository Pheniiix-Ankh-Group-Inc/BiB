import { routing } from "@/i18n/routing";
import "../globals.css"
import "../state-of-bib.css"
import "../public.css"
import { SiteAnalytics } from "@/components/analytics/SiteAnalytics";
import { setRequestLocale }  from "next-intl/server";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { Bodoni_Moda, Cormorant_Garamond, Inter } from "next/font/google"

// Bodoni Moda (grands titres), Cormorant Garamond (titres et citations), Inter (texte), servies localement
// par next/font (compatible avec la CSP « font-src 'self' »).
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" })
const serif = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-serif", display: "swap", weight: ["500"], style: ["normal", "italic"], preload: false })
const display = Bodoni_Moda({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["400"], style: ["normal", "italic"] })


type Props = {
  children: React.ReactNode,
  params: Promise<{ locale: string }>
}

export function generateStaticParams() {
  return routing.locales.map(locale => ({ locale }))
}

export default async  function LocaleLayout({ children, params }: Props) {
    const { locale } = await params;

    if ( !hasLocale(routing.locales, locale)) {
      notFound();
    }

    setRequestLocale(locale);

  return (
    <html lang={locale}>
      <body suppressHydrationWarning className={`${display.variable} ${serif.variable} ${sans.variable}`}>
        <NextIntlClientProvider>
          {children}
          {/* Audience (Web Analytics) et Core Web Vitals (Speed Insights), URL assainies. */}
          <SiteAnalytics />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
