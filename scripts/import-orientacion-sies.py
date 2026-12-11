"""Build the searchable public catalogue from Mi Futuro's annual workbook.
Usage: python scripts/import-orientacion-sies.py path/to/2026.xlsx [DEMRE layout text]
"""
import argparse
import hashlib
import json
import re
from collections import Counter
from pathlib import Path

from openpyxl import load_workbook

SOURCE = "https://www.mifuturo.cl/bases-de-datos-de-oferta-academica/"
FIELDS = (
    "Código Único", "Nombre Carrera", "Área Carrera Genérica", "Nombre IES",
    "Tipo Institución 1", "Región Sede", "Comuna Sede", "Nombre Sede",
    "Área del conocimiento", "Modalidad", "Jornada", "Tipo Carrera",
    "Nombre Título", "Nivel Carrera", "Requisito Ingreso", "Demre",
    "Régimen", "Duración formal del Régimen", "Vacantes Semestre Uno",
    "Vacantes Semestre Dos", "Formato Valor", "Matrícula Anual", "Arancel Anual",
)
OUTPUT = Path(__file__).resolve().parents[1] / "web/public/orientacion-sies"
SHARD_SIZE = 400
DEMRE_TABLE_ROW = re.compile(r"^[ ]{0,12}(\d{5}) {2,}(.+)$")


def demre_index(file):
    if not file:
        return {}
    pages = {}
    for page, content in enumerate(file.read_text().split("\f"), 1):
        if "PROGRAMA ACADÉMICO" not in content or "VACANTES" not in content:
            continue
        for line in content.splitlines():
            row = DEMRE_TABLE_ROW.match(line)
            if row and len(re.findall(r"\b\d+\b", row[2])) >= 6:
                pages.setdefault(row[1], page)
    return pages


def save(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path)
    parser.add_argument("demre_text", type=Path, nargs="?")
    args = parser.parse_args()
    pages = demre_index(args.demre_text)
    book = load_workbook(args.workbook, read_only=True, data_only=True)
    data = iter(book.active.values)
    header = next(data)
    positions = {name: header.index(name) for name in (*FIELDS, "Año", "Nivel Global", "Vigencia")}
    records = []
    codes = set()
    for row in data:
        get = lambda name: row[positions[name]]
        if get("Nivel Global") != "Pregrado" or get("Vigencia") != "Vigente con estudiantes nuevos":
            continue
        code = get("Código Único")
        if get("Año") != "OFE_2026" or not code or code in codes:
            raise ValueError(f"Inconsistent SIES offer: {code}")
        codes.add(code)
        records.append([get(field) for field in FIELDS])
    book.close()
    if len({row[5] for row in records}) != 16 or len(records) < 10000:
        raise ValueError("Incomplete national source")
    records.sort(key=lambda row: (row[1], row[3], row[5], row[0]))
    strings = {}
    for row in records:
        for value in row[1:15]:
            if value not in strings:
                strings[value] = len(strings)
    encoded = []
    for row in records:
        code = str(row[15]) if row[15] else None
        encoded.append([row[0],*[strings[value] for value in row[1:15]],*row[15:],pages.get(code)])
    OUTPUT.mkdir(parents=True, exist_ok=True)
    shards = [encoded[i:i+SHARD_SIZE] for i in range(0, len(encoded), SHARD_SIZE)]
    for index, shard in enumerate(shards):
        save(OUTPUT / f"oferta-{index:02}.json", shard)
    save(OUTPUT / "indice.json", {
        "year": 2026, "source": SOURCE,
        "sha256": hashlib.sha256(args.workbook.read_bytes()).hexdigest(),
        "offers": len(records), "institutions": len({row[3] for row in records}),
        "groups": len({row[2] for row in records}), "regions": sorted({row[5] for row in records}),
        "types": sorted(Counter(row[4] for row in records)), "areas": sorted({row[8] for row in records}),
        "shards": len(shards), "strings": list(strings), "fields": [*FIELDS, "Página DEMRE 2027"],
        "demreReferences": sum(row[-1] is not None for row in encoded),
    })
    print(f"{len(records)} ofertas, {len(shards)} archivos, {sum(row[-1] is not None for row in encoded)} referencias DEMRE.")


if __name__ == "__main__":
    main()
