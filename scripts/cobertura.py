"""Detecta rupturas de serie en la tabla I de la OMA para SA 2022."""
import sys
import re
import json
from pathlib import Path
import pymupdf

codes = set()
with pymupdf.open(sys.argv[1]) as doc:
    for page in doc:
        for x, y, _, _, word, *_ in page.get_text('words'):
            if x < 140 and re.match(r'\d{4}\.\d\d', word):
                codes.add(word[:7].replace('.', ''))
assert len(codes) == 537
def catalog(file):
    return {p[0] for p in json.loads(Path(file).read_text())['products']}
hs22 = set.union(catalog('datos/comercio.json'), *(catalog(f'datos/serie{y}.json') for y in (2022, 2023)))
hs17 = set.union(*(catalog(f'datos/serie{y}.json') for y in range(2017, 2022)))
# Solo señalamos códigos idénticos en ambas ediciones que cambiaron de alcance.
cut = sorted(hs17 & hs22 & codes)
Path('datos/cambios.json').write_text(json.dumps(cut)+'\n')
print(len(hs17 & hs22 - codes), 'series continuas y', len(cut), 'cambios con el mismo código')
