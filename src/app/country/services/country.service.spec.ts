import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { CountryService } from './country.service';

describe('CountryService', () => {
  const snapshot = [{
    cca2: 'ES', cca3: 'ESP', flag: '🇪🇸', flagSvg: 'https://flagcdn.com/es.svg',
    name: 'España', names: ['Spain', 'Kingdom of Spain', 'España'],
    capitals: ['Madrid'], population: 47351567, region: 'Europe', subRegion: 'Southern Europe',
  }, {
    cca2: 'AX', cca3: 'ALA', flag: '🇦🇽', flagSvg: 'https://flagcdn.com/ax.svg',
    name: 'Åland', names: ['Åland'], capitals: ['Mariehamn'],
    population: 30000, region: 'Europe', subRegion: 'Northern Europe',
  }];
  let service: CountryService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CountryService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('uses the same local snapshot for name, capital, region, and code lookups', async () => {
    const byName = firstValueFrom(service.searchByCountry(' ESPANA '));
    const byCapital = firstValueFrom(service.searchByCapital('MADRID'));
    const byRegion = firstValueFrom(service.searchByRegion('europe'));
    const byCode = firstValueFrom(service.searchByCountryByAlphaCode('esp'));
    http.expectOne('data/countries.json').flush(snapshot);

    expect((await byName).map(({ name }) => name)).toEqual(['España']);
    expect((await byCapital).map(({ capital }) => capital)).toEqual(['Madrid']);
    expect((await byRegion).map(({ cca2 }) => cca2)).toEqual(['ES', 'AX']);
    expect((await byCode).cca2).toBe('ES');
    expect((await firstValueFrom(service.searchByCountry('spain')))[0].name).toBe('España');
  });

  it('returns an empty result without a request for blank input', async () => {
    expect(await firstValueFrom(service.searchByCountry('  '))).toEqual([]);
  });

  it('distinguishes no matches from an unknown country detail', async () => {
    const unmatched = firstValueFrom(service.searchByCapital('No Capital'));
    const badCode = firstValueFrom(service.searchByCountryByAlphaCode('ZZ'));
    const rejection = expectAsync(badCode).toBeRejectedWithError('No se encontró el país solicitado');
    http.expectOne('data/countries.json').flush(snapshot);
    expect(await unmatched).toEqual([]);
    await rejection;
  });
});
