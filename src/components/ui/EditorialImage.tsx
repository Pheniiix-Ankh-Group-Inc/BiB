import Image from "next/image"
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
  return (
    <div className={`ed-media ed-media-${ratio}${className ? ` ${className}` : ""}`}>
      <Image
        src={v.file}
        alt={t(v.alt)}
        fill
        sizes={sizes}
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        style={{ objectPosition: v.focus }}
      />
    </div>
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
