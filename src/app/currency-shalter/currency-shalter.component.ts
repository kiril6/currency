import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { RateStatusComponent } from '../rate-status/rate-status.component';
import { DataService } from '../services/data.service';

@Component({
  selector: 'app-currency-shalter',
  imports: [TranslatePipe, RateStatusComponent],
  templateUrl: './currency-shalter.component.html',
  styleUrls: ['../rates.scss', './currency-shalter.component.scss']
})
export class CurrencyShalterComponent {
  protected readonly dataService = inject(DataService);
  protected readonly days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
}
