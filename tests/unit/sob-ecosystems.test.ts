import { describe, expect, it } from "vitest"
import { isTechnicalEcosystem, publicEcosystems } from "@/lib/sob/ecosystems"
import published from "../../data/state-of-bib/current/ecosystem_mix.json"
import type { SobEcosystemMix } from "@/components/state-of-bib/types"

describe("regroupements techniques de la source", () => {
  it.each(["__dup__All Web3 Ecosystems and its Candidates (2023-06-16)", "[Current and Candidates] All Crypto", "[Current and Candidates] Classifier", "All Web3 Ecosystems", "Website Release Cohort", "cohort_snapshot_20250630_105018", "cohort_snapshot_20250629_200600.json", "", null])("écarte %s", (name) => {
    expect(isTechnicalEcosystem(name)).toBe(true)
  })

  it.each(["Ethereum", "Bitcoin", "Solana", "Base", "Celo", "Allora", "All in Bits", "Ethereum Virtual Machine Stack", "Polkadot Network Stack", "Cohere", "JSON-RPC Tools"])("garde %s", (name) => {
    expect(isTechnicalEcosystem(name)).toBe(false)
  })

  it("ne modifie pas les données publiées", () => {
    const before = published.ecosystems.length
    const shown = publicEcosystems(published as SobEcosystemMix)
    expect(shown.ecosystems.every((e) => !isTechnicalEcosystem(e.name))).toBe(true)
    expect(published.ecosystems).toHaveLength(before)
  })
})
