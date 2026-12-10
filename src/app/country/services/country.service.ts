import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, of, shareReplay } from 'rxjs';
import type { Country } from '../interfaces/country.interface';

type CountryRecord = Omit<Country, 'capital'> & {
  cca3: string;
  names: string[];
  capitals: string[];
};

function normalize(text: string): string {
  return text.trim().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

function toCountry({ cca3, names, capitals, ...country }: CountryRecord): Country {
  return { ...country, capital: capitals.join(', ') };
}

@Injectable({ providedIn: 'root' })
export class CountryService {
  private readonly countries$ = inject(HttpClient)
    .get<CountryRecord[]>('data/countries.json')
    .pipe(shareReplay({ bufferSize: 1, refCount: false }));

  searchByCapital(query: string): Observable<Country[]> {
    return this.search(query, (country, value) =>
      country.capitals.some((capital) => normalize(capital).includes(value)),
    );
  }

  searchByCountry(query: string): Observable<Country[]> {
    return this.search(query, (country, value) =>
      country.names.some((name) => normalize(name).includes(value)),
    );
  }

  searchByRegion(query: string): Observable<Country[]> {
    return this.search(query, (country, value) => normalize(country.region) === value);
  }

  searchByCountryByAlphaCode(code: string): Observable<Country> {
    const value = code.trim().toUpperCase();
    return this.countries$.pipe(
      map((countries) => {
        const country = countries.find(({ cca2, cca3 }) => value === cca2 || value === cca3);
        if (!country) throw new Error('No se encontró el país solicitado');
        return toCountry(country);
      }),
    );
  }

  private search(
    query: string,
    match: (country: CountryRecord, query: string) => boolean,
  ): Observable<Country[]> {
    const value = normalize(query);
    if (!value) return of([]);

    return this.countries$.pipe(
      map((countries) => countries.filter((country) => match(country, value)).map(toCountry)),
    );
  }
}
