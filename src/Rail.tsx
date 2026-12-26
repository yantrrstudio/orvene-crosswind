// Product Rail Gallery, adapted for Orvène. See NOTICE.txt for the component author and original link.
import * as React from 'react'
type Garment = {
  id: string
  name: string
  image: string
  backImage: string
  amount: number
  category: string
}
const VB_W = 200,
  VB_H = 310,
  ASPECT = VB_W / VB_H,
  HOOK_TOP = 4,
  RAIL_R = 3.4,
  REST = -59,
  GAP = 0.038,
  MIN_WIDE_H = 365,
  CAROUSEL_H = 520
function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function lambert(angle: number) {
  const r = (angle * Math.PI) / 180
  const diffuse = Math.max(0, Math.sin(r) * 0.42 + Math.cos(r) * 0.91)
  return 0.66 + 0.34 * diffuse
}

function Defs({ uid }: { uid: string }) {
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      className="absolute"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-wood`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="color-mix(in oklab, sienna 55%, white)" />
          <stop
            offset="0.45"
            stopColor="color-mix(in oklab, sienna 80%, black)"
          />
          <stop offset="1" stopColor="color-mix(in oklab, sienna 45%, black)" />
        </linearGradient>
        <linearGradient
          id={`${uid}-woodgrain`}
          gradientUnits="userSpaceOnUse"
          spreadMethod="repeat"
          x1="0"
          x2="11"
          y1="0"
          y2="0.6"
        >
          <stop offset="0" stopColor="black" stopOpacity="0" />
          <stop offset="0.45" stopColor="black" stopOpacity="0.16" />
          <stop offset="0.6" stopColor="white" stopOpacity="0.08" />
          <stop offset="1" stopColor="black" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={`${uid}-chrome`}
          gradientUnits="userSpaceOnUse"
          x1="98.5"
          x2="101.7"
          y1="0"
          y2="0"
        >
          <stop offset="0" stopColor="color-mix(in oklab, white 45%, gray)" />
          <stop offset="0.35" stopColor="white" />
          <stop
            offset="0.78"
            stopColor="color-mix(in oklab, gray 65%, black)"
          />
          <stop offset="1" stopColor="color-mix(in oklab, gray 75%, white)" />
        </linearGradient>
      </defs>
    </svg>
  )
}

const HOOK =
  'M100,36 L100,-0.4 C100,-3.4 102.2,-4.2 103.9,-2.8 C104.9,-2 105.4,-1.2 105.6,-0.2'
const HOOK_HI = 'M99.5,30 L99.5,-0.2 C99.5,-2.4 101,-3.2 102.4,-2.6'
const BAR = 'M55,84 Q77,50 100,36 Q123,50 145,84'
const BAR_HI = 'M56,80 Q78,48 100,33 Q122,48 144,80'

function Hook({ uid }: { uid: string }) {
  return (
    <>
      <path
        d={HOOK}
        fill="none"
        stroke="black"
        strokeOpacity="0.28"
        strokeWidth="3.4"
        strokeLinecap="round"
        transform="translate(0.9 1.1)"
      />
      <path
        d={HOOK}
        fill="none"
        stroke={`url(#${uid}-chrome)`}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d={HOOK_HI}
        fill="none"
        stroke="white"
        strokeOpacity="0.6"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
      <ellipse
        cx="105.9"
        cy="0.6"
        rx="1.9"
        ry="0.9"
        fill="black"
        fillOpacity="0.4"
      />
      <rect
        x="96"
        y="27"
        width="8"
        height="9"
        rx="2"
        fill={`url(#${uid}-chrome)`}
      />
      <rect
        x="97.2"
        y="28.2"
        width="2"
        height="6.6"
        rx="1"
        fill="white"
        fillOpacity="0.5"
      />
    </>
  )
}

