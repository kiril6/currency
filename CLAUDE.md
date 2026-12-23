# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Website for the Intercoop currency exchange office in Skopje: public rate list, a calculator, a rate editor and a contact form. Angular 22 (standalone, signals, zoneless), Bootstrap 3 CSS without its JavaScript, ngx-translate (`en` / `mk`), PHP scripts as the backend. Rates are quoted in MKD.

## Commands

```bash
yarn install
yarn start            # dev server on http://localhost:4600
yarn build            # production build in dist/ (yarn prod is the same)
yarn test             # Vitest
```

- Node `^22.22.3 || ^24.15.0 || >=26`. CI uses 24.
- The dev server does not execute PHP. To try saving rates or the contact form, copy `dist/` into a `php:8-cli` container (`php -S`) and create a test `assets/update-password.php` there.

## Architecture

**Data flow.** `src/assets/currency.json` is the database: `{ datum: "dd.MM.yyyy", values: [{ currency, buy, sell, flag, checked }] }`. `services/data.service.ts` polls it (at once, then every 30 s, not while the tab is hidden) into the `data` signal. `state` says what to show: `loading`, `failed`, `today`, `sunday` or `not-published`; `app-rate-status` renders all but `today`.

- The app is zoneless: anything a template shows that changes on its own must be a signal. `DataService.now` is the clock.
- `services/convert.ts` holds the calculator formula: buy rate of the source divided by sell rate of the target, MKD = 1.

**Saving rates.** `/update` posts `{ password, values }` to `src/assets/updateCurrency.php`. The script checks the password against a hash in `update-password.php` (host only, gitignored), validates every rate and stamps `datum`. `limit.php` locks an address after ten wrong passwords and limits the contact form to five messages an hour. There is no login page: the password field in the form is the only check. See `.github/DEPLOY.md` before deploying PHP changes.

**`currency.json` decides which currencies exist,** their order and their flags. To add or remove one, change that file on the host; the editor, the lists and the calculator follow it.

**Routing and layout.** Hash routing with `/update` (editor) and `/shalter` (counter display). A screen in the office window shows `/#/shalter` to customers, so that address must keep working. The routes have no components: `ContentComponent` reads the URL and picks the list, the editor (loaded only when opened) or the counter display, and hides the other sections on the two special addresses. Header links scroll to sections and leave the address alone.

**Modal.** The single modal `#myModal` lives in `app.component.html` (the calculator, draggable by its title bar). `currency-list` opens it by adding CSS classes through `document.getElementById`.

**Language.** Strings are in `src/assets/i18n/{en,mk}.json`; add keys to both. The two files are built into the bundle. `HeaderComponent` picks the language from the `language` cookie, otherwise from the browser language.

**Weather.** `src/assets/weather.php` reads the current weather in Skopje from MET Norway, caches it for 30 minutes in `assets/weather.json` (host only) and serves it to `<app-weather>` under the rate date. On any error the line stays hidden. The MET Norway credit their licence asks for is only the tooltip (`title`) of that line: the owner wants no credit text on the line or in the footer.

**Festive period.** From 15 December to 14 January `ContentComponent` shows the snow, and `/shalter` gets a festive background: `img/festive-morning.jpg` until 13:00, `img/festive-afternoon.jpg` after it (Unsplash photos `7VOyZ0-iO0o` and `3UQybRpwpso`, free licence without credit). The page switches by itself, by the clock of the computer that shows it.

**Styles.** Shared by the three rate views: `app/rates.scss`; flags: `app/flags.scss` (global). Bootstrap and Font Awesome 4.7 come from packages (`angular.json`). Photos in `assets/img/photos/` are free Unsplash photos (`kkACMU0GYko`, `384BuwS9kBg`, `mVffdVpQSCQ`).
