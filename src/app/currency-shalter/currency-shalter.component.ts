import { Component } from '@angular/core';

import { IRate } from '../services/convert';
import { DataService } from '../services/data.service';

@Component({
  selector: 'app-currency-shalter',
  templateUrl: './currency-shalter.component.html',
  styleUrls: ['./currency-shalter.component.scss']
})
export class CurrencyShalterComponent {
  constructor(public dataService: DataService) { }

  byCurrency(_index: number, rate: IRate) {
    return rate.currency;
  }
}
