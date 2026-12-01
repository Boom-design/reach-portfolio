import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

// Canvas size of the ID card face. Ratio matches the 3D card (1.5 x 2.11).
export const TEX_W = 1024
export const TEX_H = 1440

const SANS = '"Inter", ui-sans-serif, system-ui, sans-serif'
const SERIF = '"Cinzel", "Times New Roman", serif'

function makeCanvasTexture(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null)
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

// Draws a canvas texture now, then again once the fonts and images it needs have loaded.
// `draw(ctx, images)` gets the loaded images (null for any that failed).
function useCanvasTexture(width, height, draw, imageSrcs, fonts, deps) {
  const texture = useMemo(() => makeCanvasTexture(width, height), [width, height])

  useEffect(() => {
    let cancelled = false
    const ctx = texture.image.getContext('2d')
    const render = (images) => {
      if (cancelled) return
      draw(ctx, images)
      texture.needsUpdate = true
    }
    render(imageSrcs.map(() => null))
    // Fonts that are only used on a canvas are not loaded by the browser on their own, so request them.
    const fontsReady = Promise.all(fonts.map((f) => document.fonts?.load(f).catch(() => null)))
    Promise.all([Promise.all(imageSrcs.map(loadImage)), fontsReady]).then(([images]) => render(images))
    return () => {
      cancelled = true
    }
  }, [texture, ...deps])

  return texture
}

// Shrink the font until the text fits in maxWidth.
function fitText(ctx, text, font, size, maxWidth) {
  let s = size
  do {
    ctx.font = font(s)
    s -= 2
  } while (ctx.measureText(text).width > maxWidth && s > 12)
}

function drawCover(ctx, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height)
  const sw = w / scale
  const sh = h / scale
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h)
}

function drawContain(ctx, img, x, y, w, h) {
  const scale = Math.min(w / img.width, h / img.height)
  const dw = img.width * scale
  const dh = img.height * scale
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
}

function polygon(ctx, points, fill) {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}

