import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { ContentComponent } from './content/content.component';
import { FooterComponent } from './footer/footer.component';
import { HeaderComponent } from './header/header.component';
import { convert } from './services/convert';
import { DataService } from './services/data.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule, TranslatePipe, HeaderComponent, ContentComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  private readonly dataService = inject(DataService);

  protected readonly amount = signal<number | null>(null);
  protected readonly currencyFrom = signal('');
  protected readonly currencyTo = signal('');
  protected readonly rates = computed(() => this.dataService.data()?.values.filter(rate => rate.checked) ?? []);
  protected readonly result = computed(() => {
    const value = convert(this.rates(), this.amount(), this.currencyFrom(), this.currencyTo());
    return value === null ? '' : `${this.amount()} ${this.currencyFrom()} = ${value.toFixed(2)} ${this.currencyTo()}`;
  });

  refreshCalc() {
    this.amount.set(null);
    this.currencyFrom.set('');
    this.currencyTo.set('');
  }

  closeModal() {
    document.getElementById('myModal')!.classList.remove('showB', 'calculator');
  }
}
