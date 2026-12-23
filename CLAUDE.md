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
yarn test             # Karma in Chrome, watch mode
yarn test --watch=false
yarn e2e              # Protractor
```

- There are no `*.spec.ts` unit tests yet; `src/test.ts` picks up any that are added. To run a single one, use `fit` / `fdescribe`.
- The toolchain is old (Angular 7, webpack 4). On Node 17+ the build may need Node 10/12 or `NODE_OPTIONS=--openssl-legacy-provider` (not verified here).
- The dev server does not execute PHP, so saving rates and sending the contact form do not work locally.

## Architecture

**Data flow.** `src/assets/currency.json` is the database: `{ datum: "dd.MM.yyyy", values: [...] }`. `services/data.service.ts` polls it (first after 2 s, then every 5 s) into `dataService.data`. `src/assets/updateCurrency.php` rewrites the whole file from the editor's POST and stamps `datum` with today's date.

- `DataService` is provided on `AppComponent`, so all components share one instance.
- `data` is undefined until the first poll. Components wait with fixed `setTimeout`s (3000 ms in the list views, 3300 ms in the editor) rather than subscribing.
- The calculator unsubscribes the poll when its inputs change.

**Currency order is a contract.** The 34 currencies are addressed by array index. Adding, removing or reordering one means changing all of: `currency.json`, `updateCurrency.php`, `ICurrencies` in `content/app.service.ts`, the three name arrays and the index assignments in `update.component.ts`, the update template, and the hard-coded `34` loop in `app.component.ts`.

**Routing and layout.** Hash routing with `/update` (editor) and `/shalter` (counter display). Views are not rendered by the router outlet: `ContentComponent` watches router URLs and toggles `<app-currency-list>`, `<app-update>` or `<app-currency-shalter>` with `*ngIf`, hiding the marketing sections on the two special routes.

**Modal.** The single modal `#myModal` lives in `app.component.html` (calculator and error popup). Other components open it by adding CSS classes through `document.getElementById`.

**Language.** Strings are in `src/assets/i18n/{en,mk}.json`; add keys to both. `HeaderComponent` picks the language from the `language` cookie, otherwise by IP geolocation.

**Unused code.** `src/app/backend/` (a reservation-system `DataService` and PHP login scripts) is not imported by the app. Do not confuse it with `services/data.service.ts`.
