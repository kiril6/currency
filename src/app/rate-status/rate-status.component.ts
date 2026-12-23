import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { DataService } from '../services/data.service';

// What the rate views show when there is no list for today.
@Component({
  selector: 'app-rate-status',
  imports: [TranslatePipe],
  template: `
    <div class="no-currency" role="status">
      @switch (dataService.state()) {
        @case ('loading') {
          <span class="fa fa-refresh fa-spin fa-2x" aria-hidden="true"></span>
          <h4 class="title">{{ 'loading' | translate }}</h4>
        }
        @case ('sunday') {
          <span class="fa fa-sun-o fa-3x" aria-hidden="true"></span>
          <h4 class="title">{{ 'no_currencySunday1' | translate }}</h4>
          <br>
          <h4 class="title">{{ 'no_currencySunday2' | translate }}</h4>
        }
        @default {
          <span class="fa fa-clock-o fa-3x" aria-hidden="true"></span>
          @if (dataService.state() === 'failed') {
            <h4 class="title">{{ 'load_failed' | translate }}</h4>
          } @else {
            <h4 class="title">{{ 'no_currency1' | translate }}</h4>
            <br>
            <h4 class="title">{{ 'no_currency2' | translate }}</h4>
          }
          <br>
          <button (click)="dataService.reload()" type="button" class="btn btn-default btn-sm hvr-icon-grow" [attr.aria-label]="'refresh' | translate">
            <span class="fa fa-refresh hvr-icon" aria-hidden="true"></span>
          </button>
        }
      }
    </div>
  `,
  styles: `
    .no-currency { min-height: 400px; padding: 110px 10px 20px; }
    h4 { color: white; }
  `
})
export class RateStatusComponent {
  protected readonly dataService = inject(DataService);
}
