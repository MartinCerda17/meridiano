"""Lee BACI HS17 y HS22 y la tabla NCM_SH del MDIC, y agrupa cada año en bloques.

Los bloques quedan en la carpeta «bloques» junto a los insumos, fuera del repositorio.
Después, scripts/empacar.mjs une los ocho años en los archivos que descarga el atlas.
"""
import csv
import gzip
import itertools
import json
import sys
from collections import Counter
from pathlib import Path

import duckdb

src = Path(sys.argv[1])
out = src / 'bloques'
year = int(sys.argv[2]) if len(sys.argv) > 2 else 2024
assert 2017 <= year <= 2024
hs = 17 if year < 2022 else 22
if year < 2024:
    out = out / f'y{year}'
out.mkdir(exist_ok=True, parents=True)
def table(name):
    with (src / name).open(encoding='utf8', newline='') as f:
        return list(csv.DictReader(f))

iso = {int(c['country_code']): c['country_iso3'] for c in table('country_codes_V202601.csv')}
# BACI 490 es "Other Asia, nes". La interfaz distingue la aproximación de un dato exclusivo.
assert iso[490] == 'S19'
iso[490] = 'TWN'
with (src / 'NCM_SH.csv').open(encoding='latin1', newline='') as f:
    names = {r['CO_SH6']: ' '.join(r['NO_SH6_ESP'].split()).replace('Â«','«').replace('Â»','»') for r in csv.DictReader(f, delimiter=';')}

# Descripciones breves para subpartidas ausentes de NCM_SH.
names.update(dict(line.split(' ', 1) for line in """070955 Hongos matsutake frescos o refrigerados
240419 Otros productos con sucedáneos del tabaco o de la nicotina para inhalación sin combustión
284520 Boro enriquecido en boro-10 y sus compuestos
284530 Litio enriquecido en litio-6 y sus compuestos
284540 Helio-3
293141 Metilfosfonato de dimetilo
293142 Propilfosfonato de dimetilo
293143 Etilfosfonato de dietilo
293144 Ácido metilfosfónico
293146 Derivados organofosforados sin halogenar del tipo tripropiltrioxatrifosfinano
293147 Derivados organofosforados sin halogenar del tipo dioxafosfinano
293151 Dicloruro metilfosfónico
293152 Dicloruro propilfosfónico
293153 Derivados organofosforados halogenados de 3-cloropropilo y nitrotrifluorometilfenilo
293336 4-anilino-N-fenetilpiperidina (ANPP)
293337 N-fenetil-4-piperidona (NPP)
382712 Mezclas con hidrobromofluorocarburos (HBFC)
382713 Mezclas con tetracloruro de carbono
382714 Mezclas con 1,1,1-tricloroetano
382720 Mezclas con halones 1211, 1301 o 2402
382739 Otras mezclas con derivados halogenados de metano, etano o propano, sin CFC
382740 Mezclas con bromometano o bromoclorometano, sin CFC
440714 Madera aserrada de coníferas del grupo Hem-fir
810921 Circonio en bruto o polvo con menos de una parte de hafnio por 500 en peso
810931 Desperdicios y desechos de circonio con menos de una parte de hafnio por 500 en peso
810939 Los demás desperdicios y desechos de circonio
811261 Desperdicios y desechos de cadmio
854914 Desechos de pilas y acumuladores sin clasificar
854921 Residuos electrónicos con componentes específicos para recuperar metales preciosos
870122 Tractores de carretera para semirremolques, híbridos diésel
870123 Tractores de carretera para semirremolques, híbridos de encendido por chispa
870442 Vehículos de carga híbridos diésel de más de 5 t y hasta 20 t
870443 Vehículos de carga híbridos diésel de más de 20 t
870452 Vehículos de carga híbridos de encendido por chispa de más de 5 t
970531 Piezas de colección de interés numismático de más de 100 años""".splitlines()))

