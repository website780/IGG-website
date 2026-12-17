/*
 * The company's network, drawn like a metro map: sites joined by lines that only turn in right angles.
 * 10 map units are 1em of the window. Phones get their own smaller map.
 */
export type SiteIcon = 'office' | 'warehouse' | 'server' | 'cloud';
export type Site = { id: string; name: string; note: string; icon: SiteIcon; x: number; y: number };
type P = [number, number];
export type NetMap = { w: number; h: number; sites: Site[]; lines: string[]; main: string; backup: string; detour: string; cut: { x: number; y: number; at: number; size: number } };

/** a line through the points, with its corners rounded to radius r */
export function route(pts: P[], r = 16) {
  let d = `M${pts[0].map((n) => +n.toFixed(1)).join(' ')}`;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i], [px, py] = pts[i - 1], n = pts[i + 1];
    if (!n) { d += `L${+x.toFixed(1)} ${+y.toFixed(1)}`; break; }
    const a = Math.hypot(x - px, y - py) || 1, b = Math.hypot(n[0] - x, n[1] - y) || 1, c = Math.min(r, a / 2, b / 2);
    const f = (v: number) => +v.toFixed(1);
    d += `L${f(x - ((x - px) / a) * c)} ${f(y - ((y - py) / a) * c)}Q${f(x)} ${f(y)} ${f(x + ((n[0] - x) / b) * c)} ${f(y + ((n[1] - y) / b) * c)}`;
  }
  return d;
}

export const WIDE: NetMap = {
  w: 548, h: 246,
  sites: [
    { id: 'hq', name: 'Head office', note: '120 people working', icon: 'office', x: 92, y: 48 },
    { id: 'warehouse', name: 'Warehouse', note: '64 people working', icon: 'warehouse', x: 92, y: 190 },
    { id: 'dc', name: 'Data centre', note: 'Everything runs here', icon: 'server', x: 290, y: 92 },
    { id: 'branch', name: 'Abu Dhabi', note: '38 people working', icon: 'office', x: 290, y: 202 },
    { id: 'cloud', name: 'Cloud', note: 'Email and files', icon: 'cloud', x: 462, y: 48 },
    { id: 'riyadh', name: 'Riyadh', note: '45 people working', icon: 'office', x: 462, y: 162 },
  ],
  lines: [
    route([[92, 48], [190, 48], [190, 82], [290, 82]], 14),
    route([[290, 202], [290, 92]]),
    route([[290, 82], [380, 82], [380, 48], [462, 48]], 14),
    route([[462, 162], [380, 162], [380, 102], [290, 102]], 14),
  ],
  main: route([[92, 180], [190, 180], [190, 102], [290, 102]], 14),
  backup: route([[92, 202], [290, 202]]),
  detour: route([[92, 202], [290, 202], [290, 92]], 14),
  cut: { x: 190, y: 141, at: 50, size: 15 },
};

export const PHONE: NetMap = {
  w: 336, h: 196,
  sites: [
    { id: 'hq', name: 'Head office', note: '120 people working', icon: 'office', x: 82, y: 36 },
    { id: 'warehouse', name: 'Warehouse', note: '64 people working', icon: 'warehouse', x: 82, y: 154 },
    { id: 'dc', name: 'Data centre', note: 'Everything runs here', icon: 'server', x: 254, y: 68 },
    { id: 'branch', name: 'Abu Dhabi', note: '38 people working', icon: 'office', x: 254, y: 158 },
  ],
  lines: [
    route([[82, 36], [167, 36], [167, 58], [254, 58]], 12),
    route([[254, 158], [254, 68]]),
  ],
  main: route([[82, 144], [167, 144], [167, 80], [254, 80]], 12),
  backup: route([[82, 166], [254, 166]]),
  detour: route([[82, 166], [254, 166], [254, 68]], 12),
  cut: { x: 167, y: 112, at: 49, size: 17 },
};
