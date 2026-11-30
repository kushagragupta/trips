export type LatLng = { lat: number; lng: number }

export const PANJIM: LatLng = { lat: 15.4909, lng: 73.8278 }

const RAD = Math.PI / 180

export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = (b.lat - a.lat) * RAD
  const dLng = (b.lng - a.lng) * RAD
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

/** Rough ride time: straight-line distance times 1.4 for roads, at 25 km/h. Always shown as "about". */
export const travelMin = (km: number) => Math.round(((km * 1.4) / 25) * 60)
