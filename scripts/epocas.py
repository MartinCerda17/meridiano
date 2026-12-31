"""Reconstruye la colección geográfica independiente de Meridiano (Python 3 + shapely 2).
Los nombres geográficos son del atlas. Las etapas intermedias son esquemas propios.
SPDX-License-Identifier: GPL-3.0-only
"""

import json
import os
import tempfile
import urllib.request
from functools import lru_cache
from pathlib import Path

from shapely import set_precision
from shapely.geometry import MultiPolygon, Polygon, box, mapping, shape
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

rev = "2bc211ee968eef5706857a171e68c199ae47c80f"
cache = Path(os.getenv("ATLAS_CACHE", tempfile.gettempdir() + "/meridiano-map"))
cache.mkdir(exist_ok=True)
out = Path("docs/epocas")
out.mkdir(exist_ok=True)
base = "https://raw.githubusercontent.com/aourednik/historical-basemaps/" + rev + "/"


@lru_cache(None)
def load(year):
    filename = "world_" + str(year).replace("-", "bc") + ".geojson"
    f = cache / filename
    if not f.exists():
        urllib.request.urlretrieve(base + "geojson/" + filename, f)
    return [
        (row["properties"]["NAME"], row["geometry"])
        for row in json.loads(f.read_text())["features"]
        if row.get("geometry")
    ]


def regions(year, names):
    found = [shape(g).buffer(0) for n, g in load(year) if n in names.split("|")]
    assert found, (year, names)
    return unary_union(found)


def draw(*c):
    return Polygon(list(zip(c[::2], c[1::2]))).buffer(0)


def parts(g):
    if g.geom_type == "Polygon":
        if g.area > 0.001:
            yield orient(g, sign=-1)
    elif hasattr(g, "geoms"):
        for p in g.geoms:
            yield from parts(p)


maps = {}


def save(k, area, year, caption):
    rounded = set_precision(area.simplify(0.044, preserve_topology=True).buffer(0), 0.001)
    geo = MultiPolygon(list(parts(rounded)))
    assert geo.is_valid, k
    assert not geo.is_empty, k
    maps[k] = {
        "type": "Feature",
        "properties": {"id": k, "base": year, "nota": caption},
        "geometry": mapping(geo),
    }


def add(k, y, n, title):
    save(k, regions(y, n), y, title)


# En 1279 la esfera mongola estaba dividida. Las áreas de las campañas previas
# son generalizaciones, no levantamientos históricos de las fronteras.
east = regions(1279, "Great Khanate")
central = regions(1279, "Chagatai Khanate")
west = regions(1279, "Khanate of the Golden Horde")
persia = regions(1279, "Ilkhanate")
tibet = regions(1279, "Tibet")
allm = unary_union([east, central, west, persia, tibet])
steppe = draw(87, 49, 92, 52, 105, 53, 119, 51, 121, 47, 115, 43, 107, 42, 99, 44, 90, 44)
jin = allm.intersection(
    draw(87, 48, 97, 54, 110, 54, 120, 52, 129, 48, 125, 42, 119, 39, 117, 39, 111, 38, 100, 40, 93, 43)
)
south = allm.intersection(
    draw(99, 34, 104, 33, 112, 33, 120, 34, 124, 32, 124, 21, 109, 18, 102, 22, 97, 26)
)
save("m06", steppe, None, "Núcleo de la estepa hacia 1206")
save("m15", jin.union(steppe), 1279, "Estepa y avance hacia el norte de China, esquema de 1215")
seed = allm.intersection(
    draw(
        48,
        42,
        57,
        46,
        70,
        49,
        91,
        53,
        109,
        55,
        121,
        52,
        131,
        49,
        125,
        42,
        117,
        38,
        107,
        36,
        97,
        38,
        83,
        35,
        69,
        31,
        59,
        34,
        48,
        36,
    )
)
save(
    "m20",
    seed.intersection(
        draw(64, 39, 69, 45, 89, 53, 110, 56, 135, 50, 129, 36, 90, 38, 72, 36, 65, 37)
    ).union(steppe),
    1279,
    "Campañas hacia Transoxiana, esquema de 1220",
)
save("m27", seed.union(steppe), 1279, "Dominios al final de la vida de Gengis Kan, hacia 1227")
north_china = east.intersection(
    draw(92, 45, 110, 56, 141, 54, 134, 40, 121, 32, 112, 32, 106, 34, 96, 37)
)
save(
    "m34",
    seed.union(north_china).union(steppe),
    1279,
    "Avance sobre el territorio Jin hacia 1234, esquema",
)
khan = unary_union([east.difference(south), central, west, persia.intersection(box(45, 32, 70, 45))])
save("m41", khan.difference(box(95, 16, 113, 30)), 1279, "Expansión hacia Europa oriental, hacia 1241")
save("m58", allm.difference(south), 1279, "Dominios y áreas tributarias hacia 1259")
for k, a, n in [
    ("yu", east.union(tibet), "Gran Kan y esfera Yuan"),
    ("ch", central, "Kanato de Chagatai"),
    ("or", west, "Horda de Oro y tributarios"),
    ("il", persia, "Ilkanato"),
]:
    save(k, a, 1279, n)
