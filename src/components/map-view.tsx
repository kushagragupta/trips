'use client'
import 'leaflet/dist/leaflet.css'
import type { CircleMarker, CircleMarkerOptions, LayerGroup, LeafletMouseEvent, Map as LeafletMap } from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { GOA_BOX, type LatLng } from '@/lib/geo'
import { fitTo, pinLook } from '@/lib/map'
import type { Tier } from '@/lib/schema'
import type { MarkState } from './mark'

/** Where the tiles come from. The one place to change when another provider takes over. */
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

export type Pin = LatLng & { id: string; state: MarkState; tier?: Tier }

type Leaflet = typeof import('leaflet')
type ShapeOptions = CircleMarkerOptions & { shape?: 'square' | 'tick' }

/** What Leaflet's canvas renderer hands a path while it draws. The same across 1.x, but not in its published types. */
type Drawn = {
  options: ShapeOptions
  _point: { x: number; y: number }
  _radius: number
  _empty(): boolean
  _renderer: {
    _ctx: CanvasRenderingContext2D
    _drawing: boolean
    _updateCircle(layer: Drawn): void
    _fillStroke(ctx: CanvasRenderingContext2D, layer: Drawn): void
  }
}

/** A circle marker that can also be drawn as a square (a stay) or carry a tick (done), on the same canvas as the rest. */
function shapes(L: Leaflet) {
  return L.CircleMarker.extend({
    _updatePath(this: Drawn) {
      const { _renderer: canvas, _point: at, _radius: r, options } = this
      if (options.shape !== 'square') canvas._updateCircle(this)
      if (!options.shape || !canvas._drawing || this._empty()) return
      const ctx = canvas._ctx
      ctx.beginPath()
      if (options.shape === 'square') {
        ctx.rect(at.x - r, at.y - r, r * 2, r * 2)
        canvas._fillStroke(ctx, this)
      } else {
        // The tick takes the ring's colour and weight, which drawing the circle left set on the canvas.
        ctx.moveTo(at.x - r * 0.42, at.y + r * 0.04)
        ctx.lineTo(at.x - r * 0.12, at.y + r * 0.34)
        ctx.lineTo(at.x + r * 0.44, at.y - r * 0.3)
        ctx.stroke()
      }
    },
  }) as unknown as new (at: LatLng, options: ShapeOptions) => CircleMarker
}

const GOA: [number, number][] = [[GOA_BOX.latMin, GOA_BOX.lngMin], [GOA_BOX.latMax, GOA_BOX.lngMax]]
// Drawn in this order, so what the visitor has acted on is never hidden under what they have not.
const RANK: Record<MarkState, number> = { none: 0, done: 1, saved: 2, booked: 3 }
const REACH = 22 // pixels: a tap this close to a pin picks it, which makes each pin a 44 pixel target
const STILL = { animate: false } // nothing on this screen moves on its own

/**
 * A pin's radius and ring at a zoom. All of Goa at once holds four hundred places, which full-size marks pile into one
 * blot, so they shrink to dots until the map is close enough to tell them apart. The tap reach stays 22 pixels.
 */
const size = (zoom: number) => (zoom >= 13 ? { radius: 9, weight: 2.5, rim: 2 } : zoom >= 11 ? { radius: 6, weight: 2, rim: 1.5 } : { radius: 4, weight: 1.5, rim: 1 })

type Props = {
  pins: Pin[]
  homes: LatLng[]
  me: LatLng | null
  focus?: string
  /** What the pins are a view of, the filter: when it changes the map is fitted to the new pins. */
  view: string
  onPick(id: string): void
  /** Whether the tiles are arriving: false when the first of them fails, or the map itself could not be fetched. */
  onTiles(ok: boolean): void
}

/**
 * The map. Every pin is the item's own mark, drawn on one canvas: hollow, solid, red or ticked.
 * A stay is a square and the visitor is a ringed dot. The map is made once; pins are redrawn when they change.
 */
