import { Component } from '@angular/core';
import { take } from 'rxjs/operators';

import { AppService } from '../content/app.service';
import { DataService } from '../services/data.service';

interface IRow {
  currency: string;
  buy: string;
  sell: string;
  checked: boolean;
}

@Component({
  selector: 'app-update',
  templateUrl: './update.component.html',
  styleUrls: ['./update.component.scss', '../currency-list/currency-list.component.scss']
})
export class UpdateComponent {
  public rows: IRow[] = [];
  public password = '';
  public status: 'saving' | 'saved' | 'wrong_password' | 'not_saved';
  // One or two digits before the decimal mark: catches 613 typed for 61.3. A comma works too.
  public readonly ratePattern = '\\d{1,2}([.,]\\d{1,4})?';

  constructor(private appService: AppService, public dataService: DataService) {
    // Only the first list: later polls must not overwrite what is being typed.
    dataService.list$.pipe(take(1)).subscribe(list => {
      this.rows = list.values.map(rate => ({
        currency: rate.currency,
        buy: rate.buy.toFixed(4),
        sell: rate.sell.toFixed(4),
        checked: !!rate.checked
      }));
    });
  }

  get allChecked(): boolean {
    return this.rows.every(row => row.checked);
  }

  get anySellBelowBuy(): boolean {
    return this.rows.some(row => this.sellBelowBuy(row));
  }

  sellBelowBuy(row: IRow): boolean {
    return row.checked && this.toNumber(row.sell) < this.toNumber(row.buy);
  }

  checkAll() {
    const checked = !this.allChecked;
    this.rows.forEach(row => row.checked = checked);
  }

  clearFields() {
    this.rows.forEach(row => row.buy = row.sell = '');
  }

  format(row: IRow, side: 'buy' | 'sell') {
    if (new RegExp(`^${this.ratePattern}$`).test(row[side])) {
      row[side] = this.toNumber(row[side]).toFixed(4);
    }
  }

  nextField(event: Event) {
    event.preventDefault();
    const field = event.target as HTMLInputElement;
    const fields = Array.from(field.form.querySelectorAll<HTMLInputElement>('input:enabled:not([type=checkbox])'));
    fields[fields.indexOf(field) + 1].select();
  }

  save() {
    this.status = 'saving';
    this.appService.saveRates(this.password, this.rows.map(row => ({
      currency: row.currency,
      buy: this.toNumber(row.buy),
      sell: this.toNumber(row.sell),
      checked: row.checked
    }))).subscribe(() => {
      this.status = 'saved';
      this.password = '';
    }, error => {
      this.status = error.status === 403 ? 'wrong_password' : 'not_saved';
    });
  }

  openUrl(value: 'nbrm' | 'xe') {
    window.open(value === 'nbrm' ? 'https://www.nbrm.mk/kursna_lista.nspx' : 'https://www.xe.com/currency/eur-euro', '_blank', 'noopener');
  }

  print() {
    window.print();
  }

  private toNumber(value: string): number {
    return Number((value || '0').replace(',', '.'));
  }
}