save("norte", steppe, None, "Retirada de la corte Yuan hacia Mongolia, esquema")
add("r0", -400, "Roman Republic", "República romana hacia 400 a. C.")
add("r1", -100, "Roman Republic", "Territorios republicanos hacia 100 a. C.")
add("r2", -1, "Roman Empire", "Roma en tiempos de Augusto, hacia 1 a. C.")
r = regions(100, "Roman Empire")
save("r3", r, 100, "Provincias hacia el año 100")
save(
    "r4",
    r.union(regions(200, "Roman Empire")).union(
        draw(38, 38, 43, 41, 47, 39, 46, 36, 48, 31, 47, 30, 44, 32, 42, 35)
    ),
    [100, 200],
    "Extensión en tiempos de Trajano, hacia 117. Incluye ocupaciones breves",
)
add("ro", 400, "Western Roman Empire", "Occidente hacia 400")
add("re", 400, "Eastern Roman Empire", "Oriente hacia 400")
add("r5", 500, "Eastern Roman Empire", "Imperio romano de Oriente hacia 500")
save(
    "r6",
    draw(28.7, 41.2, 28.78, 40.98, 28.99, 40.99, 29.05, 41.14),
    None,
    "Constantinopla y alrededores, esquema final",
)
save(
    "o26",
    draw(
        28.87, 40.21, 29.19, 40.39, 30.29, 40.47, 30.49, 40.06, 30.27, 39.71, 29.49, 39.72, 29.10, 39.95
    ),
    None,
    "Primer núcleo en Anatolia noroccidental, esquema hacia 1326",
)
early = regions(1492, "Ottoman Empire").intersection(
    draw(21.9, 40, 23, 43.7, 28.3, 44.1, 33, 42.8, 36.3, 41, 35.6, 39, 32, 38.6, 29, 36.6, 24.5, 37.5)
)
save("o53", early, 1492, "Principales áreas en los Balcanes y Anatolia hacia 1453, esquema")
for y in [1530, 1650, 1878, 1914]:
    add("o" + str(y), y, "Ottoman Empire", "Territorios otomanos hacia " + str(y))
