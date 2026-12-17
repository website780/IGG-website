// This homepage's About: the main homepage's words, figures and places (content/front.ts), with each place's latitude
// and longitude for the globe. The places still need the client's confirmation, as on the main homepage.
import { FRONT_ABOUT, WORLD_PLACES } from '@/content/front';

export { FRONT_ABOUT as ABOUT };

export const HOME = { name: 'Dubai', latitude: 25.2048, longitude: 55.2708 };

const AT: Record<string, [number, number]> = {
  London: [51.5072, -0.1276],
  Singapore: [1.3521, 103.8198],
  'New York': [40.7128, -74.006],
  Mumbai: [19.076, 72.8777],
  Seattle: [47.6062, -122.3321],
  Sydney: [-33.8688, 151.2093],
  Johannesburg: [-26.2041, 28.0473],
  Riyadh: [24.7136, 46.6753],
  Austin: [30.2672, -97.7431],
  Tokyo: [35.6762, 139.6503],
  Walldorf: [49.3064, 8.6428],
  'São Paulo': [-23.5505, -46.6333],
  'San Jose': [37.3382, -121.8863],
  Beijing: [39.9042, 116.4074],
};

export type GlobePlace = { id: string; name: string; kind: 'partner' | 'client'; latitude: number; longitude: number; main: boolean };

export const PLACES: GlobePlace[] = WORLD_PLACES.map((p) => {
  const at = AT[p.name];
  if (!at) throw new Error(`No latitude and longitude for ${p.name}`);
  return { id: p.name.toLowerCase().replace(/[^a-z]+/g, '-'), name: p.name, kind: p.kind, latitude: at[0], longitude: at[1], main: !!p.main };
});
