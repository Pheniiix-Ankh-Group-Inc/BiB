import Image, { getImageProps } from "next/image"
import { getTranslations } from "next-intl/server"
import { VISUALS, visual, type VisualKey } from "@/lib/editorial/visuals"

type Ratio = "21x9" | "3x1" | "4x5" | "4x3" | "3x2" | "pano" | "fill"

/**
 * Visuel éditorial optimisé (AVIF/WebP via next/image, dimensions réservées).
 * « fill » occupe tout le parent positionné. Ne rend rien tant que le
 * fichier autorisé n'est pas déposé (voir visuals.ts).
 */
export async function EditorialImage({
  name,
  locale,
  ratio,
  sizes,
  priority = false,
  className,
}: {
  name: VisualKey
  locale: string
  ratio: Ratio
  sizes: string
  priority?: boolean
  className?: string
}) {
  const v = visual(name)
  if (!v) return null
  const t = await getTranslations({ locale, namespace: "Visuals" })
  const common = { alt: t(v.alt), fill: true, sizes, priority, fetchPriority: priority ? ("high" as const) : undefined, style: { objectPosition: v.focus } }
  return (
    <div className={`ed-media ed-media-${ratio}${className ? ` ${className}` : ""}`}>
      {v.mobile ? <ArtDirected desktop={getImageProps({ ...common, src: v.file }).props} mobile={getImageProps({ ...common, src: v.mobile }).props} /> : <Image {...common} src={v.file} alt={common.alt} />}
    </div>
  )
}

type ImgProps = ReturnType<typeof getImageProps>["props"]

function ArtDirected({ desktop, mobile }: { desktop: ImgProps; mobile: ImgProps }) {
  const { alt, ...img } = desktop
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />
      <img {...img} alt={alt} />
    </picture>
  )
}

/** Légende honnête : photo d'illustration (avec crédit) ou visuel d'ambiance généré. */
export async function visualCaption(name: VisualKey, locale: string): Promise<string> {
  const t = await getTranslations({ locale, namespace: "Pub.common" })
  const { kind, author, provider } = VISUALS[name].source
  if (kind === "ambiance") return t("ambiance")
  return `${t("illustration")}${author ? ` ${t("photo")} : ${author} / ${provider}.` : ""}`
}

export function hasVisual(name: VisualKey): boolean {
  return visual(name) !== null
}