add("o20", 1920, "Ottoman Sultanate", "Sultanato hacia 1920, en plena ocupación")
add("es", 1492, "Castille|Aragón", "Coronas de Castilla y Aragón, selección hacia 1492")
add(
    "es1",
    1530,
    "Spain|Viceroyalty of New Spain|Cuba (Spain)|Hispaniola (Spain)",
    "Áreas de colonización hacia 1530",
)
# Los cortes de los Andes señalan la franja de expansión y no el control efectivo de las tierras interiores.
caribe = regions(1530, "Spain|Viceroyalty of New Spain|Cuba (Spain)|Hispaniola (Spain)")
andes = regions(1600, "Viceroyalty of Peru")
save(
    "es33",
    caribe.union(
        andes.intersection(
            draw(-82, -5, -80, -4, -77, -7, -74, -10, -71, -13, -72, -14.5, -76, -12, -80, -9, -82, -6)
        )
    ),
    [1530, 1600],
    "Expansión inicial por los Andes hacia Cusco, esquema de 1533",
)
save(
    "es45",
    caribe.union(
        andes.intersection(
            draw(
                -84, 9, -75, 11, -72, 7, -76, -5, -72, -10, -66, -17, -64, -21, -71, -25, -81, -14, -84, 0
            )
        )
    ),
    [1530, 1600],
    "Centros coloniales y avance hacia el Alto Perú, esquema de 1545",
)
ph = regions(1800, "Philippines")
save(
    "es2",
    regions(
        1600,
        "Spain|Cuba (Spain)|Hispaniola (Spain)|Viceroyalty of Peru|Viceroyalty of New Spain|Florida (Spain)",
    )
    .union(ph)
    .union(regions(1650, "Sicily|Naples|Milan|Sardinia|Franche-Comté")),
    [1600, 1650, 1800],
    "Dominios seleccionados hacia 1600, con Filipinas",
)
save(
    "es3",
    regions(
        1800,
        "Spain|Viceroyalty of Peru|Viceroyalty of New Spain|Viceroyalty of New Granada|Viceroyalty of the Río de la Plata|Luisiana|Florida (Spain)|Philippines",
    )
    .union(regions(1815, "Viceroyalty of New Spain"))
    .union(regions(1800, "Spanish Guinea")),
    [1800, 1815],
    "Principales dominios y reclamaciones hacia 1800",
)
add("es4", 1878, "Spain|Philippines|Spanish Guinea", "Dominios hacia 1878")
add(
    "es5",
    1914,
    "Spain|Spanish Guinea|Spanish Sahara|Spanish Morocco",
    "Selección hacia 1914, tras la pérdida de Cuba, Puerto Rico y Filipinas",
)
uk = "United Kingdom of Great Britain and Ireland"
add(
    "uk0",
    1650,
    "England and Ireland|Virginia|Massachusetts Bay",
    "Inglaterra, Irlanda y dos colonias en 1650",
)
isles = regions(1783, "United Kingdom|Kingdom of Ireland")
coast = regions(1783, "United States of America").intersection(
    draw(-81, 31, -84, 34, -81, 38, -78, 41, -75, 45, -66, 48, -63, 38, -79, 29)
)
save(
    "uk57",
    isles.union(coast).union(regions(1783, "Acadian Peninsula (UK)|Madras")),
    [1783],
    "Islas británicas, colonias de la costa atlántica, Caribe y Madrás, esquema de 1757",
)
save(
    "uk83",
    isles.union(regions(1783, "Quebec|Acadian Peninsula (UK)|Bengal|Madras")),
    1783,
    "Posesiones seleccionadas y área de influencia en Bengala hacia 1783",
)
former = regions(
    1878, uk + "|Canada|Cape Colony|Ceylon|British Guiana|Hong Kong|British Raj|Gold Coast (GB)"
)
# La anexión de la Alta Birmania fue posterior. El corte muestra las principales zonas de influencia.
former = former.difference(draw(93.6, 27, 98, 32, 104, 29, 103, 19, 95.6, 19.5, 93.8, 22.5))
save(
    "uk58",
    former.union(regions(1920, "Australia|New Zealand")),
    [1878, 1920],
    "Selección de dominios y reclamaciones hacia 1858, incluidos los principados de India",
)
dominions = "Canada|Dominion of Newfoundland|Australia|New Zealand|Union of South Africa"
colonies = "British Raj|British Somaliland|Egypt|Sudan|Ceylon|Ghana|Gambia, The|Sierra Leone|Nigeria|Zimbabwe|Zambia|Malawi|Uganda|Botswana|Swaziland|Lesotho|Guyana|Belize|Jamaica|Kenya|Malaysia|Brunei|Papua New Guinea|Fiji|Tonga|Hong Kong|Bahamas|Qatar|Trucial Oman|Barbados|Dominica|Grenada|Trinidad|Saint Lucia|Turks and Caicos Islands|Montserrat|Saint Kitts and Nevis|Antigua and Barbuda"
mandates = "Mandatory Palestine (GB)|Mesopotamia (GB)|Tanzania, United Republic of"
add(
    "uk2",
    1920,
    uk + "|" + colonies,
    "Reino Unido, colonias, protectorados y territorios asociados hacia 1920",
)
add("ukd", 1920, dominions, "Dominios autónomos")
add("ukm", 1920, mandates, "Mandatos y administraciones de posguerra")

