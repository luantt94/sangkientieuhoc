// Cảnh 3D thật bằng three.js: nền khối nổi bay lơ lửng, mô hình 3D cho từng bài, sao 3D khi kết thúc.
// Mọi chuyển động chỉ phụ thuộc thời gian t, nên tua tới/lui hay ghi video đều cho cùng một hình.
import * as THREE from 'three'
import { W, H, FONT, shade, seg, clamp, lerp, easeOut, easeBack, easeInOut } from './canvasKit.js'
import { fmt } from '../lib/utils.js'

const PALETTE = ['#ffc93c', '#5b6cff', '#2fbf71', '#ff6b6b', '#c77dff']
const CLASS_COLORS = ['#ff6b6b', '#ffc93c', '#5b6cff', '#2fbf71'] // lớp đơn vị, nghìn, triệu, tỉ
const PLACE = ['Đơn vị', 'Chục', 'Trăm', 'Nghìn', 'Chục\nnghìn', 'Trăm\nnghìn', 'Triệu', 'Chục\ntriệu', 'Trăm\ntriệu', 'Tỉ']

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05, ...o })
const rnd = (i) => {
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453
  return x - Math.floor(x)
}

function mesh(geo, material, { shadow = true } = {}) {
  const m = new THREE.Mesh(geo, material)
  m.castShadow = shadow
  m.receiveShadow = true
  return m
}

// Nhãn chữ luôn quay về phía người xem
function label(text, { h = 0.5, color = '#2b2d42', bg = 'rgba(255,255,255,0.92)', weight = 800 } = {}) {
  const lines = String(text).split('\n')
  const fs = 64
  const c = document.createElement('canvas')
  const g = c.getContext('2d')
  g.font = `${weight} ${fs}px ${FONT}`
  const tw = Math.max(...lines.map((l) => g.measureText(l).width))
  const pad = 22
  c.width = Math.ceil(tw + pad * 2)
  c.height = Math.ceil(lines.length * fs * 1.15 + pad * 1.4)
  g.font = `${weight} ${fs}px ${FONT}`
  if (bg) {
    g.fillStyle = bg
    const r = Math.min(36, c.height / 2)
    g.beginPath()
    g.roundRect(0, 0, c.width, c.height, r)
    g.fill()
  }
  g.fillStyle = color
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  lines.forEach((l, i) => g.fillText(l, c.width / 2, pad * 0.7 + fs * 1.15 * (i + 0.5)))
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }))
  const hh = h * lines.length * 1.05
  sp.scale.set((hh * c.width) / c.height, hh, 1)
  sp.renderOrder = 10
  return sp
}

function dispose(obj) {
  obj.traverse((o) => {
    o.geometry?.dispose()
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
    ms.forEach((m) => {
      m.map?.dispose()
      m.dispose()
    })
  })
}

// ---------- Các mô hình ----------
// Mỗi hàm trả về { group, update(p, lt), radius?, target? }

