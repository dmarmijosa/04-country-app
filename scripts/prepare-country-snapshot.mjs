import { readFileSync, writeFileSync } from 'node:fs';

const source = process.argv[2];
if (!source) throw new Error('Provide the path to the upstream countriesV3.1.json.');

const rows = JSON.parse(readFileSync(source, 'utf8'));
const records = rows.map((row) => ({
  cca2: row.cca2,
  cca3: row.cca3,
  flag: row.flag,
  flagSvg: row.flags.svg,
  name: row.translations.spa?.common ?? row.name.common,
  names: [...new Set([row.name.common, row.name.official, row.translations.spa?.common].filter(Boolean))],
  capitals: row.capital ?? [],
  population: row.population,
  region: row.region,
  subRegion: row.subregion ?? '',
}));

const data = '[\n' + records.map((record) => '  ' + JSON.stringify(record)).join(',\n') + '\n]\n';
writeFileSync(new URL('../public/data/countries.json', import.meta.url), data);
