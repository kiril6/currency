import { provideHttpClient } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Routes, withHashLocation } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { AppComponent } from './app/app.component';

// The routes only give the addresses; ContentComponent picks the view from the URL.
const routes: Routes = [
  { path: '', children: [] },
  { path: 'update', children: [] },
  { path: 'shalter', children: [] },
  { path: '**', redirectTo: '' }
];

bootstrapApplication(AppComponent, {
  providers: [provideHttpClient(), provideRouter(routes, withHashLocation()), provideTranslateService({ fallbackLang: 'en' })]
}).catch(error => console.error(error));