function buildAbacus(spec, color) {
  const group = new THREE.Group()
  const rows = spec.rows.slice(0, 3).map((n) => String(Math.max(0, Math.floor(n))).slice(-10))
  const cols = Math.max(...rows.map((r) => r.length))
  const gap = 1.25
  const width = cols * gap
  const beadGeo = new THREE.SphereGeometry(0.4, 24, 14)
  const rodGeo = new THREE.CylinderGeometry(0.06, 0.06, 3.4, 10)
  const beads = []
  rows.forEach((s, r) => {
    const z = (r - (rows.length - 1) / 2) * -3.3
    const base = mesh(new THREE.BoxGeometry(width + 1.2, 0.35, 1.3), mat(shade(color, -0.15)))
    base.position.set(0, 0.18, z)
    group.add(base)
    const rowLabel = label(fmt(Number(s)), { h: 0.55, color: '#ffffff', bg: shade(color, -0.25) })
    rowLabel.position.set(-width / 2 - 1.6, 0.6, z)
    group.add(rowLabel)
    for (let j = 0; j < cols; j++) {
      const place = cols - 1 - j
      const x = -width / 2 + gap / 2 + j * gap
      const rod = mesh(rodGeo, mat('#8d6e63'))
      rod.position.set(x, 0.35 + 1.7, z)
      group.add(rod)
      const di = s.length - 1 - place
      const digit = di >= 0 ? Number(s[di]) : null
      if (digit !== null) {
        const dl = label(String(digit), { h: 0.6 })
        dl.position.set(x, 0.35, z + 1.05)
        group.add(dl)
        const m = mat(CLASS_COLORS[Math.floor(place / 3)] || '#888')
        for (let k = 0; k < digit; k++) {
          const b = mesh(beadGeo, m)
          b.scale.set(1, 0.62, 1)
          b.userData = { x, z, y: 0.35 + 0.28 + k * 0.36, order: (r * cols + j + k / 10) / (rows.length * cols) }
          b.position.set(x, b.userData.y, z)
          group.add(b)
          beads.push(b)
        }
      }
      if (r === 0) {
        const pl = label(PLACE[place] || '', { h: 0.3, bg: 'rgba(255,255,255,0.85)' })
        pl.position.set(x, 4.35, z - 0.2)
        group.add(pl)
      }
    }
  })
  return {
    group,
    radius: rows.length > 1 ? Math.max(11, width * 1.2) : Math.max(13, width * 1.45),
    target: new THREE.Vector3(0, 1.6, 0),
    elev: rows.length > 1 ? 0.85 : 0.42,
    swing: rows.length > 1 ? 0.35 : 0.9,
    update(p) {
      for (const b of beads) {
        const e = easeOut(seg(p, b.userData.order * 0.8, b.userData.order * 0.8 + 0.12))
        b.visible = e > 0.001
        b.position.y = b.userData.y + (1 - e) * 3
      }
    },
  }
}

function buildBars(spec, color) {
  const group = new THREE.Group()
  const data = spec.data.slice(0, 8)
  const max = Math.max(1, ...data.map((d) => Number(d[1])))
  const gap = 1.5
  const width = data.length * gap
  const floor = mesh(new THREE.BoxGeometry(width + 1, 0.2, 2.2), mat('#ffffff'))
  floor.position.y = 0.1
  group.add(floor)
  const bars = data.map(([name, v], i) => {
    const x = -width / 2 + gap / 2 + i * gap
    const hgt = (Number(v) / max) * 5
    const b = mesh(new THREE.BoxGeometry(1, 1, 1), mat(i % 2 ? shade(color, 0.15) : PALETTE[i % PALETTE.length]))
    b.position.set(x, 0.2, 0)
    group.add(b)
    const vl = label(fmt(Number(v)), { h: 0.5 })
    group.add(vl)
    const nl = label(String(name), { h: 0.42, bg: 'rgba(255,255,255,0.85)' })
    nl.position.set(x, 0.25, 1.35)
    group.add(nl)
    return { b, vl, x, hgt, i }
  })
  let plane = null
  let pl = null
  if (spec.avg) {
    const ah = (spec.avg / max) * 5
    plane = mesh(new THREE.BoxGeometry(width + 0.6, 0.06, 2), mat('#ffc93c', { transparent: true, opacity: 0.45 }), { shadow: false })
    plane.position.y = 0.2 + ah
    group.add(plane)
    pl = label(`Trung bình: ${fmt(spec.avg)}`, { h: 0.5, color: '#ffffff', bg: '#f29e0c' })
    pl.position.set(width / 2 + 2, 0.2 + ah, 0)
    group.add(pl)
  }
  return {
    group,
    radius: Math.max(13, width * 1.3),
    target: new THREE.Vector3(0, 2.4, 0),
    update(p) {
      for (const { b, vl, x, hgt, i } of bars) {
        const e = easeBack(seg(p, i * 0.07, i * 0.07 + 0.3))
        const h = Math.max(0.001, hgt * e)
        b.scale.set(1, h, 1)
        b.position.set(x, 0.2 + h / 2, 0)
        vl.position.set(x, 0.2 + h + 0.45, 0)
        vl.material.opacity = clamp(e)
      }
      if (plane) {
        const a = seg(p, 0.75, 0.95)
        plane.material.opacity = 0.45 * a
        plane.visible = a > 0
        pl.material.opacity = a
      }
    },
  }
}

function sector(r, a0, a1, depth) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.absarc(0, 0, r, a0, a1, false)
  s.lineTo(0, 0)
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 32 })
  g.rotateX(-Math.PI / 2)
  return g
}

