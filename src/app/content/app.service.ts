import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { IRate } from '../services/convert';

export interface IMessage {
  name?: string;
  email?: string;
  messageBox?: string;
  website?: string;
}

export type RateUpdate = Pick<IRate, 'currency' | 'buy' | 'sell' | 'checked'>;

@Injectable({ providedIn: 'root' })
export class AppService {
  constructor(private http: HttpClient) { }

  sendEmail(message: IMessage): Observable<any> {
    return this.http.post('assets/mailer.php', message);
  }

  saveRates(password: string, values: RateUpdate[]): Observable<any> {
    return this.http.post('assets/updateCurrency.php', { password, values });
  }
}
