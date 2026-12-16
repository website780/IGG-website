import * as THREE from 'three';
import { SANS } from '../fonts.js';

/*
 * The artwork on the tiles: one texture holding 42 small software cards, each a plain event from a working
 * day (a sign-in, a backup, an invoice). The texture stores masks, not colours, so a card can turn from white
 * to purple or amber without its text ever blurring or swapping:
 *   red = title and icon strokes, green = the second line, blue = the icon's plate
 * TilesWorld's shader mixes the actual colours per tile.
 */

export const COLS = 6;
export const ROWS = 7;
export const CARD_W = 1;
export const CARD_H = 0.6;

// 24 x 24 line icons
const ICONS = {
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.6 3.7-5.5 7.5-5.5s6.700 1.900 7.500 5.500',
  shield: 'M12 3l7.500 3v5.500c0 4.600-3 8-7.500 9.500-4.500-1.500-7.500-4.900-7.500-9.500V6zM9 12l2.200 2.200L15.300 10',
  cloud: 'M7 18.500a4.500 4.500 0 0 1-.4-9 6 6 0 0 1 11.500 1.300A3.900 3.900 0 0 1 17.500 18.500z',
  file: 'M6.500 3.500h7.500l4 4v13h-11.500zM13.700 3.700v4.100h4.100M9.500 12.500h5.500M9.500 16h5.500',
  mail: 'M3.500 6h17v12.500h-17zM4 6.700l8 6.300 8-6.300',
  check: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.300l2.800 2.800L16 9.700',
  wifi: 'M3.500 9.800a12.500 12.500 0 0 1 17 0M6.500 13.200a8 8 0 0 1 11 0M9.500 16.500a3.600 3.600 0 0 1 5 0M12 19.600v.1',
  data: 'M12 9c4.100 0 7-1.300 7-3s-2.900-3-7-3-7 1.300-7 3 2.900 3 7 3zM5 6v12c0 1.700 2.900 3 7 3s7-1.300 7-3V6M5 12c0 1.700 2.900 3 7 3s7-1.300 7-3',
  chart: 'M4 4v16h16M8.500 16v-4M13 16V8M17.500 16v-6',
  laptop: 'M5.500 5h13v10.500h-13zM3 19h18',
  key: 'M8 15.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 11.500h9M18 11.500v3.500',
  refresh: 'M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4h-4',
  box: 'M4 7.500l8-4 8 4v9l-8 4-8-4zM4.300 7.700L12 11.500l7.700-3.800M12 11.500v8.700',
  coins: 'M3.500 6h17v12h-17zM3.500 10h17M7 14.500h3.500',
};

// title, second line, icon. Grouped by service, so each scene can draw on the right ones (KINDS below).
const CARDS = [
  ['Laptop patched', 'Finance team', 'laptop'], ['Wi-Fi healthy', 'Second floor', 'wifi'], ['Email running', 'All offices', 'mail'],
  ['VPN connected', 'Remote team', 'key'], ['Ticket closed', 'Service desk', 'check'], ['Printer online', 'Front desk', 'file'],
  ['Update planned', 'Sunday 02:00', 'refresh'], ['New starter ready', 'HR team', 'user'], ['Backup finished', 'Last night', 'data'],
  ['Storage healthy', '62% used', 'data'], ['Link healthy', 'Head office', 'wifi'], ['Password reset', 'Sales team', 'key'],
  ['Sign-in approved', 'Sales team', 'user'], ['Email scanned', 'No threats found', 'shield'], ['Device trusted', 'Compliance', 'shield'],
  ['Access reviewed', 'This quarter', 'key'], ['File encrypted', 'Legal team', 'file'], ['Alert reviewed', 'Security team', 'shield'],
  ['App deployed', 'Azure', 'cloud'], ['Database moved', 'AWS', 'cloud'], ['Cost checked', 'Google Cloud', 'coins'],
  ['Server resized', 'AWS', 'cloud'], ['Archive stored', 'Azure', 'box'], ['Test copy removed', 'Google Cloud', 'cloud'],
  ['Invoice matched', 'Accounts', 'file'], ['Order received', 'Online store', 'box'], ['Report ready', 'Board pack', 'chart'],
  ['Customer added', 'CRM', 'user'], ['Stock counted', 'Warehouse', 'box'], ['Shipment booked', 'Logistics', 'box'],
  ['Payment received', 'Accounts', 'coins'], ['Contract signed', 'Legal team', 'file'], ['Forecast updated', 'Operations', 'chart'],
  ['Table refreshed', 'Data platform', 'data'], ['Sales up 4%', 'This week', 'chart'], ['Payroll sent', 'HR team', 'coins'],
  ['Unknown sign-in', 'New device, 03:12', 'user'], ['Meeting booked', 'Board room', 'check'], ['Leave approved', 'HR team', 'user'],
  ['Quote sent', 'Sales team', 'file'], ['Licence renewed', 'Operations', 'refresh'], ['Visitor signed in', 'Reception', 'user'],
];

/** which cards suit which service: first index and how many */
export const KINDS = { managed: [0, 12], security: [12, 6], cloud: [18, 6], data: [24, 12], threat: [36, 1], any: [0, 36] };

export function makeCards(renderer, small) {
  const cw = small ? 384 : 640;
  const ch = cw * CARD_H;
  const c = document.createElement('canvas');
  c.width = cw * COLS;
  c.height = ch * ROWS;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'lighter'; // each mask adds to its own channel
  g.textBaseline = 'alphabetic';
  const k = cw / 640;
  CARDS.forEach(([title, sub, icon], i) => {
    g.save();
    g.translate((i % COLS) * cw, Math.floor(i / COLS) * ch);
    g.scale(k, k);
    // icon plate
    g.fillStyle = '#00f';
    g.beginPath();
    g.roundRect(52, 52, 112, 112, 30);
    g.fill();
    g.save();
    g.translate(72, 72);
    g.scale(3, 3);
    g.strokeStyle = '#f00';
    g.lineWidth = 1.9;
    g.lineCap = g.lineJoin = 'round';
    g.stroke(new Path2D(ICONS[icon]));
    g.restore();
    // title, shrunk only if it would run past the card's right margin
    g.fillStyle = '#f00';
    let size = 66;
    g.font = `600 ${size}px ${SANS}`;
    const w = g.measureText(title).width;
    if (w > 536) { size *= 536 / w; g.font = `600 ${size}px ${SANS}`; }
    g.fillText(title, 52, 258);
    g.fillStyle = '#0f0';
    g.font = `500 44px ${SANS}`;
    g.fillText(sub, 52, 322);
    g.restore();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/* a thin card with rounded corners lying flat: its face points up, its text reads along x */
export function cardGeometry(small) {
  const w = CARD_W, h = CARD_H, r = 0.085, b = 0.012, depth = 0.03;
  const s = new THREE.Shape();
  const x = -w / 2 + b, y = -h / 2 + b, W = w - 2 * b, H = h - 2 * b, R = r - b;
  s.moveTo(x + R, y);
  s.lineTo(x + W - R, y); s.absarc(x + W - R, y + R, R, -Math.PI / 2, 0, false);
  s.lineTo(x + W, y + H - R); s.absarc(x + W - R, y + H - R, R, 0, Math.PI / 2, false);
  s.lineTo(x + R, y + H); s.absarc(x + R, y + H - R, R, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + R); s.absarc(x + R, y + R, R, Math.PI, Math.PI * 1.5, false);
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: small ? 1 : 2, curveSegments: small ? 4 : 7 });
  geo.translate(0, 0, -depth / 2);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  geo.rotateX(-Math.PI / 2);
  return geo;
}