function buildPies(spec) {
  const group = new THREE.Group()
  const pies = []
  for (const it of spec.items) {
    const d = Math.max(1, Math.min(24, it.d))
    const n = Math.max(0, it.n)
    const count = Math.max(1, Math.ceil(n / d))
    for (let c = 0; c < count && pies.length < 4; c++) pies.push({ d, take: clamp(n - c * d, 0, d), color: it.color || '#ff8c42', label: c === 0 ? `${it.n}/${it.d}` : '' })
  }
  const gap = 3.9
  const wedges = []
  pies.forEach((pie, i) => {
    const pg = new THREE.Group()
    pg.position.x = (i - (pies.length - 1) / 2) * gap
    group.add(pg)
    const r = 1.6
    for (let k = 0; k < pie.d; k++) {
      const a0 = (k / pie.d) * Math.PI * 2 + 0.02
      const a1 = ((k + 1) / pie.d) * Math.PI * 2 - 0.02
      const taken = k < pie.take
      const w = mesh(sector(r, a0, a1, 0.55), mat(taken ? pie.color : '#fff1d0'))
      const mid = (a0 + a1) / 2
      w.userData = { dx: Math.cos(mid), dz: -Math.sin(mid), taken, order: (i + k / pie.d) / pies.length }
      pg.add(w)
      wedges.push(w)
    }
    const plate = mesh(new THREE.CylinderGeometry(2, 2.1, 0.12, 40), mat('#ffffff'))
    plate.position.y = -0.1
    pg.add(plate)
    if (pie.label) {
      const l = label(pie.label.replace('/', ' / '), { h: 0.7, color: '#ffffff', bg: pie.color })
      l.position.set(0, -0.2, 2.6)
      pg.add(l)
    }
    pg.userData.spin = i % 2 ? -1 : 1
  })
  group.position.y = 0.3
  return {
    group,
    radius: Math.max(9, pies.length * 3.6),
    target: new THREE.Vector3(0, 0.6, 0),
    update(p, lt) {
      group.children.forEach((pg) => { pg.rotation.y = lt * 0.25 * (pg.userData.spin || 0) })
      for (const w of wedges) {
        const e = w.userData.taken ? easeBack(seg(p, 0.15 + w.userData.order * 0.6, 0.3 + w.userData.order * 0.6)) : 0
        w.position.set(w.userData.dx * 0.35 * e, 0.45 * e, w.userData.dz * 0.35 * e)
      }
    },
  }
}

function buildGroups(spec, color) {
  const group = new THREE.Group()
  const n = Math.min(spec.groups, 8)
  const per = Math.min(Math.round(spec.per), 12)
  const perRow = n > 4 ? Math.ceil(n / 2) : n
  const balls = []
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / perRow)
    const col = i % perRow
    const inRow = Math.min(perRow, n - row * perRow)
    const x = (col - (inRow - 1) / 2) * 3
    const z = n > 4 ? (row - 0.5) * 3.2 : 0
    const active = i < spec.active
    const plate = mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.18, 36), mat(active ? '#ffc93c' : '#ffffff'))
    plate.position.set(x, 0.09, z)
    group.add(plate)
    for (let k = 0; k < per; k++) {
      const ring = k < 6 ? 0 : 1
      const idx = ring ? k - 6 : k
      const cnt = ring ? per - 6 : Math.min(per, 6)
      const a = (idx / cnt) * Math.PI * 2 + ring * 0.5
      const rr = per === 1 ? 0 : ring ? 0.35 : 0.8
      const b = mesh(new THREE.SphereGeometry(0.24, 20, 14), mat(active ? color : '#b8b8c8'))
      b.userData = { x: x + Math.cos(a) * rr, z: z + Math.sin(a) * rr, y: 0.42 + ring * 0.1, order: (i * per + k) / (n * per) }
      group.add(b)
      balls.push(b)
    }
    const l = label(String(Math.round(spec.per)), { h: 0.5 })
    l.position.set(x, 0.3, z + 1.7)
    group.add(l)
  }
  return {
    group,
    radius: Math.max(12, perRow * 3.4),
    target: new THREE.Vector3(0, 0.5, 0),
    update(p) {
      for (const b of balls) {
        const e = easeOut(seg(p, b.userData.order * 0.75, b.userData.order * 0.75 + 0.1))
        b.visible = e > 0.001
        b.position.set(b.userData.x, b.userData.y + (1 - e) * 3, b.userData.z)
      }
    },
  }
}

