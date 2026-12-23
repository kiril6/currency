import { Component } from '@angular/core';

import { convert, IRate } from './services/convert';
import { DataService } from './services/data.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  providers: [DataService]
})
export class AppComponent {
  public amount: number;
  public currencyFrom = '';
  public currencyTo = '';

  constructor(public dataService: DataService) { }

  get rates(): IRate[] {
    return this.dataService.data ? this.dataService.data.values.filter(rate => rate.checked) : [];
  }

  get result(): string {
    const value = convert(this.rates, this.amount, this.currencyFrom, this.currencyTo);
    return value === null ? '' : `${this.amount} ${this.currencyFrom} = ${value.toFixed(2)} ${this.currencyTo}`;
  }

  // Keeps the <option> elements, and so an open dropdown, when a poll replaces the list.
  byCurrency(_index: number, rate: IRate) {
    return rate.currency;
  }

  refreshCalc() {
    this.amount = null;
    this.currencyFrom = '';
    this.currencyTo = '';
  }

  closeModal() {
    document.getElementById('myModal').classList.remove('showB', 'calculator');
  }
}
