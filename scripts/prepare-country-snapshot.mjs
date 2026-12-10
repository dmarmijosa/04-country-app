import { readFileSync, writeFileSync } from 'node:fs';

const sourcePath = process.argv[2];
if (!sourcePath) throw new Error('Provide the path to the upstream countriesV3.1.json.');

const upstreamCountries = JSON.parse(readFileSync(sourcePath, 'utf8'));
const countryRecords = upstreamCountries.map((upstreamCountry) => ({
  cca2: upstreamCountry.cca2,
  cca3: upstreamCountry.cca3,
  flag: upstreamCountry.flag,
  flagSvg: upstreamCountry.flags.svg,
  name: upstreamCountry.translations.spa?.common ?? upstreamCountry.name.common,
  names: [...new Set([upstreamCountry.name.common, upstreamCountry.name.official, upstreamCountry.translations.spa?.common].filter(Boolean))],
  capitals: upstreamCountry.capital ?? [],
  population: upstreamCountry.population,
  region: upstreamCountry.region,
  subRegion: upstreamCountry.subregion ?? '',
}));

const snapshotJson = '[\n' + countryRecords.map((countryRecord) => '  ' + JSON.stringify(countryRecord)).join(',\n') + '\n]\n';
writeFileSync(new URL('../public/data/countries.json', import.meta.url), snapshotJson);