function buildGrid(spec, color) {
  const group = new THREE.Group()
  const rows = Math.min(spec.rows, 10)
  const cols = Math.min(spec.cols, 10)
  const inner = new THREE.Group()
  group.add(inner)
  const balls = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const b = mesh(new THREE.SphereGeometry(0.32, 20, 14), mat(r % 2 ? color : '#ffc93c'))
      b.userData = { x: (c - (cols - 1) / 2) * 0.9, z: (r - (rows - 1) / 2) * 0.9, order: (r * cols + c) / (rows * cols) }
      inner.add(b)
      balls.push(b)
    }
  }
  const base = mesh(new THREE.BoxGeometry(cols * 0.9 + 0.6, 0.16, rows * 0.9 + 0.6), mat('#ffffff'))
  base.position.y = 0.08
  inner.add(base)
  return {
    group,
    radius: 8.5,
    target: new THREE.Vector3(0, 0.5, 0),
    update(p) {
      for (const b of balls) {
        const e = easeOut(seg(p, b.userData.order * 0.4, b.userData.order * 0.4 + 0.1))
        b.visible = e > 0.001
        b.position.set(b.userData.x, 0.48 + (1 - e) * 2.5, b.userData.z)
      }
      inner.rotation.y = (Math.PI / 2) * easeInOut(seg(p, 0.55, 0.85))
    },
  }
}

function buildPairs(spec, color) {
  const group = new THREE.Group()
  const n = Math.min(spec.n, 20)
  const pairs = Math.ceil(n / 2)
  const balls = []
  for (let i = 0; i < n; i++) {
    const pr = Math.floor(i / 2)
    const odd = n % 2 === 1 && i === n - 1
    const b = mesh(new THREE.SphereGeometry(0.4, 22, 16), mat(odd ? '#ff5d5d' : i % 2 ? color : '#ffc93c'))
    b.userData = { x: (pr - (pairs - 1) / 2) * 1.2, z: i % 2 ? 0.55 : -0.55, odd, order: i / n }
    group.add(b)
    balls.push(b)
  }
  return {
    group,
    radius: Math.max(8, pairs * 1.5),
    target: new THREE.Vector3(0, 0.6, 0),
    update(p, lt) {
      for (const b of balls) {
        const e = easeOut(seg(p, b.userData.order * 0.6, b.userData.order * 0.6 + 0.12))
        b.visible = e > 0.001
        const hop = b.userData.odd && p > 0.8 ? Math.abs(Math.sin(lt * 5)) * 0.8 : 0
        b.position.set(b.userData.x, 0.4 + (1 - e) * 3 + hop, b.userData.z)
      }
    },
  }
}

function buildTiles(spec, color) {
  const group = new THREE.Group()
  const { w, h } = spec
  const s = Math.min(9 / w, 6.5 / h, 1)
  const tiles = []
  const geo = new THREE.BoxGeometry(s * 0.92, s * 0.5, s * 0.92)
  const m1 = mat(color)
  const m2 = mat(shade(color, 0.3))
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const t = mesh(geo, (r + c) % 2 ? m1 : m2)
      t.userData = { x: (c - (w - 1) / 2) * s, z: (r - (h - 1) / 2) * s, order: (r * w + c) / (w * h) }
      group.add(t)
      tiles.push(t)
    }
  }
  const total = label(`${w} × ${h} = ${w * h}`, { h: 0.6, color: '#ffffff', bg: '#2fbf71' })
  total.position.set(0, 1.6, 0)
  group.add(total)
  return {
    group,
    radius: 9.5,
    target: new THREE.Vector3(0, 0.4, 0),
    update(p) {
      for (const t of tiles) {
        const e = easeOut(seg(p, t.userData.order * 0.7, t.userData.order * 0.7 + 0.08))
        t.visible = e > 0.001
        t.position.set(t.userData.x, s * 0.25 + (1 - e) * 2, t.userData.z)
      }
      total.material.opacity = seg(p, 0.8, 0.95)
    },
  }
}

