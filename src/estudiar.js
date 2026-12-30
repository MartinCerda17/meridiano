import { C, R, all, src, val, format, fmt } from './datos.js'
function pick(a) {
  return a[Math.floor(Math.random() * a.length)]
}
function shuffle(values) {
  let out = values.slice()
  for (let i = out.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
const bank = [
  {
    pc: '¿Cuál de estos países produjo más por habitante en 2024, medido en dólares corrientes?',
    gdp: '¿Qué economía tuvo el PIB nominal más alto en 2024?',
    exp: '¿Dónde representaron las exportaciones una mayor proporción del PIB en 2024?',
    mfg: '¿Dónde representó la manufactura una mayor proporción del PIB en 2024?',
  },
  {
    school:
      '¿Dónde acumulaban más años de escolaridad, en promedio, los adultos de 25 años o más en 2024?',
    edu: '¿Dónde fue mayor el gasto público en educación como porcentaje del PIB en 2024?',
    life: '¿Dónde fue mayor la esperanza de vida al nacer en 2024?',
    hdi: '¿Cuál de estos países tuvo un índice de desarrollo humano más alto en 2024?',
  },
  {
    sun: '¿Dónde aportó la energía solar una mayor fracción de la electricidad en 2024?',
    clean: '¿Qué país generó una mayor proporción de su electricidad con renovables en 2024?',
    elec: '¿En qué país se generó más electricidad durante 2024?',
    forest: '¿Dónde cubrían los bosques una mayor parte del territorio en 2024?',
    grain: '¿Qué país produjo más toneladas de cereales en 2024?',
  },
]
function numeric(group) {
  const k = pick(Object.keys(group)),
    pool = all
      .filter((c) => c.main && val(c, k, 2024) > 0)
      .sort((a, b) => val(b, k, 2024) - val(a, k, 2024))
  const n = Math.floor(pool.length * 0.4),
    hi = pick(pool.slice(0, n)),
    lo = pick(pool.slice(n + 1))
  return {
    question: group[k],
    options: shuffle([hi, lo]),
    correct: hi.id,
    detail: (c) => format(k, val(c, k, 2024), true),
    source: src(hi, k),
  }
}
export function studyRound() {
  let r = pick(Object.values(R).filter((x) => x.prod)),
    [a, d] = shuffle(r.ranks.slice(0, 6))
      .slice(0, 2)
      .sort((a, b) => b[1] - a[1])
  if (a[1] === d[1]) d = r.ranks.at(-1)
  let roles = {
    TWN: '¿Dónde está la sede de TSMC, fabricante de chips diseñados por otras empresas?',
    NLD: '¿En qué país está la planta de ASML en Veldhoven donde se fabrican equipos de litografía?',
    KOR: '¿En qué país tienen su sede Samsung Electronics y SK hynix, empresas que fabrican chips de memoria?',
  }
  let key = pick(Object.keys(roles))
  return shuffle([
    {
      question:
        '¿Qué país produjo más ' + r.name.toLowerCase() + ' en 2025 según las estimaciones del USGS?',
      options: shuffle([C[a[0]], C[d[0]]]),
      correct: a[0],
      detail: (c) => fmt(r.prod[c.id], 0) + ' toneladas',
      source: r.source,
      photo: r.obj,
    },
    ...bank.map(numeric),
    {
      question: roles[key],
      options: shuffle([C[key], C[pick(Object.keys(roles).filter((k) => k !== key))]]),
      correct: key,
      detail: (c) => R.chips.roles[c.id],
      photo: 'chip',
      source:
        key === 'NLD'
          ? [
              'ASML · Veldhoven',
              'https://www.asml.com/en/careers/working-at-asml/netherlands/manufacturing',
            ]
          : key === 'TWN'
            ? [
                'TSMC · Informe anual 2024',
                'https://investor.tsmc.com/sites/ir/annual-report/2024/2024%20Annual%20Report%20E.pdf',
              ]
            : R.chips.source,
    },
  ])
}
