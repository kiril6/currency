import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, map } from 'rxjs/operators';

import { CurrencyListComponent } from '../currency-list/currency-list.component';
import { CurrencyShalterComponent } from '../currency-shalter/currency-shalter.component';
import { DataService } from '../services/data.service';
import { UpdateComponent } from '../update/update.component';
import { AppService, IMessage } from './app.service';

@Component({
  selector: 'app-content',
  imports: [FormsModule, TranslatePipe, CurrencyListComponent, CurrencyShalterComponent, UpdateComponent],
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent {
  private readonly appService = inject(AppService);
  private readonly now = inject(DataService).now;

  private readonly url = toSignal(
    inject(Router).events.pipe(filter(event => event instanceof NavigationEnd), map(event => event.urlAfterRedirects)),
    { initialValue: location.hash.slice(1) }
  );
  protected readonly view = computed(() => /^\/(update|shalter)\b/.exec(this.url())?.[1] ?? 'home');

  // 15 December to 14 January.
  protected readonly festive = computed(() => {
    const date = this.now();
    return (date.getMonth() === 11 && date.getDate() >= 15) || (date.getMonth() === 0 && date.getDate() <= 14);
  });
  protected readonly afternoon = computed(() => this.now().getHours() >= 13);

  protected readonly days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  // The office's weekday, Monday first, to mark today's hours.
  protected readonly weekday = computed(() => this.days.findIndex(day => day.startsWith(
    this.now().toLocaleDateString('en-GB', { timeZone: 'Europe/Skopje', weekday: 'short' }).toLowerCase())));

  protected readonly status = signal<'sending' | 'sent' | 'failed' | 'too-many' | null>(null);
  protected readonly slide = signal(0);
  protected readonly snowflakes = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  protected readonly message: IMessage = {};
  protected readonly photos = [
    { src: 'assets/img/photos/banknotes.webp', alt: 'Euro banknotes' },
    { src: 'assets/img/photos/skopje.webp', alt: 'Bridge over the Vardar in Skopje' },
    { src: 'assets/img/photos/dollars.webp', alt: 'US dollar banknotes' }
  ];
  protected readonly currencies = [
    ['EUR', 'europe'], ['AUD', 'australia'], ['CAD', 'canada'], ['JPY', 'japan'], ['CHF', 'switzerland'],
    ['GBP', 'uk'], ['USD', 'usa'], ['RSD', 'serbia'], ['ALL', 'albania'], ['TRY', 'turkey'], ['MKD', 'macedonia']
  ].map(([code, flag]) => ({ code, flag: `flag--${flag}` }));

  sendEmail(form: NgForm) {
    this.status.set('sending');
    this.appService.sendEmail(this.message).subscribe({
      next: () => {
        form.resetForm();
        this.status.set('sent');
      },
      error: error => this.status.set(error.status === 429 ? 'too-many' : 'failed')
    });
  }
}