function Hanger({ uid, clip }: { uid: string; clip: boolean }) {
  return (
    <svg viewBox="0 0 200 310" aria-hidden="true" className="hanger">
      <Hook uid={uid} />
      {clip ? (
        <>
          <path
            d="M75 36 H125"
            stroke="#78503a"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {[79, 121].map((x) => (
            <rect
              key={x}
              x={x - 4}
              y={33}
              width={8}
              height={16}
              rx={2}
              fill="#a8a5a1"
              stroke="#665f59"
              strokeWidth=".8"
            />
          ))}
        </>
      ) : (
        <g>
          <path
            d={BAR}
            fill="none"
            stroke={'url(#' + uid + '-wood)'}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <path
            d={BAR_HI}
            fill="none"
            stroke="#ffdfac"
            opacity=".55"
            strokeWidth="1"
          />
        </g>
      )}
    </svg>
  )
}
type Sim = {
  x: number[]
  vx: number[]
  tx: number[]
  turn: number[]
  vturn: number[]
  tturn: number[]
  swing: number[]
  vswing: number[]
  drag: number
  grab: number
  free: number
  last: number
  raf: number
}

function emptySim(): Sim {
  return {
    x: [],
    vx: [],
    tx: [],
    turn: [],
    vturn: [],
    tturn: [],
    swing: [],
    vswing: [],
    drag: -1,
    grab: 0,
    free: 0,
    last: 0,
    raf: 0,
  }
}

function footprint(h: number, angle: number, sideW = 0.4) {
  const e = clamp(1 - angle / REST, 0, 1)
  const ease = e * e * (3 - 2 * e)
  return h * ASPECT * (sideW + (0.94 - sideW) * ease)
}

