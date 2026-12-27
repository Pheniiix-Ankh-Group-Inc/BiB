"""Regroupements techniques de la source à ne pas présenter comme des écosystèmes.

La table « ecosystems » du fournisseur contient aussi des ensembles internes :
copies (« __dup__… »), instantanés de cohorte (« cohort_snapshot_… »), listes de
candidats (« [Current and Candidates] … ») et totaux (« All Web3 Ecosystems »).
Ils regroupent presque tous les développeurs et occupaient tout le classement.
La règle est partagée avec le site : data/ecosystem-rules.json.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

RULES_PATH = Path(__file__).resolve().parent.parent / "data" / "ecosystem-rules.json"
PATTERNS: list[str] = json.loads(RULES_PATH.read_text(encoding="utf-8"))["technical_name_patterns"]
TECHNICAL_NAME = "|".join(f"(?:{p})" for p in PATTERNS)
_COMPILED = re.compile(TECHNICAL_NAME, re.IGNORECASE)


def is_technical(name: str | None) -> bool:
    return name is None or bool(_COMPILED.search(name))


def register_public_ecosystems(con) -> int:
    """Crée la table temporaire public_ecosystems ; renvoie le nombre d'ensembles écartés."""
    con.execute("DROP TABLE IF EXISTS public_ecosystems")
    pattern = TECHNICAL_NAME.replace("'", "''")
    con.execute(f"""
        CREATE TEMP TABLE public_ecosystems AS
        SELECT id, name FROM ecosystems
        WHERE name IS NOT NULL AND NOT regexp_matches(name, '{pattern}', 'i')
    """)
    return con.execute("SELECT (SELECT count(*) FROM ecosystems) - (SELECT count(*) FROM public_ecosystems)").fetchone()[0]
