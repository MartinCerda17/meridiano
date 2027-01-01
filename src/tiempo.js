import { Play, Pause, ChevronLeft, ChevronRight, Repeat2 } from 'lucide'
import { fmt, compact } from './datos.js'
export function timeline({ $, b, I, icon, onSelect, cancel }) {
  const box = $('timeline')
  const speeds = [1, 1.5, 2, 0.5]
  let speed = 0,
    loop = false,
    playing = false,
    year,
    years = [],
    values = [],
    clock,
    drag = false,
    generation = 0,
    // Cómo se escribe un monto, cuánto puede moverse por su redondeo y qué se dice de un año sin monto.
    modo = {
      breve: (v) => '$' + compact(v, 2),
      exacto: (v) => fmt(v, 0) + ' USD',
      holgura: () => 0,
      hueco: () => 'Sin registro',
    }
  const percent = (current, prior) => {
    if (!prior || !current) return ''
    // Si el cambio cabe en el redondeo no se sabe ni hacia dónde fue: no se escribe.
    const duda = (current / prior) * (modo.holgura(current) + modo.holgura(prior)) * 100,
      real = (current / prior - 1) * 100
    if (duda && Math.abs(current - prior) <= current * modo.holgura(current) + prior * modo.holgura(prior)) return ''
    const fijo = (n) => !duda || fmt(real - duda, n) === fmt(real + duda, n),
      decimales = fijo(1) ? 1 : 0,
      pct = +real.toFixed(decimales) || 0
    return (
      '<span class="' +
      (pct < 0 ? 'loss' : pct > 0 ? 'gain' : '') +
      '">' +
      (fijo(decimales) ? '' : '≈\u00a0') +
      (pct > 0 ? '+' : '') +
      fmt(pct, decimales) +
      '\u00a0%</span>'
    )
  }
  const playback = () => I(playing ? Pause : Play, 19, true)
  function transport() {
    if (box.hidden) return
    const el = $('timePlay')
    el.innerHTML = playback()
    el.title = playing ? 'Pausar los años' : 'Reproducir los años'
    el.setAttribute('aria-label', el.title)
    el.setAttribute('aria-pressed', String(playing))
    box.classList.toggle('running', playing)
    $('timeLoop').setAttribute('aria-pressed', String(loop))
    $('timeSpeed').textContent = speeds[speed] + '×'
  }
  function init(list, current) {
    stop()
    years = list
    year = current
    values = years.map(() => undefined)
    box.hidden = false
    box.innerHTML = `<div class="tmControls">
      ${icon('trPrev', ChevronLeft, 'Año anterior', 'tmStep', 17)}
      <button type="button" id="timePlay" data-do="trPlay"></button>
      ${icon('trNextYear', ChevronRight, 'Año siguiente', 'tmStep', 17)}
      </div>
      <div class="tmReadout"><strong id="tmYear"></strong><div id="tmValue"></div></div>
      <div id="tmBars" role="group" aria-label="Importe anual en dólares corrientes"></div>
      <div class="tmModes"><button type="button" data-do="trSpeed" title="Velocidad de reproducción" id="timeSpeed"></button><button type="button" data-do="trLoop" id="timeLoop" title="Repetir la serie" aria-label="Repetir la serie">${I(Repeat2, 18)}</button></div>`
    $('tmBars').innerHTML = years
      .map((y) =>
        b(
          'trYear:' + y,
          `<span class="tmTrack"><i></i></span><span class="tmText">${y}</span>`,
          'tmBar',
        ),
      )
      .join('')
    $('tmBars').onpointerdown = (e) => {
      if (e.button !== 0) return
      drag = true
      const el = e.target.closest('.tmBar')
      if (el) {
        stop()
        select(+el.dataset.do.slice(7))
      }
    }
    $('tmBars').onpointermove = (e) => {
      if (!drag || !e.buttons) return
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tmBar')
      if (el && +el.dataset.do.slice(7) !== year) select(+el.dataset.do.slice(7))
    }
    box.onkeydown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        stop()
        step(e.key === 'ArrowRight' ? 1 : -1)
      }
    }
    transport()
    draw()
  }
  window.addEventListener('pointerup', () => (drag = false))
  window.addEventListener('pointercancel', () => (drag = false))
  function draw() {
    if (box.hidden) return
    const pos = years.indexOf(year),
      v = values[pos],
      prev = values[pos - 1]
    $('tmYear').innerHTML = year + percent(v, prev)
    $('tmYear').title = prev && v ? 'Variación respecto a ' + years[pos - 1] : ''
    $('tmValue').textContent = v === undefined ? 'Cargando…' : v === false ? 'Reintentar' : v ? modo.breve(v) : modo.hueco(year)
    $('tmValue').title = v ? modo.exacto(v) : ''
    box.setAttribute(
      'aria-label',
      'Comercio en ' + year + ' · ' + (v ? modo.exacto(v) : v === null ? modo.hueco(year) : 'Sin cifra disponible'),
    )
    const max = Math.max(1, ...values.filter(Number.isFinite))
    for (const [i, el] of Array.from($('tmBars').children).entries()) {
      const y = years[i],
        n = values[i]
      const label =
        y +
        ' · ' +
        (n
          ? modo.exacto(n)
          : n === undefined
            ? 'Cargando…'
            : n === false
              ? 'Reintentar'
              : modo.hueco(y))
      el.title = label
      el.setAttribute('aria-label', label)
      el.setAttribute('aria-pressed', String(y === year))
      el.classList.toggle('elapsed', y < year)
      el.classList.toggle('emptyYear', !n)
      el.classList.toggle('pending', n === undefined)
      el.querySelector('i').style.height = n ? Math.max(4, (100 * n) / max) + '%' : '2px'
    }
    box.querySelector('[data-do="trPrev"]').disabled = pos === 0
    box.querySelector('[data-do="trNextYear"]').disabled = pos === years.length - 1
    $('timePlay').disabled = years.length < 2
  }
  function stop() {
    ++generation
    cancel()
    clearTimeout(clock)
    playing = false
    transport()
  }
  async function select(y) {
    if (!years.includes(y) || box.hidden) return
    if (y === year && values[years.indexOf(y)] !== false) return
    const token = generation
    const ok = await onSelect(y)
    if (ok === false && token === generation) stop()
  }
  function step(dir) {
    const next = years[years.indexOf(year) + dir]
    if (next) return select(next)
  }
  function hide() {
    stop()
    box.hidden = true
    box.replaceChildren()
  }
  function set(current, nums, cambios) {
    year = current
    values = nums
    modo = { ...modo, ...cambios }
    draw()
  }
  function action(cmd, arg) {
    if (cmd === 'trPlay') {
      play()
      return
    }
    if (cmd === 'trLoop') {
      loop = !loop
      transport()
      return
    }
    if (cmd === 'trSpeed') {
      speed = (speed + 1) % speeds.length
      transport()
      if (playing) schedule()
      return
    }
    stop()
    if (cmd === 'trYear') select(+arg)
    if (cmd === 'trPrev') step(-1)
    if (cmd === 'trNextYear') step(1)
  }
  function schedule() {
    const token = generation
    clearTimeout(clock)
    clock = setTimeout(async () => {
      if (!playing || generation !== token) return
      if (document.hidden) {
        schedule()
        return
      }
      const next = years[years.indexOf(year) + 1]
      if (!next && !loop) {
        stop()
        return
      }
      await select(next || years[0])
      if (token !== generation || !playing) return
      if (!loop && year === years.at(-1)) stop()
      else schedule()
    }, 1850 / speeds[speed])
  }
  async function play() {
    if (playing) {
      stop()
      return
    }
    const token = ++generation
    playing = true
    transport()
    if (year === years.at(-1)) await select(years[0])
    if (token === generation && playing) schedule()
  }
  return {
    init,
    set,
    hide,
    stop,
    action,
    get playing() {
      return playing
    },
  }
}