function buildClock(spec, color) {
  const group = new THREE.Group()
  const face = new THREE.Group()
  face.position.y = 3.2
  group.add(face)
  const body = mesh(new THREE.CylinderGeometry(3, 3, 0.5, 64), mat(color))
  body.rotation.x = Math.PI / 2
  face.add(body)
  const dial = mesh(new THREE.CylinderGeometry(2.7, 2.7, 0.52, 64), mat('#ffffff'))
  dial.rotation.x = Math.PI / 2
  face.add(dial)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const tk = mesh(new THREE.BoxGeometry(0.12, i % 3 ? 0.25 : 0.45, 0.1), mat('#2b2d42'))
    tk.position.set(Math.sin(a) * 2.35, Math.cos(a) * 2.35, 0.3)
    tk.rotation.z = -a
    face.add(tk)
    if (i % 3 === 0) {
      const l = label(String(i || 12), { h: 0.45, bg: null })
      l.position.set(Math.sin(a) * 1.8, Math.cos(a) * 1.8, 0.35)
      face.add(l)
    }
  }
  const hand = (len, wdt, c, z) => {
    const g = new THREE.Group()
    const m = mesh(new THREE.BoxGeometry(wdt, len, 0.08), mat(c))
    m.position.y = len / 2 - 0.2
    g.add(m)
    g.position.z = z
    face.add(g)
    return g
  }
  const hr = hand(1.3, 0.18, '#2b2d42', 0.34)
  const mn = hand(2, 0.12, '#2b2d42', 0.4)
  const sc = hand(2.2, 0.05, '#ff5d5d', 0.46)
  const cap = mesh(new THREE.SphereGeometry(0.16, 16, 12), mat('#ff5d5d'))
  cap.position.z = 0.48
  face.add(cap)
  const stand = mesh(new THREE.BoxGeometry(2.4, 0.3, 1.4), mat(shade(color, -0.2)))
  stand.position.y = 0.15
  group.add(stand)
  return {
    group,
    radius: 14,
    target: new THREE.Vector3(0, 3, 0),
    update(p, lt) {
      // kim giây chạy nhanh để thấy một vòng = 60 giây
      const sec = lt * 10
      sc.rotation.z = -(sec / 60) * Math.PI * 2
      mn.rotation.z = -((10 + sec / 60) / 60) * Math.PI * 2
      hr.rotation.z = -((2 + (10 + sec / 60) / 60) / 12) * Math.PI * 2
    },
  }
}

function buildAngle(spec, color) {
  const group = new THREE.Group()
  const holder = new THREE.Group()
  holder.position.y = 0.6
  group.add(holder)
  const prot = mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.12, 64, 1, false, 0, Math.PI), mat('#ffffff', { transparent: true, opacity: 0.55 }), { shadow: false })
  prot.rotation.x = Math.PI / 2
  prot.rotation.y = Math.PI / 2
  holder.add(prot)
  const arm = (c) => {
    const g = new THREE.Group()
    const m = mesh(new THREE.BoxGeometry(4, 0.2, 0.2), mat(c))
    m.position.x = 2
    g.add(m)
    holder.add(g)
    return g
  }
  arm('#2b2d42')
  const a2 = arm(color)
  const pivot = mesh(new THREE.SphereGeometry(0.25, 16, 12), mat('#ffc93c'))
  holder.add(pivot)
  let sectorMesh = null
  const lab = label('0°', { h: 0.55, color: '#ffffff', bg: color })
  holder.add(lab)
  let last = -1
  return {
    group,
    radius: 11,
    target: new THREE.Vector3(0, 2, 0),
    update(p) {
      const deg = spec.deg * easeInOut(seg(p, 0.1, 0.7))
      const rad = (deg * Math.PI) / 180
      a2.rotation.z = rad
      const key = Math.round(deg)
      if (key !== last) {
        last = key
        if (sectorMesh) {
          holder.remove(sectorMesh)
          dispose(sectorMesh)
        }
        sectorMesh = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48, 0, Math.max(0.001, rad)), new THREE.MeshBasicMaterial({ color: '#ffc93c', transparent: true, opacity: 0.8, side: THREE.DoubleSide }))
        sectorMesh.position.z = 0.12
        holder.add(sectorMesh)
        lab.material.map.dispose()
        const nl = label(`${key}°`, { h: 0.55, color: '#ffffff', bg: color })
        lab.material.map = nl.material.map
        lab.scale.copy(nl.scale)
        nl.material.dispose()
      }
      lab.position.set(Math.cos(rad / 2) * 2.1, Math.sin(rad / 2) * 2.1 + 0.2, 0.3)
    },
  }
}

