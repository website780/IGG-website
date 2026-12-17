/*
 * What the window shows for Cybersecurity, Cloud and Data, and the point in the story (in units) where each thing
 * happens. All names and figures are examples; the window's title bar says so.
 */

/* ---------- Cybersecurity: each sign-in is checked three ways; one has the right password and nothing else ---------- */
export const CHECKS = ['Password', 'Device', 'Place'];
export type Signin = { who: string; from: string; checks: [boolean, boolean, boolean]; at: number };
export const SIGNINS: Signin[] = [
  { who: 'Sara', from: 'Head office', checks: [true, true, true], at: 0 },
  { who: 'Daniel', from: 'Warehouse', checks: [true, true, true], at: 0 },
  { who: 'Aisha', from: 'Abu Dhabi', checks: [true, true, true], at: 0 },
  { who: 'Priya', from: 'At home', checks: [true, true, true], at: 3.3 },
  { who: 'Omar', from: 'Unknown device', checks: [true, false, false], at: 3.58 },
  { who: 'Yusuf', from: 'Riyadh', checks: [true, true, true], at: 4.36 },
  { who: 'Lena', from: 'Head office', checks: [true, true, true], at: 4.56 },
];
export const CHECK_STEP = 0.07; // between one check and the next
/** the blocked sign-in is lifted out of the list and held */
export const HOLD = [3.98, 4.28] as const;
export const HELD_STEPS = [
  { text: 'Blocked at sign-in', at: 4.3 },
  { text: 'Password changed', at: 4.5 },
  { text: 'Omar back at work', at: 4.74 },
];
export const TEAM = [{ who: 'Layla', role: 'Watching now' }, { who: 'Marcus', role: 'Watching now' }];

/* ---------- Cloud: what nobody uses is found and switched off, and the bill comes down ---------- */
export type Service = { name: string; saves?: number; off?: number };
export const CLOUDS: { name: string; logo: string; h: number; services: Service[] }[] = [
  { name: 'Azure', logo: '/partners/azure.svg', h: 1.75, services: [{ name: 'Website' }, { name: 'Old test server', saves: 3100, off: 5.96 }, { name: 'Payroll' }, { name: 'File storage' }] },
  { name: 'AWS', logo: '/partners/aws.svg', h: 2.2, services: [{ name: 'Customer app' }, { name: 'Backups' }, { name: 'Demo site', saves: 2400, off: 6.12 }, { name: 'Reports' }] },
  { name: 'Google Cloud', logo: '/partners/google-cloud.svg', h: 2.5, services: [{ name: 'Old campaign site', saves: 4000, off: 6.28 }, { name: 'Sales data' }, { name: 'Maps' }, { name: 'Spare database', saves: 1200, off: 6.44 }] },
];
export const OFF = CLOUDS.flatMap((c) => c.services).filter((s): s is Required<Service> => s.off !== undefined);
export const SCAN = [5.4, 5.82] as const;
export const BILL_WAS = 42600;
export const MONTHS: [string, number][] = [['Jul', 0.72], ['Aug', 0.77], ['Sep', 0.82], ['Oct', 0.9], ['Nov', 0.95], ['Now', 1]];

/* ---------- Data: records from three places are lined up, corrected and asked a question ---------- */
/** [as it arrived, corrected, when] where something is wrong, or just the text */
export type Cell = string | [string, string, number];
export type Sale = { cells: [Cell, Cell, Cell, string]; loose: [number, number, number]; copy?: true };
export const COLUMNS = ['Branch', 'Month', 'Sales', 'From'];
export const SALES: Sale[] = [
  { cells: ['Abu Dhabi', 'May', '41,200', 'Sales system'], loose: [-1.1, -0.5, -2.2] },
  { cells: [['abudhabi', 'Abu Dhabi', 7.82], 'June', ['46.9k', '46,900', 7.89], 'Spreadsheet'], loose: [1, 0.9, 2.6] },
  { cells: ['Riyadh', 'May', '38,100', 'Sales system'], loose: [-1.6, 0.4, 1.5] },
  { cells: [['RYD', 'Riyadh', 7.96], 'June', '39,400', 'Spreadsheet'], loose: [0.8, -0.6, -2.4] },
  { cells: ['Riyadh', 'June', '39,400', 'Old system'], loose: [-0.6, 1.1, 2.3], copy: true },
  { cells: ['Head office', 'June', ['52300,0', '52,300', 8.03], 'Old system'], loose: [1.2, 0.5, -1.6] },
];
export const TIDY = [7.36, 7.74] as const;
export const MERGE = [8.12, 8.26] as const; // the copy is taken out and the row below moves up
export const ASK = [8.38, 8.64] as const;
export const ANSWER = [8.7, 8.82] as const;
export const GROWTH: [string, number][] = [['Abu Dhabi', 1], ['Riyadh', 0.46], ['Head office', 0.34]];
export const QUESTION = 'Which branch grew the most this year?';

/* ---------- the ending: what the layer does with what all four report ---------- */
export const NOTICED = [
  'Warehouse link is slowing, engineer booked',
  'Unknown device tried two sites, both blocked',
  'Test server idle again, switched off',
  'Sales records checked, report sent',
];