after = regions(
    1920, colonies.replace("British Raj|", "").replace("Egypt|", "").replace("Ceylon|", "")
).union(regions(1960, "United Kingdom"))
save("uk4", after, [1920, 1960], "Selección de colonias y protectorados hacia 1950, sin los dominios")
add("uk5", 1960, "United Kingdom|Hong Kong", "Reino Unido y Hong Kong, dos focos del relato")
add("pe", -500, "Achaemenid Empire", "Imperio aqueménida hacia 500 a. C.")
p = regions(-500, "Achaemenid Empire")
save("pe1", p.intersection(box(42, 21, 64, 42)), -500, "Centro iranio, esquema")
save(
    "pe2",
    p.difference(box(20, 12, 34.65, 31.2)),
    -500,
    "Expansión anterior a la anexión de Egipto, esquema",
)
add("mx", 1500, "Aztec Empire", "Esfera tributaria hacia 1500")
save(
    "mx0",
    draw(-99.27, 19.06, -99.38, 19.65, -98.86, 19.81, -98.75, 19.33),
    None,
    "Cuenca de México, esquema",
)
add("in", 1500, "Inca Empire", "Tawantinsuyu hacia 1500")
save(
    "in0",
    regions(1500, "Inca Empire").intersection(
        draw(-75.6, -14.2, -75.3, -13.0, -74.3, -12.3, -73.0, -12.4, -71.7, -12.8, -70.8, -13.6, -70.2, -14.7, -70.1, -15.7, -71.0, -16.2, -72.4, -16.2, -73.7, -15.8, -74.9, -15.1)
    ),
    1500,
    "Centro andino, esquema",
)
save(
    "in1",
    regions(1500, "Inca Empire").intersection(box(-80, -29, -60, -4)),
    1500,
    "Expansión en los Andes, esquema",
)
for y in [1200, 1300, 1400, 1500]:
    add("ma" + str(y), y, "Mali", "Región de Malí hacia " + str(y))
