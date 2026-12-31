// Historia: los relatos, sus mapas, fotografías y piezas en 3D.
import assert from 'node:assert/strict'
import { check, sleep } from './base.mjs'
import atlas from '../src/cronicas.js'
import { geoArea, geoContains } from 'd3'

await check([1280, 800], async ({ p, browser }) => {
  const press = async (key) => {
    const ok = await p.evaluate((cmd) => {
      const el = [...document.querySelectorAll('[data-do="' + cmd + '"]')].find((el) => el.offsetWidth)
      el?.click()
      return !!el
    }, key)
    assert(ok, 'control ' + key)
  }
  const text = (sel) => p.$eval(sel, (e) => e.textContent),
    hash = () => p.evaluate(() => location.hash)
  await p.evaluate(() => (location.hash = '#historia/mongol/1279'))
  await p.waitForFunction(() => window.ATLAS_HISTORICO && document.querySelector('.hxHeader'), { timeout: 10000 })
  const maps = await p.evaluate(() => window.ATLAS_HISTORICO.features)
  for (const m of maps) assert(geoArea(m) > 0 && geoArea(m) < 2.5, m.properties.id)
  await press('hxMenu')
  await press('hxFilter:1')
  assert.equal((await p.$$('.hxCard')).length, atlas.filter((a) => a.era === 1).length)
  await press('hxFilter:-1')
  await p.type('#hxQuery', 'turco')
  assert.equal((await p.$$('.hxCard:not([hidden])')).length, 1)
  await press('close')
  await press('hxPlay')
  await sleep(540)
  assert.equal(await text('#hxYr'), '1206')
  await press('hxSpeed')
  await press('hxSpeed')
  await p.waitForFunction(() => document.querySelector('#hxYr').textContent === '1215', { timeout: 7000 })
  await press('hxPlay')
  console.log('Reproducción, velocidad y filtros OK')

  const covers = (id, coords) => geoContains(maps.find((f) => f.properties.id === id), coords)
  assert(!covers('m34', [35, 49]) && covers('m34', [114.36, 33]))
  assert(!covers('es33', [121, 14.7]) && covers('es45', [-65.75, -19.59]))
  assert(!covers('uk58', [32, 15.6]) && covers('uk2', [32, 15.6]))
  assert(!covers('o1650', [16.37, 48.2]))
  let events = 0,
    objects = 0,
    pairs = 0
  const gallery = []
  for (const a of atlas) {
    await press('hxMenu')
    await press('hxPick:' + a.id)
    assert.equal(await text('.hxCover h1'), a.name)
    for (const [i, e] of a.trip.entries()) {
      await p.$eval(
        '#hxRange',
        (el, v) => {
          el.value = v
          el.dispatchEvent(new Event('input'))
        },
        i,
      )
      assert.equal(await text('.hxStage h2'), e.title)
      assert.equal(await hash(), '#historia/' + a.id + '/' + e.year)
      const other = await p.$('[data-do^="hxOther:"]')
      if (other) {
        const dest = await other.evaluate((el) => el.dataset.do.split(':')[1])
        await press('hxOther:' + dest)
        assert.equal(await hash(), '#historia/' + dest + '/' + e.year)
        await press('hxOther:' + a.id)
        assert.equal(await text('.hxStage h2'), e.title)
        pairs++
      }
      events++
    }
    await press('hxPeak')
    await press('hxTab:1')
    assert((await text('.hxBody')).includes(a.language))
    await press('hxTab:3')
    // Las piezas sin fotografía en la sala dicen en qué museo están.
    const otras = (a.museum ?? []).filter((m) => !a.photos.some((f) => f[1] === m[2]))
    assert.deepEqual(await p.$$eval('.hxPieza', (e) => e.map((x) => x.href)), otras.map((m) => new URL(m[2]).href), a.id)
    for (let i = 0; i < a.photos.length; i++) {
      await press('hxPic:' + i)
      assert(
        await p.$eval('.hxViewer img', async (e) => {
          await e.decode()
          return e.naturalWidth > 100
        }),
      )
      assert.equal(await p.$eval('.hxViewer a', (e) => e.href), a.photos[i][1])
      objects++
      await press('close')
    }
    await press('hxTab:2')
    assert(await p.$eval('.hxModelBox img', (e) => e.decode().then(() => e.naturalWidth === 320)))
    await press('hxModel')
    // Primero aparece la miniatura y después el modelo que gira.
    await p.waitForFunction(() => document.querySelector('#object canvas') && !document.querySelector('.poster'), { timeout: 9000 })
    await press('hxTurn')
    const box = await p.$eval('#object', (e) => {
      const { x, y, width, height } = e.getBoundingClientRect()
      return { x, y, width, height }
    })
    const shot = () => p.screenshot({ clip: box, type: 'webp', quality: 80, encoding: 'base64' }),
      veil = (v) => p.$eval('#object canvas', (e, v) => (e.style.visibility = v), v)
    const picture = await shot()
    await veil('hidden')
    const empty = await shot()
    await veil('')
    assert(picture.length > empty.length * 1.4, a.id + ' modelo sin imagen')
    gallery.push([a.name, picture])
    await press('hxZoomIn')
    await press('hxZoomOut')
    await press('close')
  }
  assert.equal(pairs, 18)
  console.log(atlas.length, 'viajes,', events, 'hitos y', objects, 'fotografías con fichas y modelos OK')
  const sheet = await browser.newPage()
  await sheet.setViewport({ width: 1220, height: 915 })
  await sheet.setContent(
    '<style>body{margin:0;background:#152635;display:grid;grid-template-columns:repeat(4,1fr);font:14px system-ui;color:#fff;text-align:center}img{width:100%}</style>' +
      gallery.map(([n, u]) => '<div><img src="data:image/webp;base64,' + u + '"><br>' + n + '</div>').join(''),
  )
  await sheet.screenshot({ path: 'pruebas/epoca-modelos.png', fullPage: true })
  await sheet.close()
})
