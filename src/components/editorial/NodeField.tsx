"use client"

import { useMemo } from "react"
import * as d3 from "d3"

export interface FieldNode {
  id: string
  label: string
  /** Aire proportionnelle ; toutes les sphères sont égales si la valeur est absente. */
  value: number | null
  valueText?: string
}

/**
 * Sculpture de sphères mates sur fond noir. L'aire suit la valeur quand elle
 * existe ; la position ne porte aucune information et aucun lien n'est tracé.
 * Chaque sphère est un bouton.
 */
export function NodeField({ nodes, label, selected, onSelect }: { nodes: FieldNode[]; label: string; selected: string | null; onSelect: (id: string) => void }) {
  const placed = useMemo(() => {
    const max = Math.max(1, ...nodes.map((n) => n.value ?? 1))
    const circles = d3.packSiblings(nodes.map((n) => ({ n, r: Math.max(0.3, Math.sqrt((n.value ?? max) / max)) + 0.045, x: 0, y: 0 })))
    const x0 = Math.min(...circles.map((c) => c.x - c.r))
    const x1 = Math.max(...circles.map((c) => c.x + c.r))
    const y0 = Math.min(...circles.map((c) => c.y - c.r))
    const y1 = Math.max(...circles.map((c) => c.y + c.r))
    const W = x1 - x0
    const H = y1 - y0
    return {
      ratio: W / H,
      items: circles.map((c) => ({
        ...c.n,
        left: ((c.x - x0) / W) * 100,
        top: ((c.y - y0) / H) * 100,
        size: ((2 * (c.r - 0.045)) / W) * 100,
      })),
    }
  }, [nodes])

  return (
    <div className="bx-field" role="group" aria-label={label} style={{ aspectRatio: placed.ratio.toFixed(4) }}>
      {placed.items.map((n) => (
        <button
          key={n.id}
          type="button"
          className="bx-node"
          aria-pressed={selected === n.id}
          aria-label={n.valueText ? `${n.label}, ${n.valueText}` : n.label}
          style={{ left: `${n.left.toFixed(3)}%`, top: `${n.top.toFixed(3)}%`, width: `${n.size.toFixed(3)}%` }}
          onClick={() => onSelect(n.id)}
        >
          <span>{n.label}</span>
          {n.valueText && <small>{n.valueText}</small>}
        </button>
      ))}
    </div>
  )
}