e = regions(-1500, "Egypt")
save("eg", e, -1500, "Núcleo del Nilo, referencia geográfica")
save(
    "eg2",
    e.union(
        draw(31.8, 30.6, 34.2, 31.4, 35.3, 34.5, 35.9, 36.1, 38, 36.5, 37.1, 33.3, 35.2, 29.4, 33.8, 28.3)
    ).union(draw(30.8, 23.7, 31, 20.9, 29.7, 19.3, 32, 17.7, 34.6, 18.2, 34, 20, 32.3, 22.9)),
    -1500,
    "Reino Nuevo, corredor nubio y expansión levantina, esquema",
)
save(
    "su",
    draw(43.7, 32.7, 44.6, 33.35, 45.8, 33.1, 47, 32.2, 47.84, 30.7, 46.34, 30.5, 44.84, 31.13),
    None,
    "Área cultural sumeria del sur de Mesopotamia",
)
add("gr", -500, "Greek city-states", "Polis y asentamientos griegos seleccionados hacia 500 a. C.")
add("gr2", -400, "Greek city-states|Greek colonies", "Polis y colonias seleccionadas hacia 400 a. C.")
add("my", 400, "Maya chiefdoms and states", "Área cultural maya, referencia del Clásico")
add("my2", 1200, "Maya city-states", "Algunos centros del Posclásico hacia 1200")
add("ha", -200, "Han Empire", "Han occidental hacia 200 a. C.")
add("ha2", -1, "Han", "Han occidental hacia 1 a. C.")
add("ha3", 100, "Han", "Han oriental hacia 100")
add("alx", -323, "Empire of Alexander", "Conquistas de Alejandro hacia 323 a. C.")
# El mapa de 300 a. C. aún muestra a Antígono, vencido en Ipso en 301. Aquí sus tierras pasan a los vencedores.
# A Seleuco se le quita lo que cedió a los mauryas hacia 303. Chipre y las ciudades griegas quedan fuera.
ante = regions(-300, "Kingdom of Antigonus")
add("alk", -300, "Kingdom of Kassander", "Macedonia y el norte de Grecia, de Casandro")
save(
    "all",
    regions(-300, "Kingdom of Lysimachus").union(
        ante.intersection(draw(25.9, 36.6, 25.9, 41.5, 33.5, 41.5, 34.5, 39.5, 33.5, 37.4, 32.6, 35.9, 29, 35.9, 28.5, 36.4))
    ),
    -300,
    "Tracia y Asia Menor, de Lisímaco, esquema",
)
save(
    "alp",
    regions(-300, "Ptolemaic Kingdom").union(
        ante.intersection(draw(33.9, 30, 33.9, 33.3, 35, 34.6, 35.9, 34.6, 36.7, 33.4, 36.7, 29.5))
    ),
    -300,
    "Egipto y el sur del Levante, de Ptolomeo, esquema",
)
save(
    "als",
    regions(-300, "Seleucid Kingdom")
    .union(
        ante.intersection(
            draw(33.5, 41.5, 34.5, 39.5, 33.5, 37.4, 32.6, 35.9, 35.2, 35.9, 35, 34.6, 35.9, 34.6, 36.7, 33.4, 36.7, 29.5, 44, 29.5, 44, 41.5)
        )
    )
    .difference(draw(61.8, 24, 63.5, 29, 65.4, 33, 68.3, 35.3, 71, 36.4, 76, 37.5, 76, 22, 61.8, 22)),
    -300,
    "De Siria a Bactriana, de Seleuco, esquema",
)
# El mapa de 700 conserva a los sasánidas, vencidos en 651, y omite el Magreb: los omeyas van en src/zonas.js.
# El mapa de 1600 repite el contorno mogol de 1530, que además incluye Cachemira. Este esquema junta lo que Akbar sumó.
save(
    "moa",
    regions(1530, "Mughal Empire|Islamic and Hindu states|Bengal|Rajputana").intersection(
        draw(64, 38.5, 64, 27, 68, 23.5, 69, 20.5, 74, 20.2, 80, 21.2, 84.5, 20.2, 87.5, 21, 92.6, 21.5, 94, 28, 84, 38.5)
    ),
    1530,
    "Dominios de Akbar y reinos rajputs aliados, hacia 1605, esquema",
)
add("mog", 1700, "Mughal Empire", "Dominios mogoles hacia 1700")
add("je1", 1000, "Khmer Empire", "Dominios jemeres hacia 1000")
add("je2", 1200, "Khmer Empire", "Dominios y zonas de influencia hacia 1200")
add("je5", 1200, "Champa City States", "Champa, provincia jemer de 1203 a 1220")
save(
    "je6",
    regions(1200, "Khmer Empire").intersection(
        draw(101.6, 8, 101.6, 14.3, 102.2, 15.4, 103.4, 16.3, 109, 16.3, 109, 8)
    ),
    1200,
    "Hacia 1296, ya sin Lopburi ni el centro de Tailandia, esquema",
)
add("je4", 1400, "Khmer Empire", "Dominios jemeres hacia 1400")

def trim(x):
    if isinstance(x, float):
        return round(x, 3)
    if isinstance(x, (tuple, list)):
        return [trim(a) for a in x]
    if isinstance(x, dict):
        return {k: trim(v) for k, v in x.items()}
    return x


collection = {
    "type": "FeatureCollection",
    "license": "GPL-3.0-only",
    "source": "historical-basemaps · A. Ourednik & contributors · " + rev,
    "features": list(maps.values()),
}
(out / "tierras.js").write_text(
    "/* GPL-3.0-only · Consulte CARTOGRAFIA.md */\nwindow.ATLAS_HISTORICO="
    + json.dumps(trim(collection), ensure_ascii=False, separators=(",", ":"))
    + ";\n"
)
print(len(maps), "áreas y cortes")
