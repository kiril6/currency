import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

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
  imports: [FormsModule, TranslatePipe],
  templateUrl: './update.component.html',
  styleUrls: ['../rates.scss', './update.component.scss']
})
export class UpdateComponent {
  private readonly appService = inject(AppService);
  protected readonly dataService = inject(DataService);

  protected readonly rows = signal<IRow[]>([]);
  protected readonly status = signal<'saving' | 'saved' | 'wrong_password' | 'locked' | 'not_saved' | null>(null);
  public password = '';
  // One or two digits before the decimal mark: catches 613 typed for 61.3. A comma works too.
  public readonly ratePattern = '\\d{1,2}([.,]\\d{1,4})?';

  constructor() {
    // Only the first list: later polls must not overwrite what is being typed.
    const fill = effect(() => {
      const list = this.dataService.data();
      if (list) {
        this.rows.set(list.values.map(rate => ({
          currency: rate.currency,
          buy: rate.buy.toFixed(4),
          sell: rate.sell.toFixed(4),
          checked: !!rate.checked
        })));
        fill.destroy();
      }
    });
  }

  protected readonly sides = ['buy', 'sell'] as const;

  get allChecked(): boolean {
    return this.rows().every(row => row.checked);
  }

  get anySellBelowBuy(): boolean {
    return this.rows().some(row => this.sellBelowBuy(row));
  }

  sellBelowBuy(row: IRow): boolean {
    return row.checked && this.toNumber(row.sell) < this.toNumber(row.buy);
  }

  checkAll() {
    const checked = !this.allChecked;
    this.rows().forEach(row => row.checked = checked);
  }

  clearFields() {
    this.rows().forEach(row => row.buy = row.sell = '');
  }

  format(row: IRow, side: 'buy' | 'sell') {
    if (new RegExp(`^${this.ratePattern}$`).test(row[side])) {
      row[side] = this.toNumber(row[side]).toFixed(4);
    }
  }

  nextField(event: Event) {
    event.preventDefault();
    const field = event.target as HTMLInputElement;
    const fields = Array.from(field.form!.querySelectorAll<HTMLInputElement>('input:enabled:not([type=checkbox])'));
    fields[fields.indexOf(field) + 1].select();
  }

  save() {
    this.status.set('saving');
    this.appService.saveRates(this.password, this.rows().map(row => ({
      currency: row.currency,
      buy: this.toNumber(row.buy),
      sell: this.toNumber(row.sell),
      checked: row.checked
    }))).subscribe({
      next: () => {
        this.password = '';
        this.status.set('saved');
      },
      error: error => this.status.set(error.status === 403 ? 'wrong_password' : error.status === 429 ? 'locked' : 'not_saved')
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