function buildShape(spec, color) {
  const group = new THREE.Group()
  const holder = new THREE.Group()
  holder.position.y = 2.2
  group.add(holder)
  const rod = (len, c) => mesh(new THREE.CylinderGeometry(0.12, 0.12, len, 16), mat(c))
  if (spec.shapeKind === 'perp') {
    const a = rod(6, color)
    a.rotation.z = Math.PI / 2
    const b = rod(6, '#5b6cff')
    holder.add(a, b)
    const sq = mesh(new THREE.BoxGeometry(0.6, 0.6, 0.05), mat('#ff5d5d'))
    sq.position.set(0.32, 0.32, 0.12)
    holder.add(sq)
  } else if (spec.shapeKind === 'parallel') {
    const a = rod(7, color)
    a.rotation.z = Math.PI / 2
    a.position.y = 1
    const b = rod(7, '#5b6cff')
    b.rotation.z = Math.PI / 2
    b.position.y = -1
    holder.add(a, b)
    for (const x of [-2.4, 0, 2.4]) {
      const d = mesh(new THREE.CylinderGeometry(0.04, 0.04, 2, 8), mat('#ffc93c'))
      d.position.x = x
      holder.add(d)
    }
  } else {
    const pts = spec.shapeKind === 'rhombus' ? [[0, -1.9], [1.5, 0], [0, 1.9], [-1.5, 0]] : [[-2.4, -1.2], [1.4, -1.2], [2.4, 1.2], [-1.4, 1.2]]
    const s = new THREE.Shape()
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
    s.closePath()
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 })
    geo.translate(0, 0, -0.25)
    holder.add(mesh(geo, mat(color)))
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: '#2b2d42' }))
    holder.add(edges)
  }
  return {
    group,
    radius: 11,
    target: new THREE.Vector3(0, 2, 0),
    update(p, lt) {
      holder.rotation.y = Math.sin(lt * 0.6) * 0.9
      holder.rotation.x = Math.sin(lt * 0.4) * 0.25
      holder.scale.setScalar(easeBack(seg(p, 0, 0.15)) || 0.001)
    },
  }
}

function buildStairs(spec, color) {
  const group = new THREE.Group()
  const n = spec.units.length
  const steps = []
  spec.units.forEach((u, i) => {
    const hgt = (n - i) * 0.8
    const x = (i - (n - 1) / 2) * 2.2
    const b = mesh(new THREE.BoxGeometry(2.1, hgt, 2), mat(i % 2 ? shade(color, 0.2) : color))
    b.position.set(x, hgt / 2, 0)
    group.add(b)
    const l = label(u, { h: 0.5 })
    l.position.set(x, hgt + 0.5, 0)
    group.add(l)
    if (i < n - 1) {
      const k = label('× 10', { h: 0.36, color: '#ffffff', bg: '#2fbf71' })
      k.position.set(x + 1.1, hgt + 1.2, 0.6)
      group.add(k)
    }
    steps.push({ x, hgt })
  })
  const ball = mesh(new THREE.SphereGeometry(0.35, 20, 14), mat('#ffc93c'))
  group.add(ball)
  return {
    group,
    radius: 12,
    target: new THREE.Vector3(0, 1.8, 0),
    update(p) {
      const f = clamp(p * 1.1) * (n - 1)
      const i = Math.min(n - 2, Math.floor(f))
      const u = f - i
      const a = steps[i]
      const b = steps[i + 1] || a
      ball.position.set(lerp(a.x, b.x, u), lerp(a.hgt, b.hgt, u) + 0.35 + Math.sin(u * Math.PI) * 1.2, 0)
    },
  }
}

function buildCubes(spec, color) {
  const group = new THREE.Group()
  const cubes = []
  let idx = 0
  for (let layer = 0; layer < 3; layer++) {
    const size = 3 - layer
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const c = mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), mat(PALETTE[(idx + layer) % PALETTE.length] || color))
        c.userData = { x: (i - (size - 1) / 2), z: (j - (size - 1) / 2), y: 0.5 + layer, order: idx / 14 }
        group.add(c)
        cubes.push(c)
        idx++
      }
    }
  }
  return {
    group,
    radius: 11,
    target: new THREE.Vector3(0, 1.4, 0),
    update(p, lt) {
      group.rotation.y = lt * 0.3
      for (const c of cubes) {
        const e = easeOut(seg(p, c.userData.order * 0.6, c.userData.order * 0.6 + 0.12))
        c.visible = e > 0.001
        c.position.set(c.userData.x, c.userData.y + (1 - e) * 4, c.userData.z)
      }
    },
  }
}

