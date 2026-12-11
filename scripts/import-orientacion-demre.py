"""Import validated weighting rows from the official 2027 PDF (pdftotext -layout)."""
import argparse
import json
import re
from collections import Counter
from pathlib import Path

PDF = "https://acceso.mineduc.cl/wp-content/uploads/2026/10/oferta-202730-10-26_compressed-1.pdf"
OUTPUT = Path(__file__).resolve().parents[1] / "web/public/orientacion-admision-2027.json"
CELL = re.compile(r"\S+(?: \S+)*")
NUMBER = re.compile(r"\d+(?:[,.]\d+)?")
EMPTY = re.compile(r"-{2,}")
CODE = re.compile(r"^ {0,12}(\d{5}) {2,}")


def center(match):
    return (match.start()+match.end())/2


def value(text):
    if NUMBER.fullmatch(text):
        return float(text.replace(",", "."))
    return None


def heading(lines, text):
    matches = [center(found) for line in lines if (found := re.search(text, line)) and found.start() >= 35]
    return matches[0] if matches else None


def cell_at(parts, x, distance=6):
    if x is None:
        return None
    best = min(parts, key=lambda m: abs(center(m)-x))
    return best.group() if abs(center(best)-x) <= distance else None


def parse(text):
    all_rows = {}
    duplicates = set()
    totals = Counter()
    for page, block in enumerate(text.split("\f"), 1):
        if "PROGRAMA ACADÉMICO" not in block or "VACANTES" not in block:
            continue
        lines = block.splitlines()
        history, science, m2, weighted, average = (
            heading(lines, label) for label in
            (r"HISTORIA Y\b",r"\bCIENCIAS\s*$",r"MATEMÁTICA 2 \(M2\)",r"PONDERADO MÍNIMO",r"PUNTAJE PROMEDIO")
        )
        for line in lines:
            prefix = CODE.match(line)
            if not prefix:
                continue
            code = prefix[1]
            totals["rows"] += 1
            parts = list(CELL.finditer(line))
            if None in (history, science, m2, weighted, average):
                continue
            hist = cell_at(parts, history)
            sci = cell_at(parts, science)
            math_two = cell_at(parts, m2)
            if any(item is None or not (NUMBER.fullmatch(item) or EMPTY.fullmatch(item)) for item in (hist,sci,math_two)):
                continue
            hist_ix = next((i for i,m in enumerate(parts) if m.group()==hist and abs(center(m)-history)<=6),0)
            first = parts[hist_ix-4:hist_ix] if hist_ix>=5 else []
            if len(first)!=4 or any(not NUMBER.fullmatch(m.group()) for m in first):
                continue
            w = [int(m.group()) for m in first]+[int(value(x) or 0) for x in (hist,sci,math_two)]
            either = any(m.group().lower()=="o" and history<center(m)<science for m in parts)
            if any(x>100 for x in w) or sum(w)-(min(w[4:6]) if either else 0)!=100:
                continue
            if either and (not w[4] or not w[5] or w[4]!=w[5]):
                continue
            weighted_cell=cell_at(parts, weighted)
            average_cell=cell_at(parts, average)
            if any(item is None or not (NUMBER.fullmatch(item) or EMPTY.fullmatch(item)) for item in (weighted_cell,average_cell)):
                continue
            floor, mean=value(weighted_cell),value(average_cell)
            if any(x is not None and not 100<=x<=1000 for x in (floor,mean)):
                continue
            special=any(m.group().upper() in {"SI","SÍ","X"} and m2<center(m)<weighted for m in parts)
            offer=[page,w,either,floor,mean,special]
            if code in all_rows:
                duplicates.add(code)
            else:
                all_rows[code]=offer
    for code in duplicates:
        del all_rows[code]
    return all_rows,totals["rows"]


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("layout",type=Path)
    args=parser.parse_args()
    options, rows=parse(args.layout.read_text())
    if len(options)<1900:
        raise ValueError(f"Incomplete extraction: {len(options)}")
    assert options["15160"][1:5]==[[15,20,10,35,10,10,10],True,600,485]
    assert options["19079"][1:5]==[[10,35,10,30,10,10,5],True,None,568]
    assert options["11083"][1:5]==[[10,20,15,20,0,35,0],False,None,458]
    document={"year":2027,"source":PDF,"rows":rows,"programs":options}
    OUTPUT.write_text(json.dumps(document,ensure_ascii=False,separators=(",",":"),sort_keys=True)+"\n")
    print(f"{len(options)} códigos verificados de {rows} filas detectadas.")


if __name__=="__main__":
    main()
