import { HttpClient } from '@angular/common/http';
import { Injectable, OnDestroy } from '@angular/core';
import { EMPTY, Observable, Subscription, timer } from 'rxjs';
import { catchError, exhaustMap, shareReplay } from 'rxjs/operators';

import { IRate } from './convert';

export interface IRateList {
  datum: string;
  values: IRate[];
}

@Injectable()
export class DataService implements OnDestroy {
  public data: IRateList;
  public readonly list$: Observable<IRateList>;
  private sub: Subscription;

  constructor(http: HttpClient) {
    this.list$ = timer(0, 5000).pipe(
      exhaustMap(() => http.get<IRateList>('assets/currency.json?nocache=' + Date.now()).pipe(
        catchError(error => {
          console.error('currency.json was not loaded', error);
          return EMPTY;
        })
      )),
      shareReplay(1)
    );
    this.sub = this.list$.subscribe(data => this.data = data);
  }

  // The office's date, in the dd.MM.yyyy form that updateCurrency.php writes.
  get today(): string {
    return new Date().toLocaleDateString('en-GB', { timeZone: 'Europe/Skopje' }).replace(/\//g, '.');
  }

  get isToday(): boolean {
    return !!this.data && this.data.datum === this.today;
  }

  get isSunday(): boolean {
    return new Date().toLocaleDateString('en-GB', { timeZone: 'Europe/Skopje', weekday: 'short' }) === 'Sun';
  }

  reload() {
    location.reload();
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }
}
