export type LatLng = { lat: number; lng: number }

export const PANJIM: LatLng = { lat: 15.4909, lng: 73.8278 }

export const GOA_BOX = { latMin: 14.85, latMax: 15.85, lngMin: 73.6, lngMax: 74.4 }

export const inGoa = (p: LatLng) =>
  p.lat >= GOA_BOX.latMin && p.lat <= GOA_BOX.latMax && p.lng >= GOA_BOX.lngMin && p.lng <= GOA_BOX.lngMax

const RAD = Math.PI / 180

export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = (b.lat - a.lat) * RAD
  const dLng = (b.lng - a.lng) * RAD
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

/**
 * Rough ride time in minutes, always shown as "about": road distance is the straight line times 1.4, ridden at 20 km/h
 * up to 5 road km (village lanes), 30 km/h up to 20, and 40 km/h beyond (the highway). Where the speed steps up the
 * time holds at the slower band's last figure, so a longer ride never reads shorter than a nearer one.
 */
export function rideMinutes(straightKm: number): number {
  const road = straightKm * 1.4
  const at = (kmh: number) => (road / kmh) * 60
  return Math.round(road <= 5 ? at(20) : road <= 20 ? Math.max(at(30), 15) : Math.max(at(40), 40))
}
/** The older name, still imported by the detail page and the map. */
export const travelMin = rideMinutes
