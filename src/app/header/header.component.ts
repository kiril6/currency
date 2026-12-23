import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  // true while the site is in English, so the flag offers Macedonian
  public lngBool: boolean;

  constructor(private translate: TranslateService) {
    translate.setDefaultLang('en');
    const saved = /(?:^|; )language=(en|mk)/.exec(document.cookie);
    this.useLanguage(saved ? saved[1] : /^mk\b/i.test(navigator.language) ? 'mk' : 'en');
  }

  switchLanguage(language: string) {
    this.useLanguage(language);
    document.cookie = `language=${language};max-age=${365 * 24 * 60 * 60};path=/;SameSite=Lax`;
    this.closeToggle();
  }

  closeToggle() {
    if (screen.width < 1200) {
      document.getElementById('toggleNav').click();
    }
  }

  private useLanguage(language: string) {
    this.translate.use(language);
    this.lngBool = language === 'en';
    document.documentElement.lang = language;
  }
}
