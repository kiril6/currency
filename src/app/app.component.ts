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
  styleUrls: ['./app.component.scss'],
  host: { '(window:resize)': 'resetPosition()' }
})
export class AppComponent {
  private readonly dataService = inject(DataService);

  protected readonly amount = signal<number | null>(null);
  protected readonly currencyFrom = signal('');
  protected readonly currencyTo = signal('');
  protected readonly rates = computed(() => this.dataService.data()?.values.filter(rate => rate.checked) ?? []);
  protected readonly result = computed(() => {
    const value = convert(this.rates(), this.amount(), this.currencyFrom(), this.currencyTo());
    return value === null ? null : {
      given: `${this.amount()!.toLocaleString('en-US', { maximumFractionDigits: 8 })} ${this.currencyFrom()}`,
      received: `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${this.currencyTo()}`
    };
  });

  protected readonly offset = signal({ x: 0, y: 0 });
  private drag: { pointer: PointerEvent; from: { x: number; y: number }; header: DOMRect } | null = null;

  startDrag(event: PointerEvent) {
    if (event.button !== 0 || (event.target as Element).closest('button')) {
      return;
    }
    const header = event.currentTarget as HTMLElement;
    header.setPointerCapture(event.pointerId);
    this.drag = { pointer: event, from: this.offset(), header: header.getBoundingClientRect() };
  }

  moveDrag(event: PointerEvent) {
    if (!this.drag) {
      return;
    }
    const { pointer, from, header } = this.drag;
    // The title bar stays on screen and below the site header, so it can always be grabbed again.
    const top = document.getElementById('header')?.getBoundingClientRect().bottom ?? 0;
    const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
    this.offset.set({
      x: from.x + clamp(event.clientX - pointer.clientX, -header.left, document.documentElement.clientWidth - header.right),
      y: from.y + clamp(event.clientY - pointer.clientY, top - header.top, document.documentElement.clientHeight - header.bottom)
    });
  }

  endDrag() {
    this.drag = null;
  }

  resetPosition() {
    this.offset.set({ x: 0, y: 0 });
  }

  swapCurrencies() {
    const from = this.currencyFrom();
    this.currencyFrom.set(this.currencyTo());
    this.currencyTo.set(from);
  }

  refreshCalc() {
    this.amount.set(null);
    this.currencyFrom.set('');
    this.currencyTo.set('');
  }

  closeModal() {
    document.getElementById('myModal')!.classList.remove('showB', 'calculator');
    this.resetPosition();
  }
}
