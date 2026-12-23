import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, fromEvent, merge, timer } from 'rxjs';
import { catchError, exhaustMap, filter, map, tap } from 'rxjs/operators';

import { IRate } from './convert';

export interface IRateList {
  datum: string;
  values: IRate[];
}

// The office's date, in the dd.MM.yyyy form that updateCurrency.php writes.
export function officeDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { timeZone: 'Europe/Skopje' }).replace(/\//g, '.');
}

@Injectable({ providedIn: 'root' })
export class DataService {
  readonly data = signal<IRateList | undefined>(undefined);
  // Moves with every poll, so whatever depends on the clock follows it on a screen left open for days.
  readonly now = signal(new Date());
  private readonly failed = signal(false);

  readonly today = computed(() => officeDate(this.now()));
  readonly state = computed<'loading' | 'failed' | 'today' | 'sunday' | 'not-published'>(() => {
    const data = this.data();
    if (!data) {
      return this.failed() ? 'failed' : 'loading';
    }
    if (data.datum === this.today()) {
      return 'today';
    }
    const sunday = this.now().toLocaleDateString('en-GB', { timeZone: 'Europe/Skopje', weekday: 'short' }) === 'Sun';
    return sunday ? 'sunday' : 'not-published';
  });

  constructor() {
    const http = inject(HttpClient);
    const poll = timer(0, 30000).pipe(map(tick => tick === 0));
    const shown = fromEvent(document, 'visibilitychange').pipe(map(() => false));
    merge(poll, shown).pipe(
      tap(() => this.now.set(new Date())),
      // A hidden tab does not ask; it asks again as soon as it is looked at.
      filter(first => first || !document.hidden),
      exhaustMap(() => http.get<IRateList>('assets/currency.json?nocache=' + Date.now()).pipe(
        catchError(error => {
          console.error('currency.json was not loaded', error);
          this.failed.set(true);
          return EMPTY;
        })
      )),
      filter(list => Array.isArray(list?.values)),
      takeUntilDestroyed()
    ).subscribe(list => this.data.set(list));
  }

  reload() {
    location.reload();
  }
}
