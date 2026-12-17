/* line icons for the software window and the night scene, on a 20 x 20 grid */
export const PATHS = {
  office: 'M4 17V4.5A1.5 1.5 0 015.5 3h6A1.5 1.5 0 0113 4.5V17M13 8h1.5A1.5 1.5 0 0116 9.5V17M2.5 17h15M7 6.5h3M7 10h3M7 13.5h3',
  warehouse: 'M2.5 17V7.5L10 3.5l7.5 4V17M6 17v-6.5h8V17M6 13.7h8',
  server: 'M4.5 3.5h11a1 1 0 011 1V8a1 1 0 01-1 1h-11a1 1 0 01-1-1V4.5a1 1 0 011-1zM4.5 11h11a1 1 0 011 1v3.5a1 1 0 01-1 1h-11a1 1 0 01-1-1V12a1 1 0 011-1zM6.5 6.2h2M6.5 13.7h2',
  cloud: 'M6 15.5a3.5 3.5 0 01-.4-7A4.8 4.8 0 0114.8 8 3.8 3.8 0 0114.5 15.5z',
  shield: 'M10 2.8l6 2.2v4.4c0 3.8-2.5 6.500-6 7.800-3.500-1.300-6-4-6-7.800V5z',
  data: 'M4 5c0-1.200 2.700-2 6-2s6 .8 6 2-2.700 2-6 2-6-.8-6-2zM4 5v10c0 1.200 2.700 2 6 2s6-.8 6-2V5M4 10c0 1.200 2.700 2 6 2s6-.8 6-2',
  network: 'M7.500 3h5v4h-5zM2.500 13h5v4h-5zM12.500 13h5v4h-5zM10 7v3M5 13v-3h10v3',
  layers: 'M10 3l7 3.700-7 3.700-7-3.700zM3.500 10.300L10 13.700l6.500-3.400M3.500 13.600L10 17l6.500-3.400',
  search: 'M9 14.500a5.500 5.500 0 100-11 5.500 5.500 0 000 11zM13 13l4 4',
  tick: 'M4.500 10.500l3.500 3.500 7.500-8',
  stop: 'M5.500 5.500l9 9M14.500 5.500l-9 9',
  warn: 'M10 5v6.500M10 14.500v.1',
};
export type IconName = keyof typeof PATHS;

export default function Icon({ name }: { name: IconName }) {
  return <svg className="p2-desk__icon" viewBox="0 0 20 20"><path d={PATHS[name]} /></svg>;
}