function starShape(R = 1, r = 0.45) {
  const s = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5
    const rr = i % 2 ? r : R
    const x = Math.cos(a) * rr
    const y = Math.sin(a) * rr
    if (i) s.lineTo(x, y)
    else s.moveTo(x, y)
  }
  s.closePath()
  return s
}

function buildOutro() {
  const group = new THREE.Group()
  const geo = new THREE.ExtrudeGeometry(starShape(1.1, 0.48), { depth: 0.35, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 3 })
  geo.center()
  const stars = [-1, 0, 1].map((k) => {
    const m = mesh(geo, mat('#ffc93c', { metalness: 0.35, roughness: 0.3, emissive: '#7a4f00', emissiveIntensity: 0.25 }))
    m.userData.k = k
    group.add(m)
    return m
  })
  const bits = []
  const shapes = [new THREE.BoxGeometry(0.28, 0.28, 0.06), new THREE.TetrahedronGeometry(0.2), new THREE.OctahedronGeometry(0.18)]
  for (let i = 0; i < 60; i++) {
    const b = mesh(shapes[i % 3], mat(PALETTE[i % PALETTE.length]), { shadow: false })
    b.userData = { x: (rnd(i) - 0.5) * 30, z: -4 - rnd(i + 50) * 8, sp: 1.5 + rnd(i + 9) * 2, ph: rnd(i + 3) * 12 }
    group.add(b)
    bits.push(b)
  }
  return {
    group,
    fixed: true,
    update(p, lt) {
      for (const s of stars) {
        const k = s.userData.k
        const e = easeBack(seg(lt, 0.4 + (k + 1) * 0.3, 1.0 + (k + 1) * 0.3))
        s.visible = e > 0.001
        s.scale.setScalar(Math.max(0.001, e))
        s.position.set(k * 2.7, 5.6 + (k === 0 ? 0.5 : 0), 0)
        s.rotation.y = lt * 1.6 + k
      }
      for (const b of bits) {
        const { x, z, sp, ph } = b.userData
        b.position.set(x + Math.sin(lt + ph) * 0.4, 11 - ((lt * sp + ph) % 13), z)
        b.rotation.set(lt * 2 + ph, lt * 1.5, 0)
      }
    },
  }
}

const BUILDERS = { abacus: buildAbacus, bars: buildBars, pies: buildPies, groups: buildGroups, grid: buildGrid, pairs: buildPairs, tiles: buildTiles, clock: buildClock, angle: buildAngle, shape: buildShape, stairs: buildStairs, cubes: buildCubes }

