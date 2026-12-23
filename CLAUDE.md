# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Website for the Intercoop currency exchange office in Skopje: public rate list, a calculator, a rate editor and a contact form. Angular 7, Bootstrap 3, ngx-translate (`en` / `mk`), PHP scripts as the backend. Rates are quoted in MKD.

## Commands

```bash
yarn install
yarn start            # dev server on http://localhost:4600
yarn build            # output in dist/
yarn prod             # production build (AOT, no output hashing)
yarn lint             # tslint
```

- `yarn test` and `yarn e2e` do not work: Karma, Jasmine and a usable Protractor setup are missing. `services/convert.spec.ts` is written so that Vitest can run it after the upgrade.
- The toolchain is old (Angular 7, webpack 4). It builds on Node 14 (CI) and on Node 22 with `NODE_OPTIONS=--openssl-legacy-provider`. Node 24 fails with `No such module: http_parser`.
- The dev server does not execute PHP, so saving rates and sending the contact form do not work locally.

## Architecture

**Data flow.** `src/assets/currency.json` is the database: `{ datum: "dd.MM.yyyy", values: [{ currency, buy, sell, flag, checked }] }`. `services/data.service.ts` polls it (at once, then every 5 s) as `list$`, and keeps the last list in `data`. Views show a loading text until the first list arrives, so "no rates today" appears only when that is true.

- `DataService` is provided on `AppComponent`, so all components share one instance.
- `services/convert.ts` holds the calculator formula: buy rate of the source divided by sell rate of the target, MKD = 1.

**Saving rates.** `/update` posts `{ password, values }` to `src/assets/updateCurrency.php`. The script checks the password against a hash in `update-password.php` (host only, gitignored), validates every rate and stamps `datum`. There is no login page: the password field in the form is the only check. See `.github/DEPLOY.md` before deploying PHP changes.

**`currency.json` decides which currencies exist,** their order and their flags. To add or remove one, change that file on the host; the editor, the lists and the calculator follow it.

**Routing and layout.** Hash routing with `/update` (editor) and `/shalter` (counter display). A screen in the office window shows `/#/shalter` to customers, so that address must keep working. Views are not rendered by the router outlet: `ContentComponent` watches router URLs and toggles `<app-currency-list>`, `<app-update>` or `<app-currency-shalter>` with `*ngIf`, hiding the marketing sections on the two special routes.

**Modal.** The single modal `#myModal` lives in `app.component.html` (the calculator). Other components open it by adding CSS classes through `document.getElementById`.

**Language.** Strings are in `src/assets/i18n/{en,mk}.json`; add keys to both. `HeaderComponent` picks the language from the `language` cookie, otherwise from the browser language.

**Weather.** `src/assets/weather.php` reads the current weather in Skopje from MET Norway, caches it for 30 minutes in `assets/weather.json` (host only) and serves it to `<app-weather>` under the rate date. On any error the line stays hidden. The words "MET Norway" on that line are the credit their licence requires; the owner does not want a credit in the footer.

**Festive period.** From 15 December to 14 January `ContentComponent` shows the snow, and `/shalter` gets a festive background: `img/festive-morning.jpg` until 13:00, `img/festive-afternoon.jpg` after it (Unsplash photos `7VOyZ0-iO0o` and `3UQybRpwpso`, free licence without credit). The page switches by itself, by the clock of the computer that shows it.

**Unused code.** `src/app/backend/` (a reservation-system `DataService` and PHP login scripts) is not imported by the app. Do not confuse it with `services/data.service.ts`.
