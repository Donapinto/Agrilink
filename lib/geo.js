// Village-to-taluka lookup for the pilot area. Extend this list as the pilot grows.
export const VILLAGES = [
  { name: 'Junnar', taluka: 'Junnar' },
  { name: 'Narayangaon', taluka: 'Junnar' },
  { name: 'Ale', taluka: 'Junnar' },
  { name: 'Manchar', taluka: 'Ambegaon' },
  { name: 'Ghodegaon', taluka: 'Ambegaon' },
];

export const villageNames = () => VILLAGES.map((v) => v.name);

export function talukaOf(village) {
  return VILLAGES.find((v) => v.name === village)?.taluka ?? null;
}
