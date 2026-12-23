import { Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { RateStatusComponent } from '../rate-status/rate-status.component';
import { DataService } from '../services/data.service';
import { WeatherComponent } from '../weather/weather.component';

@Component({
  selector: 'app-currency-list',
  imports: [TranslatePipe, RateStatusComponent, WeatherComponent],
  templateUrl: './currency-list.component.html',
  styleUrls: ['../rates.scss', './currency-list.component.scss']
})
export class CurrencyListComponent {
  protected readonly dataService = inject(DataService);
  protected readonly moreExpanded = signal(false);

  print() {
    window.print();
  }

  calculator() {
    document.getElementById('myModal')!.classList.add('showB', 'calculator');
    document.getElementById('amount')!.focus();
  }
}