// ---------- Sân khấu ----------
class Stage {
  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = W
    this.canvas.height = H
    const r = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, preserveDrawingBuffer: true })
    r.setPixelRatio(1)
    r.setSize(W, H, false)
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFSoftShadowMap
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.toneMappingExposure = 1.05
    r.setClearColor(0x000000, 0)
    this.renderer = r
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 200)
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c7a3, 1.6))
    const sun = new THREE.DirectionalLight(0xffffff, 2.4)
    sun.position.set(6, 14, 9)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 40 })
    sun.shadow.bias = -0.0005
    sun.shadow.radius = 4
    this.scene.add(sun)
    this.sun = sun
    this.level = 0 // 0: đẹp nhất; 1: giảm độ phân giải; 2: thêm tắt bóng đổ (máy yếu)
    this.ema = 0
    this.sinceChange = 0
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.16 }))
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    this.scene.add(floor)
    this.grid = new THREE.GridHelper(80, 40, 0xffffff, 0xffffff)
    this.grid.material.transparent = true
    this.grid.material.opacity = 0.35
    this.grid.position.y = 0.001
    this.scene.add(this.grid)
    this.bg = new THREE.Group()
    this.scene.add(this.bg)
    const geos = [
      new THREE.BoxGeometry(1, 1, 1), new THREE.SphereGeometry(0.6, 24, 16), new THREE.TorusGeometry(0.5, 0.2, 14, 32),
      new THREE.ConeGeometry(0.6, 1.1, 24), new THREE.OctahedronGeometry(0.7), new THREE.CylinderGeometry(0.45, 0.45, 1, 24),
    ]
    this.floaters = []
    for (let i = 0; i < 14; i++) {
      const m = mesh(geos[i % geos.length], mat('#ffffff'))
      const side = i % 2 ? 1 : -1
      m.userData = {
        x: side * (7 + rnd(i) * 12), y: 1.5 + rnd(i + 7) * 8, z: -6 - rnd(i + 3) * 16,
        sp: 0.3 + rnd(i + 11) * 0.6, ph: rnd(i + 5) * 6, s: 0.7 + rnd(i + 13) * 0.9, pal: i % (PALETTE.length + 1),
      }
      this.bg.add(m)
      this.floaters.push(m)
    }
    this.color = null
    this.model = null
    this.modelKey = null
  }

  setColor(color) {
    if (this.color === color) return
    this.color = color
    this.floaters.forEach((m) => m.material.color.set(m.userData.pal === PALETTE.length ? color : PALETTE[m.userData.pal]))
    this.grid.material.color.set(shade(color, 0.55))
  }

  // Nhận thời gian vẽ mỗi khung (ms). Máy yếu thì tự giảm chất lượng để video không bị giật.
  report(ms) {
    this.ema = this.ema ? this.ema * 0.92 + ms * 0.08 : ms
    this.sinceChange++
    if (this.ema > 26 && this.sinceChange > 60 && this.level < 2) {
      this.level++
      this.sinceChange = 0
      this.ema = 0
      if (this.level === 1) this.renderer.setSize(960, 540, false)
      if (this.level === 2) {
        this.renderer.setSize(640, 360, false)
        this.renderer.shadowMap.enabled = false
        this.sun.castShadow = false
      }
    }
  }

  setModel(key, build) {
    if (this.modelKey === key) return
    if (this.model) {
      this.scene.remove(this.model.group)
      dispose(this.model.group)
    }
    this.model = build ? build() : null
    this.modelKey = key
    if (this.model) this.scene.add(this.model.group)
  }

  // Vẽ cảnh 3D cho thời điểm t (lt: thời gian trong cảnh). Trả về canvas để ghép vào khung hình.
  render(tl, s, t, lt) {
    this.setColor(tl.S.color)
    const color = tl.S.color
    if (s.type === 'model3d') this.setModel(s, () => (BUILDERS[s.model.type] || buildCubes)(s.model, color))
    else if (s.type === 'outro') this.setModel(s, buildOutro)
    else this.setModel(null, null)

    // nền: các khối bay lơ lửng, bay vào ở đầu video
    const intro = s.type === 'intro'
    const focus = s.type === 'model3d' ? 1 : 0
    for (const m of this.floaters) {
      const { x, y, z, sp, ph, s: sc } = m.userData
      const e = intro ? easeBack(seg(lt, 0.1 + ph * 0.05, 0.9 + ph * 0.05)) : 1
      m.position.set(x * (1 + focus * 1.2) + Math.sin(t * sp + ph) * 0.8, y * (1 - focus * 0.5) + Math.sin(t * sp * 1.3 + ph) * 0.6, z - focus * 10)
      m.rotation.set(t * sp * 0.7 + ph, t * sp + ph, 0)
      m.scale.setScalar(Math.max(0.001, sc * e))
    }

    const cam = this.camera
    if (this.model && !this.model.fixed) {
      const p = seg(lt, 0.6, s.dur - 1.6)
      this.model.update(p, lt)
      const R = this.model.radius || 13
      const tg = this.model.target || new THREE.Vector3(0, 1.5, 0)
      const sw = this.model.swing ?? 0.9
      const ang = -sw / 2 + sw * easeInOut(seg(lt, 0, s.dur))
      const dolly = lerp(1.6, 1, easeOut(seg(lt, 0, 1.4)))
      const dist = R * dolly
      cam.position.set(Math.sin(ang) * dist, tg.y + dist * (this.model.elev ?? 0.42), Math.cos(ang) * dist)
      cam.lookAt(tg.x, tg.y + 0.5, tg.z)
      this.grid.visible = false
    } else {
      if (this.model) this.model.update(0, lt)
      cam.position.set(Math.sin(t * 0.12) * 2, 6, 15)
      cam.lookAt(0, 3, -3)
      this.grid.visible = tl.S.is3d
    }
    this.renderer.render(this.scene, cam)
    return this.canvas
  }

  dispose() {
    this.setModel(null, null)
    dispose(this.scene)
    this.renderer.dispose()
  }
}

// Dùng chung một sân khấu (một ngữ cảnh WebGL) cho mọi bài học
let instance = null
export function getStage() {
  instance ??= new Stage()
  return instance
}