export function MapView({ pins, homes, me, focus, view, onPick, onTiles }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const made = useRef<{ L: Leaflet; map: LeafletMap; layer: LayerGroup; Shape: ReturnType<typeof shapes> } | null>(null)
  const fitted = useRef<string | null>(null) // the view the map was last fitted to
  const found = useRef(false) // whether the map has been centred on the visitor
  const [ready, setReady] = useState(false)
  const [zoom, setZoom] = useState(0)

  useEffect(() => {
    let live = true
    let map: LeafletMap | undefined
    let sizes: ResizeObserver | undefined
    ;(async () => {
      const L = (await import('leaflet')).default // Leaflet reads `window` as it loads, so it is fetched here
      if (!live || !el.current) return
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      map = L.map(el.current, { preferCanvas: true, zoomControl: false, zoomAnimation: !calm, fadeAnimation: !calm, inertia: !calm }).fitBounds(GOA, STILL)
      // The credit is a pill (globals.css) in the corner the zoom buttons leave free, and opens beside the app, not in place of it.
      map.attributionControl.setPrefix(false).setPosition('bottomleft')
      let arrived = false
      const credit = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
      L.tileLayer(TILE_URL, { maxZoom: 19, attribution: `&copy; ${credit} contributors` })
        .on('tileload', () => {
          arrived = true
          onTiles(true)
        })
        // One tile lost on a map that is otherwise arriving is not worth taking the map away for.
        .on('tileerror', () => arrived || onTiles(false))
        .addTo(map)
      // The row under the map opens and closes, and the map gives up or takes back that room.
      sizes = new ResizeObserver(() => map?.invalidateSize())
      sizes.observe(el.current)
      map.on('zoomend', () => setZoom(map!.getZoom()))
      made.current = { L, map, layer: L.layerGroup().addTo(map), Shape: shapes(L) }
      setReady(true)
    })().catch(() => onTiles(false))
    return () => {
      live = false
      sizes?.disconnect()
      map?.remove()
      made.current = null
    }
  }, [onTiles])

  useEffect(() => {
    if (!made.current) return
    const { L, map, layer, Shape } = made.current
    // Read at each draw, so the pins follow the theme.
    const css = getComputedStyle(document.documentElement)
    const [ink, ground, go] = ['--ink', '--ground', '--go'].map(name => css.getPropertyValue(name).trim())
    const base = { interactive: false, fillOpacity: 1, weight: 2.5, color: ink, fillColor: ground }

    layer.clearLayers()
    for (const home of homes) new Shape(home, { ...base, shape: 'square', radius: 8, color: ground, fillColor: ink }).addTo(layer)
    // Read here, not from `zoom`: the first draw comes before the map has reported a zoom. `zoom` only asks for the redraw.
    const dot = size(map.getZoom())
    // A Must-do dot is drawn over the hollow marks around it: it is there to be seen from across Goa.
    const rank = (p: Pin) => RANK[p.state] + (p.state === 'none' && p.tier === 1 ? 0.5 : 0)
    for (const pin of [...pins].sort((a, b) => Number(a.id === focus) - Number(b.id === focus) || rank(a) - rank(b))) {
      const at = pin.id === focus
      const look = pinLook(pin.state, at ? undefined : pin.tier, at ? 13 : dot.radius) // the picked pin is the row's own mark, full size
      new Shape(pin, {
        ...base,
        weight: at ? 2.5 : dot.weight,
        // A dot too small to hold a tick is drawn hollow; the tick comes back once the map is close.
        shape: pin.state === 'done' && look.radius >= 9 ? 'tick' : undefined,
        radius: look.radius,
        fillColor: { ground, ink, go }[look.fill],
        // A solid mark keeps a rim of the ground colour, so it stands clear of the map under it. A Must-do dot has no edge at all.
        ...(look.rim ? { weight: at ? 2 : dot.rim, color: ground } : look.ring ? null : { stroke: false }),
      }).addTo(layer)
    }
    if (me) {
      L.circleMarker(me, { ...base, radius: 10 }).addTo(layer)
      L.circleMarker(me, { ...base, radius: 4, stroke: false, fillColor: ink }).addTo(layer)
    }

    // Fitted when the map opens and when the filter changes, never when a pin is only saved or picked: to the picked
    // item, else on the visitor, else to the pins in Goa (a day trip out of state would shrink Goa to a blot).
    const first = fitted.current === null
    if (view !== fitted.current) {
      fitted.current = view
      const target = first ? pins.find(p => p.id === focus) : undefined
      if (target) map.setView(target, 15, STILL)
      else if (first && me) map.setView(me, 13, STILL)
      else if (pins.length) map.fitBounds(L.latLngBounds(fitTo(pins)), { ...STILL, padding: [32, 32], maxZoom: 15 })
      if (first && (target || me)) found.current = true
    } else if (me && !found.current) {
      // Location arrived after the map opened: the visitor asked where they are, so the map goes there.
      map.setView(me, Math.max(map.getZoom(), 13), STILL)
    }
    if (me) found.current = true

    // Leaflet's own hit test takes the pin drawn last, not the nearest, so taps are settled here.
    const tap = (e: LeafletMouseEvent) => {
      const near = pins
        .map(p => ({ id: p.id, px: map.latLngToContainerPoint(p).distanceTo(e.containerPoint) }))
        .filter(p => p.px <= REACH)
        .sort((a, b) => a.px - b.px)
      if (!near.length) return
      // Pins on the same spot: a tap on the one already picked moves to the next of them.
      const stack = near.filter(p => p.px - near[0].px < 4)
      onPick(stack[(stack.findIndex(p => p.id === focus) + 1) % stack.length].id)
    }
    map.on('click', tap)
    return () => {
      map.off('click', tap)
    }
  }, [ready, zoom, pins, homes, me, focus, view, onPick])

  const target = pins.find(p => p.id === focus)
  const [lat, lng] = [target?.lat, target?.lng]
  useEffect(() => {
    if (lat !== undefined && lng !== undefined) made.current?.map.panTo([lat, lng], STILL)
  }, [ready, lat, lng])

  return (
    <div className="relative isolate flex-1 bg-raised">
      <div
        ref={el}
        role="region"
        aria-label="Map. Arrow keys move it. The same places are listed in Explore."
        className="absolute inset-0 z-0"
      />
      {ready ? (
        <div className="absolute right-3 bottom-3 z-10 flex flex-col overflow-hidden rounded-full border-[1.5px] border-ink bg-raised">
          <button type="button" aria-label="Zoom in" className="grid size-11 place-items-center -outline-offset-2 hover:bg-ink/5 active:bg-ink/10" onClick={() => made.current?.map.zoomIn()}>
            <PlusIcon aria-hidden size={18} weight="bold" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            className="grid size-11 place-items-center border-t-[1.5px] border-ink -outline-offset-2 hover:bg-ink/5 active:bg-ink/10"
            onClick={() => made.current?.map.zoomOut()}
          >
            <MinusIcon aria-hidden size={18} weight="bold" />
          </button>
        </div>
      ) : (
        <p role="status" className="absolute inset-0 grid place-items-center text-sm font-semibold">
          Loading the map
        </p>
      )}
    </div>
  )
}