export default function ClothingRailHero({
  items,
  inspect,
}: {
  items: Garment[]
  inspect: (p: Garment) => void
}) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const count = items.length
  const stageRef = React.useRef(null as HTMLDivElement | null)
  const slots = React.useRef([] as (HTMLButtonElement | null)[])
  const swings = React.useRef([] as (HTMLSpanElement | null)[])
  const turns = React.useRef([] as (HTMLSpanElement | null)[])
  const drapes = React.useRef([] as (HTMLSpanElement | null)[])
  const shades = React.useRef([] as (HTMLSpanElement | null)[])
  const shadows = React.useRef([] as (HTMLSpanElement | null)[])
  const sim = React.useRef(emptySim())
  const [size, setSize] = React.useState({ width: 0, h: 300, carousel: false })
  const [active, setActive] = React.useState<number | null>(2)
  const [focusIndex, setFocusIndex] = React.useState(2)
  const [reduced, setReduced] = React.useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const pendingOpen = React.useRef(-1)
  const pointer = React.useRef({
    id: -1,
    index: -1,
    x: 0,
    y: 0,
    t: 0,
    moved: false,
    kind: '',
    swipe: 0,
    lastX: 0,
    lastT: 0,
    v: 0,
  })
  const sideWidths = React.useMemo(
    () => items.map((item) => (item.category === 'Bottoms' ? 0.4 : 0.53)),
    [items],
  )
  const live = React.useRef({
    active: null as number | null,
    size,
    reduced,
    count,
    carouselIndex: 0,
    sideWidths,
  })
  live.current = {
    ...live.current,
    active,
    size,
    reduced,
    count,
    sideWidths,
  }

  React.useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  React.useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const measure = (width: number) => {
      const sideW =
        live.current.sideWidths.reduce((sum, w) => sum + w, 0) /
        Math.max(1, live.current.sideWidths.length)
      const restK = footprint(1, REST, sideW) + GAP
      const activeK = footprint(1, 0, sideW) + GAP
      const fit = (width - 30) / (count * restK + (activeK - restK))
      // The first screen should feel like an actual shop rail, not thumbnail cards.
      // On narrow displays keep a full-size garment and let neighbouring pieces enter the stage.
      const carousel = width < 1000 || fit < MIN_WIDE_H
      const h = carousel
        ? Math.min(
            CAROUSEL_H,
            Math.max(250, width * 1.04),
            Math.max(255, innerHeight * 0.62),
          )
        : Math.floor(
            Math.min(
              fit,
              Math.max(390, innerHeight * 0.56),
            ),
          )
      setSize((old) =>
        Math.abs(old.width - width) < 0.5 &&
        old.carousel === carousel &&
        Math.abs(old.h - h) < 0.5
          ? old
          : { width, h: Math.round(h), carousel },
      )
    }
    measure(stage.clientWidth)
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]
      if (box) measure(box.contentRect.width)
    })
    observer.observe(stage)
    const viewport = () => measure(stage.clientWidth)
    addEventListener('resize', viewport)
    return () => {
      observer.disconnect()
      removeEventListener('resize', viewport)
    }
  }, [count])

  const targets = React.useCallback(
    (h: number, width: number, carousel: boolean, front: number | null) => {
      const feet = items.map(
        (_, i) => footprint(h, i === front ? 0 : REST, sideWidths[i]) + h * GAP,
      )
      if (carousel) {
        const centre = front ?? 0
        const xs = feet.map(() => 0)
        xs[centre] = width / 2
        for (let i = centre + 1; i < feet.length; i++)
          xs[i] = (xs[i - 1] ?? 0) + ((feet[i - 1] ?? 0) + (feet[i] ?? 0)) / 2
        for (let i = centre - 1; i >= 0; i--)
          xs[i] = (xs[i + 1] ?? 0) - ((feet[i + 1] ?? 0) + (feet[i] ?? 0)) / 2
        return xs
      }
      const total = feet.reduce((sum, f) => sum + f, 0)
      let cursor = (width - total) / 2
      return feet.map((f) => {
        const x = cursor + f / 2
        cursor += f
        return x
      })
    },
    [items, sideWidths],
  )

  const paint = React.useCallback((i: number) => {
    const s = sim.current
    const { h } = live.current.size
    const w = h * ASPECT
    const slot = slots.current[i]
    if (!slot) return
    const angle = s.turn[i] ?? REST
    const swing = s.swing[i] ?? 0
    slot.style.transform = `translate3d(${((s.x[i] ?? 0) - w / 2).toFixed(2)}px,0,0)`
    const sw = swings.current[i]
    if (sw) sw.style.transform = `rotate(${swing.toFixed(3)}deg)`
    const tu = turns.current[i]
    if (tu) {
      tu.style.transform = `perspective(${Math.max(720,h*1.8)}px) rotateY(${angle.toFixed(2)}deg)`
    }
    const lag = clamp(-(s.vswing[i] ?? 0) * 0.018, -5, 5)
    const dr = drapes.current[i]
    if (dr) dr.style.setProperty('--drape', `${lag.toFixed(3)}deg`)
    const sh = shades.current[i]
    if (sh) sh.style.setProperty('--shade', (1 - lambert(angle)).toFixed(3))
    const shadow = shadows.current[i]
    if (shadow)
      shadow.style.transform = `translate3d(${(w * 0.05).toFixed(1)}px, ${(h * 0.035).toFixed(1)}px, 0) scaleX(${Math.max(0.12, Math.abs(Math.cos((angle * Math.PI) / 180))).toFixed(3)})`
  }, [])

  // Advance the damped hanger springs and keep adjacent garments separated.
  const step = React.useCallback(
    (now: number) => {
      const s = sim.current
      const n = live.current.count
      const dt = s.last ? Math.min(0.034, (now - s.last) / 1000) : 1 / 60
      s.last = now
      const { h, width, carousel } = live.current.size
      let busy = false
      const sub = 2
      const sdt = dt / sub
      for (let k = 0; k < sub; k++) {
        for (let i = 0; i < n; i++) {
          const before = s.vx[i] ?? 0
          if (i !== s.drag) {
            const restoring = now > s.free
            const stiff = restoring ? 130 : 0
            const damp = restoring ? 2 * Math.sqrt(130) * 0.86 : 3.2
            const ax = -stiff * ((s.x[i] ?? 0) - (s.tx[i] ?? 0)) - damp * before
            s.vx[i] = before + ax * sdt
            s.x[i] = (s.x[i] ?? 0) + (s.vx[i] ?? 0) * sdt
          }
          const accel = ((s.vx[i] ?? 0) - before) / sdt
          const ta =
            -150 * ((s.turn[i] ?? 0) - (s.tturn[i] ?? 0)) -
            2 * Math.sqrt(150) * 0.78 * (s.vturn[i] ?? 0)
          s.vturn[i] = (s.vturn[i] ?? 0) + ta * sdt
          s.turn[i] = (s.turn[i] ?? 0) + (s.vturn[i] ?? 0) * sdt
          const sa =
            -24 * (s.swing[i] ?? 0) -
            2.1 * (s.vswing[i] ?? 0) -
            clamp(accel, -6000, 6000) * 0.0045
          s.vswing[i] = (s.vswing[i] ?? 0) + sa * sdt
          s.swing[i] = clamp(
            (s.swing[i] ?? 0) + (s.vswing[i] ?? 0) * sdt,
            -12,
            12,
          )
        }
        for (let pass = 0; pass < 2; pass++) {
          for (let i = 0; i < n - 1; i++) {
            const a = s.x[i] ?? 0
            const b = s.x[i + 1] ?? 0
            const minGap =
              (footprint(h, s.turn[i] ?? REST, live.current.sideWidths[i]) +
                footprint(
                  h,
                  s.turn[i + 1] ?? REST,
                  live.current.sideWidths[i + 1],
                )) /
                2 +
              h * 0.012
            const overlap = minGap - (b - a)
            if (overlap <= 0) continue
            if (i === s.drag) s.x[i + 1] = b + overlap
            else if (i + 1 === s.drag) s.x[i] = a - overlap
            else {
              s.x[i] = a - overlap / 2
              s.x[i + 1] = b + overlap / 2
            }
            const va = s.vx[i] ?? 0
            const vb = s.vx[i + 1] ?? 0
            if (va > vb) {
              const shared = (va + vb) / 2
              if (i !== s.drag) s.vx[i] = shared
              if (i + 1 !== s.drag) s.vx[i + 1] = shared
            }
          }
        }
        if (!carousel && n > 0) {
          const edge = h * 0.06
          const first =
            edge +
            footprint(h, s.turn[0] ?? REST, live.current.sideWidths[0]) / 2
          const last =
            width -
            edge -
            footprint(
              h,
              s.turn[n - 1] ?? REST,
              live.current.sideWidths[n - 1],
            ) /
              2
          if ((s.x[0] ?? 0) < first) {
            s.x[0] = first
            s.vx[0] = Math.abs(s.vx[0] ?? 0) * 0.3
          }
          if ((s.x[n - 1] ?? 0) > last) {
            s.x[n - 1] = last
            s.vx[n - 1] = -Math.abs(s.vx[n - 1] ?? 0) * 0.3
          }
        }
      }
      for (let i = 0; i < n; i++) {
        paint(i)
        if (
          Math.abs(s.vx[i] ?? 0) > 0.4 ||
          (now > s.free && Math.abs((s.x[i] ?? 0) - (s.tx[i] ?? 0)) > 0.25) ||
          Math.abs((s.turn[i] ?? 0) - (s.tturn[i] ?? 0)) > 0.05 ||
          Math.abs(s.vturn[i] ?? 0) > 0.05 ||
          Math.abs(s.swing[i] ?? 0) > 0.02 ||
          Math.abs(s.vswing[i] ?? 0) > 0.05
        )
          busy = true
      }
      if (s.drag >= 0 || now < s.free) busy = true
      if (busy) s.raf = requestAnimationFrame(step)
      else {
        s.raf = 0
        s.last = 0
        for (let i = 0; i < n; i++) {
          if (now > s.free) s.x[i] = s.tx[i] ?? 0
          s.swing[i] = 0
          s.vswing[i] = 0
          paint(i)
        }
      }
    },
    [paint],
  )

  // Render the target positions directly when motion is reduced.
  const kick = React.useCallback(() => {
    const s = sim.current
    if (live.current.reduced) {
      cancelAnimationFrame(s.raf)
      s.raf = 0
      s.last = 0
      for (let i = 0; i < live.current.count; i++) {
        s.x[i] = s.tx[i] ?? 0
        s.turn[i] = s.tturn[i] ?? REST
        s.vx[i] = 0
        s.vturn[i] = 0
        s.swing[i] = 0
        s.vswing[i] = 0
        paint(i)
      }
      return
    }
    if (!s.raf) {
      s.last = 0
      s.raf = requestAnimationFrame(step)
    }
  }, [paint, step])

  const impulse = React.useCallback(
    (i: number, amount: number) => {
      const s = sim.current
      if (live.current.reduced || i < 0 || i >= live.current.count) return
      s.vswing[i] = (s.vswing[i] ?? 0) + amount
      kick()
    },
    [kick],
  )

  React.useLayoutEffect(() => {
    if (!size.width) return
    const s = sim.current
    const front = size.carousel
      ? (active ?? live.current.carouselIndex)
      : active
    const xs = targets(size.h, size.width, size.carousel, front)
    const fresh = s.x.length !== count
    for (let i = 0; i < count; i++) {
      s.tx[i] = (xs[i] ?? 0) + (size.carousel ? pointer.current.swipe : 0)
      s.tturn[i] = i === front ? 0 : REST
      if (fresh || reduced) {
        s.x[i] = s.tx[i] ?? 0
        s.vx[i] = 0
        s.turn[i] = s.tturn[i] ?? REST
        s.vturn[i] = 0
        s.swing[i] = s.swing[i] ?? 0
        s.vswing[i] = s.vswing[i] ?? 0
      }
    }
    if (fresh) {
      s.x.length = count
      for (let i = 0; i < count; i++) paint(i)
    }
    kick()
  }, [size, active, count, reduced, targets, paint, kick])

  React.useEffect(
    () => () => {
      cancelAnimationFrame(sim.current.raf)
      sim.current.raf = 0
    },
    [],
  )

  const choose = React.useCallback(
    (index: number | null) => {
      setActive((old) => {
        if (old === index) return old
        if (index !== null) {
          impulse(index - 1, -30)
          impulse(index + 1, 30)
        }
        if (old !== null && old !== index) {
          impulse(old - 1, 14)
          impulse(old + 1, -14)
        }
        if (index !== null) live.current.carouselIndex = index
        return index
      })
    },
    [impulse],
  )

  function open(index: number) {
    choose(index)
    slots.current[index]?.focus({ preventScroll: true })
    inspect(items[index])
  }
  function nearest(clientX: number, clientY: number) {
    const stage = stageRef.current
    if (!stage) return null
    const box = stage.getBoundingClientRect()
    const x = clientX - box.left
    const y = clientY - box.top
    const { h } = live.current.size
    if (y < 0 || y > h * 1.07 + 16) return null
    const s = sim.current
    let best = null as number | null
    let distance = Infinity
    for (let i = 0; i < live.current.count; i++) {
      const half =
        footprint(h, s.turn[i] ?? REST, live.current.sideWidths[i]) / 2 + 4
      const d = Math.abs(x - (s.x[i] ?? 0))
      if (d < half && d < distance) {
        best = i
        distance = d
      }
    }
    return best
  }

  const onPointerMove = (event: React.PointerEvent) => {
    const p = pointer.current
    const s = sim.current
    const stage = stageRef.current
    if (p.id === event.pointerId && stage) {
      const dx = event.clientX - p.x
      const now = performance.now()
      if (
        !p.moved &&
        Math.abs(dx) > 6 &&
        Math.abs(dx) > Math.abs(event.clientY - p.y)
      ) {
        p.moved = true

        if (stage.isConnected && event.isTrusted)
          stage.setPointerCapture(event.pointerId)
        if (!live.current.size.carousel && p.index >= 0) {
          s.drag = p.index
          s.grab =
            p.x -
            stage.getBoundingClientRect().left -
            (s.x[p.index] ?? 0)
        }
      }
      if (p.moved) {
        const v = (event.clientX - p.lastX) / Math.max(1, now - p.lastT)
        p.v = p.v * 0.6 + v * 0.4
        p.lastX = event.clientX
        p.lastT = now
        if (s.drag >= 0) {
          const x = event.clientX - stage.getBoundingClientRect().left - s.grab
          s.vx[s.drag] = p.v * 1000
          s.x[s.drag] = x
          s.free = now + 900
          // Track the pointer immediately; neighbours continue to settle via springs.
          paint(s.drag)
          kick()
        } else if (live.current.size.carousel) {
          p.swipe = dx
          const xs = targets(
            live.current.size.h,
            live.current.size.width,
            true,
            live.current.active ?? live.current.carouselIndex,
          )
          for (let i = 0; i < live.current.count; i++)
            s.tx[i] = (xs[i] ?? 0) + dx
          kick()
        }
      }
      return
    }
    if (event.pointerType !== 'mouse' || live.current.size.carousel) return
    const hit = nearest(event.clientX, event.clientY)
    const current = live.current.active
    if (current !== null && hit !== current) {
      const box = stage?.getBoundingClientRect()
      const keep = box
        ? Math.abs(event.clientX - box.left - (s.x[current] ?? 0)) <
          footprint(live.current.size.h, 0) / 2 + 14
        : false
      if (
        keep &&
        (hit === null ||
          Math.abs(event.clientY - (box?.top ?? 0)) < live.current.size.h + 40)
      )
        return
    }
    if (hit !== null) {
      choose(hit)
    }
  }

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) return
    const hit = nearest(event.clientX, event.clientY)
    const now = performance.now()
    pendingOpen.current = -1
    pointer.current = {
      id: event.pointerId,
      index: hit ?? -1,
      x: event.clientX,
      y: event.clientY,
      t: now,
      moved: false,
      kind: event.pointerType,
      swipe: 0,
      lastX: event.clientX,
      lastT: now,
      v: 0,
    }
  }

  const finishPointer = (event: React.PointerEvent, cancelled: boolean) => {
    const p = pointer.current
    if (p.id !== event.pointerId) return
    const s = sim.current
    const stage = stageRef.current
    if (stage?.hasPointerCapture(event.pointerId))
      stage.releasePointerCapture(event.pointerId)
    pointer.current = { ...p, id: -1 }
    if (s.drag >= 0) {
      s.drag = -1
      s.free = performance.now() + 700
      kick()
      return
    }
    if (p.moved && live.current.size.carousel) {
      const dx = event.clientX - p.x
      const current = live.current.active ?? live.current.carouselIndex
      const step =
        !cancelled && (Math.abs(dx) > 40 || Math.abs(p.v) > 0.45)
          ? dx < 0
            ? 1
            : -1
          : 0
      pointer.current.swipe = 0
      const next = clamp(current + step, 0, live.current.count - 1)
      s.tx = targets(live.current.size.h, live.current.size.width, true, next)
      choose(next)
      kick()
      for (let i = 0; i < live.current.count; i++)
        impulse(i, clamp(-p.v * 22, -30, 30))
      return
    }
    if (cancelled || p.moved || p.index < 0) return

    const touch = p.kind !== 'mouse'
    if (touch && live.current.active !== p.index) choose(p.index)
    else pendingOpen.current = p.index
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()

    const from = active ?? focusIndex
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? count - 1
          : clamp(from + (event.key === 'ArrowRight' ? 1 : -1), 0, count - 1)
    setFocusIndex(next)
    choose(next)
    slots.current[next]?.focus({ preventScroll: true })
  }

  const current = active === null ? null : items[active]
  const h = size.h
  const boxW = h * ASPECT
  const railY = Math.round(h * 0.07) + 10
  const railR = Math.max(3, Math.round((RAIL_R / VB_H) * h * 10) / 10)
  const selected = active ?? focusIndex
  function skip(delta: number) {
    const next = (selected + delta + count) % count
    setFocusIndex(next)
    choose(next)
  }
  return (
    <section
      className="rack"
      aria-label="Interactive garment rail"
      data-mode={size.carousel ? 'carousel' : 'rail'}
      data-active={active}
    >
      <Defs uid={uid} />
      <div
        data-stage
        ref={stageRef}
        role="group"
        aria-label="Garments"
        onKeyDown={onKeyDown}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        onPointerUp={(e) => finishPointer(e, false)}
        onPointerCancel={(e) => finishPointer(e, true)}
        style={{ height: Math.round(railY + h + 14) }}
      >
        <div
          className="rod"
          style={{ top: railY - railR, height: railR * 2 }}
        />
        {items.map((item, i) => {
          const turned = i === active
          const mask =
            'url("' + item.image + '") top center / contain no-repeat'
          const clip = item.category === 'Bottoms'
          return (
            <button
              key={item.id}
              type="button"
              data-garment={i}
              data-clip={clip}
              aria-haspopup="dialog"
              ref={(el) => {
                slots.current[i] = el
              }}
              tabIndex={i === selected ? 0 : -1}
              aria-label={item.name}
              aria-current={turned}
              aria-describedby={uid + '-caption'}
              style={{
                top: railY - (HOOK_TOP / VB_H) * h,
                width: boxW,
                height: h,
                zIndex: turned ? 30 : 10 + i,
                transform:
                  'translate3d(' +
                  ((sim.current.x[i] ?? 0) - boxW / 2).toFixed(2) +
                  'px,0,0)',
              }}
              onFocus={() => {
                setFocusIndex(i)
                if (pointer.current.id < 0 && pointer.current.kind !== 'touch')
                  choose(i)
              }}
              onClick={(event) => {
                const pending = pendingOpen.current
                pendingOpen.current = -1
                if (event.detail === 0) open(i)
                else if (pending >= 0) open(pending)
              }}
            >
              <span
                className="swing"
                ref={(n) => {
                  swings.current[i] = n
                }}
              >
                <span className="soft">
                  <span
                    className="cloth"
                    ref={(n) => {
                      shadows.current[i] = n
                    }}
                    style={{ mask, WebkitMask: mask }}
                  />
                </span>
                <span
                  className="turn"
                  ref={(n) => {
                    turns.current[i] = n
                  }}
                >
                  <Hanger uid={uid} clip={clip} />
                  <span
                    className="drape"
                    ref={(n) => {
                      drapes.current[i] = n
                    }}
                  >
                    <span className="cloth garment-edge edge-far" style={{ mask, WebkitMask: mask }} />
                    <span className="cloth garment-edge edge-mid" style={{ mask, WebkitMask: mask }} />
                    <span className="cloth garment-edge edge-near" style={{ mask, WebkitMask: mask }} />
                    <img src={item.backImage} className="cloth garment-back" alt="" draggable={false} loading="eager" />
                    <img
                      src={item.image}
                      className="cloth garment-front"
                      alt=""
                      draggable={false}
                      loading="eager"
                      onError={(e) => {
                        e.currentTarget.style.visibility = 'hidden'
                      }}
                    />
                    <span
                      className="cloth tone"
                      ref={(n) => {
                        shades.current[i] = n
                      }}
                      style={{ mask, WebkitMask: mask }}
                    />
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <div className="railctrl">
        <button
          className="circle"
          aria-label="Previous garment"
          onClick={() => skip(-1)}
        >
          <i className="chev prev" />
        </button>
        <div id={uid + '-caption'} aria-live="polite" aria-atomic="true">
          {current && (
            <button className="railname" onClick={() => open(selected)}>
              {current.name}{' '}
              <span>€{current.amount.toLocaleString('en-GB')}</span>
            </button>
          )}
        </div>
        <button
          className="circle"
          aria-label="Next garment"
          onClick={() => skip(1)}
        >
          <i className="chev" />
        </button>
      </div>
    </section>
  )
}
