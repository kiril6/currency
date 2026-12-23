import { Component } from '@angular/core';

import { IRate } from '../services/convert';
import { DataService } from '../services/data.service';

@Component({
  selector: 'app-currency-list',
  templateUrl: './currency-list.component.html',
  styleUrls: ['./currency-list.component.scss']
})
export class CurrencyListComponent {
  public moreExpanded = false;

  constructor(public dataService: DataService) { }

  byCurrency(_index: number, rate: IRate) {
    return rate.currency;
  }

  print() {
    window.print();
  }

  calculator() {
    document.getElementById('myModal').classList.add('showB', 'calculator');
    document.getElementById('amount').focus();
  }

  seeMore() {
    this.moreExpanded = true;
  }
}