db = duckdb.connect(config={'threads': 3})
db.execute("""CREATE TABLE flows AS SELECT i, j, k, CAST(v * 1000 AS BIGINT) AS usd
FROM read_csv(?, header=true, columns={'t':'INTEGER','i':'INTEGER','j':'INTEGER',
'k':'VARCHAR','v':'DECIMAL(20,3)','q':'VARCHAR'}) WHERE t = ?""",
           [str(src / f'BACI_HS{hs}_Y{year}_V202601.csv'), year])
numbers = [r[0] for r in db.execute('SELECT i FROM flows UNION SELECT j FROM flows ORDER BY 1').fetchall()]
ids = [iso[i] for i in numbers]
if year < 2024:
    ids = json.loads(Path('datos/comercio.json').read_text())['ids']
assert len(set(ids)) == len(ids) == 226
idx = {n: ids.index(iso[n]) for n in numbers}
assert len(set(idx.values())) == len(numbers)
records, grand_total = db.execute('SELECT count(*),sum(usd) FROM flows').fetchone()
print(year, len(numbers), records, grand_total, flush=True)
countries = [[[], []] for _ in ids]
pairs = [dict() for _ in ids]
products = []
written = set()

def write(key, data):
    if not isinstance(data, bytearray):
        data = json.dumps(data, separators=(',', ':')).encode()
    path = out / (key + '.bin')
    path.write_bytes(gzip.compress(data, compresslevel=6, mtime=0))
    written.add(path)

def put(buf, n):
    """Entero sin signo con grupos de 7 bits, menos significativo primero."""
    while n >= 128:
        buf.append((n & 127) | 128)
        n >>= 7
    buf.append(n)

def rows():
    while batch := db.fetchmany(100000):
        yield from batch

# Una fila por par para la vista inicial de todas las mercancías.
total = bytearray()
for i, j, usd in db.execute('SELECT i,j,SUM(usd) FROM flows GROUP BY i,j ORDER BY i,j').fetchall():
    total.extend((idx[i], idx[j]))
    put(total, usd)
write('total', total)
db.execute('SELECT k,i,j,usd FROM flows ORDER BY k,i,j')
block = bytearray()
pack = 0
for code, group in itertools.groupby(rows(), key=lambda r: r[0]):
    if len(block) >= (460000 if year == 2024 else 148000):
        write('p' + str(pack), block)
        pack += 1
        block = bytearray()
    start = len(block)
    exp, imp = Counter(), Counter()
    p = len(products)
    prev = None
    for n, (_, i, j, usd) in enumerate(group, 1):
        a, b = idx[i], idx[j]
        assert (a, b) != prev and a != b and usd > 0
        prev = a, b
        exp[a] += usd
        imp[b] += usd
        block.extend((a, b))
        put(block, usd)
        # Índice inverso. Permite descubrir los productos entre cualquier par de socios.
        buf = pairs[a].setdefault(b, bytearray())
        put(buf, p)
        put(buf, usd)
    for direction, sums in enumerate([exp, imp]):
        for country, value in sums.items():
            countries[country][direction].append((p, value))
    assert names[code]
    products.append([code, names[code], pack, start, n, sum(exp.values())])
write('p' + str(pack), block)
assert sum(r[4] for r in products) == records and sum(r[5] for r in products) == grand_total
if year == 2024:
    assert len(products) == 5606 and records == 11250411 and grand_total == 22944492970774
for a, country in enumerate(countries):
    write('c' + str(a), country)
    buf = bytearray()
    for b, values in sorted(pairs[a].items()):
        buf.append(b)
        put(buf, len(values))
        buf.extend(values)
    write('b' + str(a), buf)
if year == 2024:
    meta = dict(ids=ids, products=products, year=year, version='202601')
    Path('datos/comercio.json').write_text(json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + '\n')
else:
    modern = dict((p[0], p[1]) for p in json.loads(Path('datos/comercio.json').read_text())['products'])
    for p in products:
        if p[1] == modern.get(p[0]):
            p[1] = None  # La interfaz reutiliza la descripción de 2024.
    meta = dict(year=year, hs=hs, products=products, records=records, usd=grand_total)
    Path(f'datos/serie{year}.json').write_text(json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + '\n')
print(year, len(products), 'productos,', len(written), 'archivos,', sum(x.stat().st_size for x in written), 'bytes')