// ---------------------------------------------------------------------------
// ID card front: white school ID with maroon and gold accents.
// ---------------------------------------------------------------------------
function drawFront(ctx, profile, [logo, photo]) {
  const W = TEX_W
  const H = TEX_H
  const { school, idCard } = profile
  const maroon = school.maroon
  const gold = school.gold

  ctx.clearRect(0, 0, W, H)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(0, 0, W, H, 36)
  ctx.clip()
  ctx.fillStyle = '#fbfaf6'
  ctx.fillRect(0, 0, W, H)

  // Top-right maroon and gold blocks
  polygon(ctx, [[700, 0], [W, 0], [W, 260], [930, 200]], maroon)
  polygon(ctx, [[780, 0], [W, 0], [W, 70]], '#5c1215')
  ctx.strokeStyle = gold
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(660, 40)
  ctx.lineTo(W, 300)
  ctx.stroke()
  ctx.strokeRect(880, 230, 120, 140)
  polygon(ctx, [[900, 250], [W, 250], [W, 350], [900, 350]], maroon)

  // Left gold chevrons
  ctx.strokeStyle = gold
  ctx.lineWidth = 5
  for (let i = 0; i < 4; i++) {
    const y = 520 + i * 95
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(80, y + 48)
    ctx.lineTo(0, y + 96)
    ctx.stroke()
  }

  // Logo + school name + address
  if (logo) drawContain(ctx, logo, 26, 30, 210, 210)
  ctx.fillStyle = '#2b2b2b'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  school.nameLines.forEach((line, i) => {
    fitText(ctx, line, (s) => `700 ${s}px ${SANS}`, 52, 440)
    ctx.fillText(line, 250, 92 + i * 58)
  })
  ctx.fillStyle = '#444'
  fitText(ctx, school.address, (s) => `italic 600 ${s}px ${SANS}`, 22, 640)
  ctx.fillText(school.address, 250, 262)

  // Photo with maroon rounded border
  const size = 440
  const px = (W - size) / 2
  const py = 400
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(px, py, size, size, 40)
  ctx.clip()
  if (photo) {
    drawCover(ctx, photo, px, py, size, size)
  } else {
    ctx.fillStyle = '#e6e2da'
    ctx.fillRect(px, py, size, size)
    ctx.fillStyle = maroon
    ctx.font = `800 180px ${SANS}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(profile.initials, W / 2, py + size / 2)
    ctx.textBaseline = 'alphabetic'
  }
  ctx.restore()
  ctx.strokeStyle = maroon
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.roundRect(px, py, size, size, 40)
  ctx.stroke()

  // Name
  ctx.fillStyle = '#222'
  ctx.textAlign = 'center'
  idCard.nameLines.forEach((line, i) => {
    fitText(ctx, line, (s) => `700 ${s}px ${SANS}`, 74, W - 120)
    ctx.fillText(line, W / 2, 985 + i * 88)
  })

  // ID number
  if (idCard.idNo) {
    ctx.textAlign = 'left'
    ctx.fillStyle = '#222'
    ctx.font = `italic 700 34px ${SANS}`
    ctx.fillText('ID NO.:', 40, 1178)
    const labelW = ctx.measureText('ID NO.: ').width
    ctx.font = `500 38px ${SANS}`
    ctx.fillText(idCard.idNo, 40 + labelW, 1178)
  }

  // Course bar (maroon) and academic year bar (gold)
  polygon(ctx, [[0, 1200], [880, 1200], [940, 1285], [0, 1285]], maroon)
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 54px ${SANS}`
  ctx.fillText(idCard.course, 450, 1245)
  polygon(ctx, [[560, 1295], [W, 1295], [W, 1360], [610, 1360]], gold)
  ctx.fillStyle = '#5a3d06'
  ctx.font = `500 40px ${SANS}`
  ctx.fillText(idCard.academicYear, 810, 1330)
  ctx.textBaseline = 'alphabetic'

  // Bottom stripes
  polygon(ctx, [[0, 1385], [460, 1385], [500, H], [0, H]], gold)
  polygon(ctx, [[0, 1400], [420, 1400], [455, H], [0, H]], maroon)

  ctx.restore()
}

// ---------------------------------------------------------------------------
// ID card back: faded logo, school name, contact.
// ---------------------------------------------------------------------------
function drawBack(ctx, profile, [logo]) {
  const W = TEX_W
  const H = TEX_H
  const { school } = profile
  ctx.clearRect(0, 0, W, H)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(0, 0, W, H, 36)
  ctx.clip()
  ctx.fillStyle = '#fbfaf6'
  ctx.fillRect(0, 0, W, H)

  polygon(ctx, [[0, 0], [W, 0], [W, 90], [0, 90]], school.maroon)
  polygon(ctx, [[0, 90], [W, 90], [W, 104], [0, 104]], school.gold)
  polygon(ctx, [[0, H - 104], [W, H - 104], [W, H - 90], [0, H - 90]], school.gold)
  polygon(ctx, [[0, H - 90], [W, H - 90], [W, H], [0, H]], school.maroon)

  if (logo) {
    ctx.globalAlpha = 0.9
    drawContain(ctx, logo, 212, 230, 600, 600)
    ctx.globalAlpha = 1
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#2b2b2b'
  fitText(ctx, school.nameLines.join(' '), (s) => `700 ${s}px ${SANS}`, 44, W - 120)
  ctx.fillText(school.nameLines.join(' '), W / 2, 930)
  ctx.fillStyle = '#555'
  fitText(ctx, school.address, (s) => `italic 600 ${s}px ${SANS}`, 26, W - 120)
  ctx.fillText(school.address, W / 2, 980)

  ctx.fillStyle = school.maroon
  ctx.font = `600 44px ${SANS}`
  ctx.fillText('Thanks for visiting!', W / 2, 1130)
  ctx.fillStyle = '#555'
  fitText(ctx, profile.email, (s) => `500 ${s}px ${SANS}`, 34, W - 140)
  ctx.fillText(profile.email, W / 2, 1190)

  ctx.restore()
}

// ---------------------------------------------------------------------------
// Lanyard strap: maroon band, dark edges, serif school name with gold initials, logo.
// ---------------------------------------------------------------------------
function drawStrap(ctx, school, [logo]) {
  const W = ctx.canvas.width
  const H = ctx.canvas.height
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#4d0f12')
  g.addColorStop(0.5, school.maroon)
  g.addColorStop(1, '#4d0f12')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  // Dark woven edges
  ctx.fillStyle = '#1a0a0b'
  ctx.fillRect(0, 0, W, 9)
  ctx.fillRect(0, H - 9, W, 9)

  if (logo) drawContain(ctx, logo, 30, 10, 108, 108)

  // Each word: big gold first letter, then white letters.
  const words = school.strapText.toUpperCase().split(/\s+/)
  const big = 84
  const small = 62
  const gap = 34
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  const measure = (word) => {
    ctx.font = `700 ${big}px ${SERIF}`
    const a = ctx.measureText(word[0]).width
    ctx.font = `600 ${small}px ${SERIF}`
    return a + ctx.measureText(word.slice(1)).width
  }
  const total = words.reduce((sum, w) => sum + measure(w), 0) + gap * (words.length - 1)
  const left = 170
  let x = left + Math.max(0, (W - left - 40 - total) / 2)
  const baseline = H / 2 + 28
  words.forEach((word) => {
    ctx.font = `700 ${big}px ${SERIF}`
    ctx.fillStyle = school.gold
    ctx.fillText(word[0], x, baseline)
    x += ctx.measureText(word[0]).width
    ctx.font = `600 ${small}px ${SERIF}`
    ctx.fillStyle = '#f4f1ea'
    ctx.fillText(word.slice(1), x, baseline)
    x += ctx.measureText(word.slice(1)).width + gap
  })
}

export function useCardFrontTexture(profile) {
  return useCanvasTexture(
    TEX_W,
    TEX_H,
    (ctx, images) => drawFront(ctx, profile, images),
    [profile.school.logo, profile.photo],
    [`700 52px ${SANS}`, `italic 600 22px ${SANS}`, `500 38px ${SANS}`],
    [profile],
  )
}

export function useCardBackTexture(profile) {
  return useCanvasTexture(
    TEX_W,
    TEX_H,
    (ctx, images) => drawBack(ctx, profile, images),
    [profile.school.logo],
    [`700 44px ${SANS}`, `italic 600 26px ${SANS}`],
    [profile],
  )
}

export function useStrapTexture(school) {
  const texture = useCanvasTexture(
    2048,
    128,
    (ctx, images) => drawStrap(ctx, school, images),
    [school.logo],
    [`700 84px ${SERIF}`, `600 62px ${SERIF}`],
    [school],
  )
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  return texture
}
