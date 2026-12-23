import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import en from '../../assets/i18n/en.json';
import mk from '../../assets/i18n/mk.json';

@Component({
  selector: 'app-header',
  imports: [TranslatePipe],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  host: { '(window:scroll)': 'onScroll()' }
})
export class HeaderComponent {
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);

  protected readonly language = signal('en');
  protected readonly menuOpen = signal(false);
  protected readonly section = signal('main-slider');
  protected readonly links = [
    { id: 'portfolio', label: 'nav1', icon: 'fa-exchange' },
    { id: 'about-us', label: 'nav2', icon: 'fa-users' },
    { id: 'contact', label: 'nav3', icon: 'fa-map-marker' }
  ];

  constructor() {
    this.translate.setTranslation('en', en);
    this.translate.setTranslation('mk', mk);
    const saved = /(?:^|; )language=(en|mk)/.exec(document.cookie);
    this.useLanguage(saved ? saved[1] : /^mk\b/i.test(navigator.language) ? 'mk' : 'en');
  }

  switchLanguage(language: string) {
    this.useLanguage(language);
    document.cookie = `language=${language};max-age=${365 * 24 * 60 * 60};path=/;SameSite=Lax`;
    this.menuOpen.set(false);
  }

  // Sections are not routes: the address keeps its meaning and the page only scrolls.
  async goTo(event: Event, id: string) {
    event.preventDefault();
    this.menuOpen.set(false);
    if (!document.getElementById(id)) {
      await this.router.navigateByUrl('/');
    }
    setTimeout(() => document.getElementById(id)?.scrollIntoView());
  }

  onScroll() {
    const passed = this.links.map(link => link.id).filter(id => {
      const element = document.getElementById(id);
      return element && element.getBoundingClientRect().top <= 140;
    });
    // On a tall screen the page ends before the last section gets to the top.
    const atEnd = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const last = this.links[this.links.length - 1].id;
    this.section.set(atEnd && document.getElementById(last) ? last : passed.pop() ?? 'main-slider');
  }

  private useLanguage(language: string) {
    this.translate.use(language);
    this.language.set(language);
    document.documentElement.lang = language;
  }
}
