# Angular 22 Upgrade and Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the Intercoop site from Angular 7 to Angular 22 with current packages, in the redesign the owner chooses, with separate Macedonian and English pages that search engines can read.

**Architecture:** Build a fresh Angular 22 workspace in place of the old one instead of stepping through fifteen major versions. The app is about 1,000 lines of TypeScript and templates that matter. The rest is Bootstrap 3 styling that the redesign replaces. The public page is prerendered as `/mk/` and `/en/`. `/update` and `/shalter` run only in the browser. PHP on the current host stays the backend and `assets/currency.json` stays the database.

**Tech Stack:** Angular 22.3 (standalone components, signals, zoneless), TypeScript 6.0, ngx-translate 18, Vitest 5, Playwright 1.66, plain SCSS, PHP 8, GitHub Actions.

**Spec:** Part 1 of this document, and the mock the owner picks (private pages, the owner can open them):

- [All three side by side, desktop and phone](https://claude.ai/artifact/QnyUioHrCn9TGS5xE7NTnm)
- [A: street front](https://claude.ai/artifact/ERS7nYbDjCi63Tgfyo3nvZ)
- [B: from the square to the door](https://claude.ai/artifact/RakT8ddX9WoCdKZzMznw87)
- [C: at the counter](https://claude.ai/artifact/TC4doSGwM4D7UEnAwA1g91)

---

## Part 1: What was checked and what was decided

### State of the site on 23 December 2026

"Fixed" means it is changed and tested on this branch in the Angular 7 code, and not yet deployed.

| Area | Found on the live site | State |
|---|---|---|
| Security | Rate editor and contact form reviewed | Done in code. The PHP files and a new password go to the host first (`.github/DEPLOY.md`) |
| Security | Further hardening of the new site | Tasks 5, 6, 9 |
| Calculator | `100 EUR = Infinity DKK`, negative amounts accepted | Fixed, one 20-line function with tests |
| Rates | "There is no currency list for today" flashes on every refresh | Fixed, a loading text shows until the file arrives |
| Print | `/update` printed the menu, the password field and every currency | Fixed, prints only the ticked currencies |
| Contact form | Accepted blank messages and `a@b`, no message when sending failed, broken on phones | Fixed |
| Editor | A missing decimal point (613 instead of 61.3) was saved | Fixed in the page and in PHP |
| Rates | HRK and BGN are still in the file. Croatia and Bulgaria use the euro | Owner's decision, step 2 of the release |
| SEO | No `robots.txt`, sitemap, canonical address, description or business data | Fixed |
| SEO | Both languages share one address, and the page is empty until JavaScript runs | Tasks 1, 3 |
| Speed | 28 MB of images in 41 files, half of them unused. jQuery 1.11, Bootstrap 3, two icon fonts | Tasks 1, 8 |
| Statistics | The Google Analytics code is of the type Google switched off in 2023. It collects nothing | Removed in task 1. A replacement is the owner's decision |

### What the current design is missing

| Missing | Why a visitor needs it | Task |
|---|---|---|
| Open or closed right now | The first question of anyone standing in the street | 4 |
| Rates and calculator side by side | The calculator hides behind an icon in a pop-up window | 4 |
| Directions and phone always in reach on a phone | Most visitors to an exchange office search from the street | 4 |
| Photos of the sign and the door | The office is inside a shopfront and easy to walk past | 4 |
| Clear facts: no separate fee, discount over 500 EUR, the ten currencies | They are in small moving text or missing from the page | 4 |
| Names beside currency codes | `RSD` means nothing to a tourist | 4 |
| Visible keyboard focus, labels, enough contrast | Accessibility, and Google measures it | 8 |

### Decisions

1. **Fresh workspace, not `ng update` fifteen times.** Every step in between needs its own Node, TypeScript and RxJS version, and the result would still carry Bootstrap 3 and jQuery.
2. **Angular 22 defaults stay on:** components update only through signals or events, and there is no `zone.js`. State that a template shows must be a signal.
3. **No Bootstrap, jQuery, Fancybox or icon font.** The chosen mock brings its own small CSS. Icons are inline SVG.
4. **Real addresses instead of `#`:** `/mk/`, `/en/`, `/update`, `/shalter`. Old addresses such as `/#/update` keep working. `https://intercoop.delovski.net/#/shalter` must never stop working: a screen in the office window has it open and shows it to customers.
5. **The translations are part of the build,** so prerendered pages contain the text. No request for them at run time.
6. **`currency.json`, its format and the PHP addresses do not change.** Old and new site can be exchanged at any moment.
7. **No login page.** The password field on `/update` stays the only check, as the owner asked.
8. **The Google Maps frame becomes a link and a photo.** The frame loads about as much as the rest of the page and sets Google cookies.

These were tried in a scratch project on Angular 22.3.4 and Node 24.19: prerendering of `/mk/` and `/en/` with ngx-translate, `index.csr.html` for browser-only pages, a component test with Vitest, and the `.htaccess` of task 9 on Apache with PHP 8.4. Nothing was tried on the real host, which runs LiteSpeed.

### Packages

| Package | Now | Target |
|---|---|---|
| `@angular/*` (common, compiler, core, forms, platform-browser, router) | 7.2 | 22.3.4 |
| `@angular/platform-server`, `@angular/ssr` | none | 22.3.4, 22.3.2, only used while building |
| `@angular/cli`, `@angular/build` | 7.3, build-angular 0.10 | 22.3.2 |
| `typescript` | 3.1 | **6.0.3**. npm's latest is 7.1.2, but Angular 22 accepts only `>=6.0 <6.1` |
| `rxjs`, `tslib` | 6.3, none | 7.8.2, 2.9.1 |
| `@ngx-translate/core` | 11 | 18.2.0 |
| `vitest`, `jsdom` | none | 5.1.2, 31.3.0 |
| `@playwright/test`, `@axe-core/playwright` | none | 1.66.1, 4.14.1 |
| `eslint`, `angular-eslint` | none | 10.17.0, 22.9.0 |
| `@ngx-translate/http-loader`, `zone.js`, `core-js`, `rxjs-compat`, `web-animations-js`, `@angular/http`, `@angular/animations` | in use | removed, no longer needed |
| `bootstrap`, `jquery`, `@fancyapps/fancybox`, `@types/jquery` | in use | removed with the old design |
| `mysql`, `npm`, `webpack` | listed, never used | removed |
| `protractor`, `karma*`, `jasmine*`, `tslint`, `codelyzer`, `ts-node` | broken or dead | removed |

---

## Global Constraints

- **The logo is used as it is.** Header and footer show the whole `src/assets/img/logo2.png` with its white ground, only scaled in proportion. Never crop, redraw, recolour or retype it. Beside it in the header stands the lettering of today's site (`.logo-text`), unchanged.
- **The base is `new-design` at commit `c8fe25b`.** The redesign changes how the site looks, not what it says. Everything that commit shows stays: today's rates with their date, the calculator, the print button, the note on amounts over 500 EUR, the services with the ten currencies, About us, the photos, the contact form, the address, the map as a link (decision 8), phone, email, Facebook, the opening hours, both languages and, in the footer, the image `src/assets/img/designedBy.png` with its link to delovski.net. What it does not show stays out: MoneyGram, DKK, NOK, SEK, HRK and BGN.
- **The footer stays quiet.** The address has the size of normal text, and there is no line with photo or weather credits. The weather line itself names MET Norway. If the Stone Bridge photo of mock B is used, its credit (aiva., CC BY 2.0) goes on a credits page that the weather line links to.
- **Today's rates are in the first screen,** beside or under the headline, with every currency visible without scrolling at 390, 768, 1024 and 1440 pixels. The owner chose this.
- **The running line stays under the rate list,** at every screen size, with the text of the key `above_500` (rates with calculated service, discounts above 500 EUR). It stops under the pointer and on focus, and stands still for visitors who ask for less motion.
- **The language switch is a flag,** as today: `mk.png` while the page is in English, `en.png` while it is in Macedonian, 44 by 44 pixels to tap, with a text label for screen readers.
- Node: `^22.22.3 || ^24.15.0 || >=26` (Angular CLI 22). CI uses Node 24.
- TypeScript stays at 6.0.x while the project is on Angular 22.
- Never change, upload or overwrite the live `assets/currency.json`. The host owns it.
- Never submit the form on the live `/update` as a test. It rewrites the live rates.
- PHP files are uploaded by hand, before the site build. `update-password.php` is never committed.
- Every text exists in both `mk.json` and `en.json`. Both files have the same keys.
- Rates are shown with the digits the office uses today: four decimals in the public list, in the editor and on `/shalter`, two in the calculator result. The order is that of `currency.json`.
- Office time is `Europe/Skopje`, whatever the visitor's clock says.
- Texts may be shortened, but add no claim that `c8fe25b` does not make.
- Budget: at most 110 kB of JavaScript over the network for the first page, and 300 kB for the page with its first photo.
- Every task ends with `yarn lint`, `yarn test --no-watch` and `yarn build` passing, and one commit. Nothing is pushed before the owner has chosen a design and the implementation is done. Then push to `new-design-2027` with the GitHub account `kiril6`.

## Review Focus

- The rates file is missing, half-written, or starts with a byte order mark: the page keeps the last good list, or says that the rates could not be loaded. It never says "no rates today". (Task 2)
- `/shalter` stays open for days: after midnight yesterday's list must not be shown as today's, and the festive photos change at 13:00 and on their dates without a reload. (Tasks 2, 7)
- A visitor types `1.000,50`, `1000,5` or `1000.5`: the calculator understands the amount or asks for it again. It never shows a wrong sum. (Task 4)
- A visitor arrives from an old bookmark `/#/update`, `/#/shalter` or an old Google result `/`. (Task 3)
- The connection drops while rates are being saved: typed rates stay in the fields and the page says that they are not saved. (Task 6)

---

## Release of the Angular 7 fixes, if the owner wants them live earlier

The owner decided on 23 December 2026 that nothing is pushed before the design is chosen and implemented. So this part waits, and Task 10 releases everything together. Use these steps only if the owner changes that. Follow `.github/DEPLOY.md`.

- [ ] **Step 1:** Owner reviews the Macedonian texts added on this branch in `src/assets/i18n/mk.json`.
- [ ] **Step 2:** Owner decides whether `HRK` and `BGN` leave `currency.json` on the host. The check in `deploy.yml` expects 34 currencies, so change that number with it.
- [ ] **Step 3:** Push this branch as `new-design-2027` and open the pull request into `new-design`.
- [ ] **Step 4:** Upload the three PHP files and create the new password, **before** the site build. The new editor with the old PHP would save zeros.
- [ ] **Step 5:** Run the workflow in `preview`, then in `deploy`, and do steps 7 to 9 of `DEPLOY.md`.

---

### Task 1: Angular 22 workspace

**Files:**
- Replace: `package.json`, `yarn.lock`, `angular.json`, `tsconfig.json`, `src/main.ts`, `src/index.html`, `src/styles.scss`
- Create: `tsconfig.app.json`, `tsconfig.spec.json`, `eslint.config.js`, `src/main.server.ts`, `src/app/app.ts`, `src/app/app.config.ts`, `src/app/app.config.server.ts`, `src/app/app.routes.ts`, `src/app/app.routes.server.ts`, `src/app/site/home.ts`
- Move: `src/assets/{currency.json,*.php}` to `public/assets/`, `src/favicon.ico`, `src/robots.txt`, `src/sitemap.xml` to `public/`, `src/assets/i18n/*.json` to `src/i18n/`
- Delete: `karma.conf.js`, `protractor.conf.js`, `tslint.json`, `e2e/`, `src/test.ts`, `src/polyfills.ts`, `src/typings.d.ts`, `src/tsconfig.*.json`, `src/environments/`, `bash.exe.stackdump`, `src/app/backend/`, `src/assets/js/`, `src/assets/css/`, `src/assets/fonts/`
- Modify: `.gitignore`, `.claude/settings.json` (paths of the PHP secrets, `weather.json` and the hook that protects `currency.json`)

**Interfaces:**
- Produces: routes `mk` and `en` (component `Home`, `data: { lang: 'mk' | 'en' }`), later joined by `update` and `shalter`. `Home` has `lang = input.required<Lang>()`, filled by `withComponentInputBinding()`.

The old components stay in git history. Read them there (`git show HEAD~1:src/app/...`) while porting in tasks 2 to 7.

- [ ] **Step 1:** Generate a reference project in a temporary folder and copy its configuration files over the old ones.

  ```bash
  npx @angular/cli@22.3.2 new currency --skip-git --skip-install --defaults --style=scss --ssr --package-manager=yarn --ai-config=none
  ```

- [ ] **Step 2:** In `angular.json` build options set `"outputMode": "static"`, delete `"ssr"`, keep `"server": "src/main.server.ts"`, and delete `src/server.ts` and the `express` packages. In the production configuration set `"optimization": { "scripts": true, "styles": { "minify": true, "inlineCritical": false }, "fonts": false }`. Inlined critical CSS adds an inline script, which the security header of task 9 blocks.
- [ ] **Step 3:** Set the package versions of the table above and run `yarn install`.
- [ ] **Step 4: Write the failing test** `src/app/site/home.spec.ts`

  ```ts
  it('speaks the language of its address', async () => {
    const fixture = TestBed.createComponent(Home);
    fixture.componentRef.setInput('lang', 'mk');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Менувачница');
  });
  ```

- [ ] **Step 5:** Run `yarn test --no-watch`. Expected: FAIL, `Home` does not exist.
- [ ] **Step 6:** Write `Home`. It registers both dictionaries with `TranslateService.setTranslation()` from imported JSON files, and an `effect` calls `use(this.lang())`. Server routes: `update` and `shalter` are `RenderMode.Client`, everything else `RenderMode.Prerender`. The empty path redirects to `mk`.
- [ ] **Step 7:** Run `yarn test --no-watch && yarn build`. Expected: tests pass, `Prerendered 3 static routes`, and the files `dist/currency/browser/mk/index.html`, `en/index.html` and `index.csr.html` exist. The `mk` file contains the word `Менувачница`.
- [ ] **Step 8:** Commit: `Replace the Angular 7 workspace with Angular 22`

### Task 2: Rates

**Files:**
- Create: `src/app/rates/convert.ts` and `convert.spec.ts` (moved unchanged from `src/app/services/`), `src/app/rates/rates.service.ts`, `src/app/rates/rates.service.spec.ts`

**Interfaces:**
- Consumes: `IRate`, `convert(rates, amount, from, to): number | null` from the existing file.
- Produces:

  ```ts
  export interface RateList { datum: string; values: IRate[]; }

  @Injectable({ providedIn: 'root' })
  export class RatesService {
    readonly list: Signal<RateList | undefined>;     // last good list
    readonly offered: Signal<IRate[]>;               // ticked rows, file order
    readonly state: Signal<'loading' | 'today' | 'sunday' | 'not-published' | 'failed'>;
    refresh(): Promise<void>;
  }
  ```

- [ ] **Step 1: Write the failing tests**, with `HttpTestingController` and `vi.setSystemTime`

  | Test | Expect |
  |---|---|
  | before the first answer | `state()` is `'loading'` |
  | list dated today in Skopje, browser clock in `America/New_York` | `'today'` |
  | list dated yesterday, on a Sunday, on another day | `'sunday'`, `'not-published'` |
  | first request fails | `'failed'`, never `'not-published'` |
  | second request fails after a good list | `'today'`, `list()` unchanged |
  | answer without `values`, or broken JSON | treated as a failed request |
  | clock passes midnight, next poll returns the same list | `'today'` becomes `'not-published'` |
  | rendered on the server | no request is made, `'loading'` |

- [ ] **Step 2:** Run `yarn test --no-watch`. Expected: FAIL, no `RatesService`.
- [ ] **Step 3:** Implement it. Start in `afterNextRender`, poll every 30 seconds, skip a poll while `document.hidden`, and refresh when the page becomes visible again. The old site polled every 5 seconds. Rates change about once a day.
- [ ] **Step 4:** Run the tests. Expected: PASS, including the five moved `convert` tests.
- [ ] **Step 5:** Commit: `Port the rate service to signals`

### Task 3: Languages and search engines

**Files:**
- Create: `src/app/site/head.service.ts`, `src/app/site/head.service.spec.ts`, `src/app/site/header.ts`, `src/app/site/old-links.ts`, `src/app/site/old-links.spec.ts`
- Modify: `src/main.ts`, `src/index.html`, `public/sitemap.xml`, `public/robots.txt`, `src/i18n/{mk,en}.json`

**Interfaces:**
- Produces: `HeadService.apply(page: 'home' | 'update' | 'shalter', lang: Lang): void`, `oldLinkTarget(hash: string): string | null`, `<app-header [lang]="lang()">`.

- [ ] **Step 1: Write the failing tests**
  - `apply('home', 'mk')` sets `<html lang="mk">`, the Macedonian title and description, `canonical` `https://intercoop.delovski.net/mk/`, and three `alternate` links: `mk`, `en`, and `x-default` pointing to `/`.
  - Called twice, it leaves one canonical and three alternates.
  - `apply('update', …)` and `apply('shalter', …)` set `robots` to `noindex` and no canonical.
  - `oldLinkTarget('#/update')` is `'/update'`, `'#/shalter'` gives `'/shalter'`, `'#rates'`, `''` and `'#//evil.example'` give `null`.
  - `mk.json` and `en.json` have the same keys.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement. `main.ts` checks `oldLinkTarget(location.hash)` before it starts Angular and calls `location.replace`. Browsers keep the `#` part when the server redirects `/` to `/mk/`, so this also catches old bookmarks. The language button is a real link to the other address and stores the choice in the existing `language` cookie.
- [ ] **Step 4:** Move the business data (JSON-LD, type `FinancialService`) from the current `src/index.html` into `HeadService`, with the page's language and `url`. The sitemap lists `/mk/` and `/en/` with their alternates.
- [ ] **Step 5:** Run `yarn test --no-watch && yarn build`, then check the built files. Expected: `1` for each command.

  ```bash
  grep -c 'rel="canonical" href="https://intercoop.delovski.net/mk/"' dist/currency/browser/mk/index.html
  grep -c '"FinancialService"' dist/currency/browser/en/index.html
  ```

- [ ] **Step 6:** Commit: `Give each language its own page`

### Task 4: Public page in the chosen design

**Needs the owner's choice between the three mocks.** The parts below are the same in all three.

**Files:**
- Create: `src/styles.scss` (tokens and base styles of the chosen mock), `public/fonts/` (its fonts as `woff2`, no request to Google), `src/app/rates/rate-table.ts`, `src/app/rates/calculator.ts`, `src/app/site/{open-now,weather,footer}.ts`, a spec file beside each, `public/img/`
- Modify: `src/app/site/home.ts`

**Interfaces:**
- Consumes: `RatesService`, `convert`, `HeadService`.
- Produces: `<app-rate-table [rates] [decimals]>`, `<app-calculator>`, `<app-open-now>`, `<app-weather>`, `openState(now: Date): { open: boolean; until?: string; next?: { day: number; at: string } }`, `parseAmount(text: string): number | null`.

- [ ] **Step 1: Write the failing tests**

  | Function | Input | Expect |
  |---|---|---|
  | `openState` | Wednesday 12:00 in Skopje | open, until `17:00` |
  | | Saturday 13:59, 14:00 | open until `14:00`, then closed, next Monday `10:00` |
  | | Sunday, and Wednesday 09:59 | closed, next Monday `10:00`; closed, next today `10:00` |
  | `parseAmount` | `100`, `1000.5`, `1000,5`, `1.000,50`, `1,000.50` | `100`, `1000.5`, `1000.5`, `1000.5`, `1000.5` |
  | | `1.000`, `1,000` | `1000` (three digits after one mark are thousands) |
  | | empty, `abc`, `-5`, `0`, `1.00.0` | `null` |
  | `Calculator` | 100 EUR to MKD at 61.3 | `6,130.00 MKD` in English, `6.130,00 MKD` in Macedonian |
  | | the chosen currency disappears from the list | the result is empty, no old sum stays |
  | `RateTable` | a row with `checked: false` | not shown |
  | `Weather` | request fails or answers 503 | nothing is rendered |

- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement the functions and components, then `Home` after the chosen mock. Check it against the content list in Global Constraints. The five states of `RatesService` each have their own text. Snow from 15 December to 14 January is ported as it is, and stays off under `prefers-reduced-motion`.
- [ ] **Step 4:** Create the photos from the originals in `src/assets/img/` as AVIF and WebP in 480, 800, 1400 and 2200 pixels, shown with `NgOptimizedImage`. The first photo has `priority`. Only photos the page shows go into `public/img/`. No photo credits in the footer (see Global Constraints).
- [ ] **Step 5:** Printing the public page shows the logo, the date, the rates, the address, the phone and the hours, as today.
- [ ] **Step 6:** Run `yarn test --no-watch && yarn build`, then compare with the mock at 390, 768, 1024 and 1440 pixels. Expected: no sideways scrolling at 320 pixels.
- [ ] **Step 7:** Commit: `Rebuild the public page in the new design`

### Task 5: Contact form

**Files:**
- Create: `src/app/site/contact-form.ts`, `contact-form.spec.ts`, `public/assets/limit.php`
- Modify: `public/assets/mailer.php`

**Interfaces:**
- Produces: `function limit_reached(string $what, int $max, int $seconds): bool` in `limit.php`. It counts calls per visitor address in a file under `sys_get_temp_dir()`, named with a SHA-1 of the address, and starts again after `$seconds`. A file that cannot be written counts as not reached.

- [ ] **Step 1: Write the failing component tests:** a blank name, a message of spaces only, and `a@b` each show their own error under the field and send nothing. A second click while sending sends once. An answer of 500 keeps the typed text and shows `modal_body`. An answer of 429 shows the new text `too_many_messages`. Success clears the form.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Port the form from `content.component.html` with the same rules, and add a hidden field `website` that people never see. Add one line under the button that says what happens to the data: it is sent to the office by email and not stored on the site.
- [ ] **Step 4:** In `mailer.php` answer `429` when `limit_reached('mail', 5, 3600)`, and answer `200` without sending when `website` is filled in.
- [ ] **Step 5:** Run the tests. Expected: PASS. The PHP part is tested in task 9.
- [ ] **Step 6:** Commit: `Port the contact form and limit messages per visitor`

### Task 6: Rate editor

**Files:**
- Create: `src/app/update/update.ts`, `update.html`, `update.scss`, `update.spec.ts`
- Modify: `src/app/app.routes.ts`, `public/assets/updateCurrency.php`

**Interfaces:**
- Consumes: `RatesService.list`, `limit_reached` from task 5. The request body stays `{ password, values: [{ currency, buy, sell, checked }] }`.

- [ ] **Step 1: Write the failing tests**
  - The rows are filled from the first list only. A later poll does not overwrite typed values.
  - `61,3` is sent as `61.3`. `613` is refused in the field.
  - A ticked row whose sell rate is below its buy rate is marked and saving is blocked. An unticked one is not.
  - 403 shows `wrong_password` and keeps the rates. 429 shows the new text `too_many_tries`. A network error shows `not_saved` and keeps the rates and the password.
  - Success shows `saved`, clears the password and stays on the page.
  - Leaving the page with unsaved rates asks first.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Port the component. All fields are signals or template forms bound to signals, because Angular 22 does not refresh a plain property. The route loads lazily, so visitors do not download the editor.
- [ ] **Step 4:** Port the print rules: only the title, the date and the ticked rows, black on white, on one page.
- [ ] **Step 5:** In `updateCurrency.php`, answer `429` before checking the password after 10 wrong passwords from one address in 15 minutes. Only wrong passwords count.
- [ ] **Step 6:** Run the tests. Expected: PASS.
- [ ] **Step 7:** Commit: `Port the rate editor and limit wrong passwords`

### Task 7: Counter display

**Files:**
- Create: `src/app/counter/counter.ts`, `counter.html`, `counter.scss`, `counter.spec.ts`
- Modify: `src/app/app.routes.ts`

- [ ] **Step 1: Write the failing tests:** the ticked rates are shown with four decimals. After midnight the yesterday list gives way to the "not published" text. A failed request leaves the rates on the screen. From 15 December to 14 January the morning photo is shown until 12:59 and the afternoon photo from 13:00: test 12:59 and 13:00, 14 and 15 December, 14 and 15 January, each while the page stays open.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Port the view from `currency-shalter.component.html`. It fills a 1920 by 1080 screen without scrolling at up to 20 currencies. The festive backgrounds are `src/assets/img/festive-morning.jpg` and `festive-afternoon.jpg`, chosen by the owner and shown as in `currency-shalter.component.scss`, both loaded from the start. Outside those dates the background is the usual one.
- [ ] **Step 4:** Ask for a photo of the real screen before changing its look. People read it from the street, so size and contrast come before style.
- [ ] **Step 5:** Run the tests. Expected: PASS. Commit: `Port the counter display`

### Task 8: Accessibility and speed

**Files:**
- Create: `playwright.config.ts`, `e2e/serve.sh`, `e2e/site.spec.ts`, `e2e/a11y.spec.ts`
- Modify: `angular.json` (budgets), `.github/workflows/deploy.yml` (run the tests)
- Delete: everything left in `src/assets/img/` that no page uses

**Interfaces:**
- Produces: `e2e/serve.sh`, which copies `dist/currency/browser` into a `php:8.4-apache` container on `127.0.0.1:4700` with `rewrite` and `headers` switched on. In the container it writes a `currency.json` dated today and an `update-password.php` with a throwaway password made at start. It never touches the files in the repository.

- [ ] **Step 1: Write the tests** in `e2e/`, at 390 and 1440 pixels:
  - `/mk/` and `/en/` show the first rate without the "no list" text appearing at any time.
  - The calculator gives the same sum as `convert`.
  - Saving on `/update` with the right password changes the table on `/en/`.
  - In print view, `/update` shows only the ticked rows.
  - No page scrolls sideways at 320 pixels.
  - `AxeBuilder` reports no `serious` or `critical` problem on the four pages.
- [ ] **Step 2:** Run `yarn build && npx playwright test`. Fix what fails.
- [ ] **Step 3:** Set the budgets: `initial` warning 380 kB and error 450 kB (uncompressed), `anyComponentStyle` warning 6 kB and error 10 kB.
- [ ] **Step 4:** Measure `/mk/` with Lighthouse on the phone profile. Expected: performance at least 90, accessibility, best practices and SEO at least 95, largest paint under 2.5 s, layout shift under 0.1.
- [ ] **Step 5:** Commit: `Add browser, accessibility and speed checks`

### Task 9: Server rules

**Files:**
- Create: `public/.htaccess`, `e2e/server.spec.ts`

- [ ] **Step 1: Write the failing tests**

  | Request | Expect |
  |---|---|
  | `/` without headers | 302 to `/mk/` |
  | `/` with `Accept-Language: de-DE` | 302 to `/en/` |
  | `/` with cookie `language=mk` and `Accept-Language: en` | 302 to `/mk/` |
  | `/update`, `/shalter/` | 200 |
  | `/nothing` | 404 |
  | any page | `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security` |
  | `main-*.js`, `currency.json` | cached for a year, `no-cache` |
  | GET, no password, wrong password, a rate of 613, a missing currency on `updateCurrency.php` | 405, 403, 403, 422, 422, and `currency.json` unchanged each time |
  | the 11th wrong password | 429 |
  | the 6th message | 429 |
  | a line break in the name or address on `mailer.php` | never a new mail header |

- [ ] **Step 2:** Run `npx playwright test e2e/server.spec.ts`. Expected: FAIL.
- [ ] **Step 3:** Create `public/.htaccess`:

  ```apache
  RewriteEngine On

  # The start page picks a language: the visitor's saved choice, then the browser's.
  # Search engines send neither and get Macedonian.
  RewriteCond %{HTTP_COOKIE} (^|;\s*)language=en(;|$)
  RewriteRule ^$ /en/ [R=302,L]
  RewriteCond %{HTTP_COOKIE} !(^|;\s*)language=
  RewriteCond %{HTTP:Accept-Language} ^(?!mk)[a-z] [NC]
  RewriteRule ^$ /en/ [R=302,L]
  RewriteRule ^$ /mk/ [R=302,L]

  # These two pages exist only in the app.
  RewriteRule ^(update|shalter)/?$ /index.csr.html [L]

  Header always set Content-Security-Policy "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  Header always set Strict-Transport-Security "max-age=31536000"

  <FilesMatch "-[A-Z0-9]{8}\.(js|css)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\.(html|json)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  ```

- [ ] **Step 4:** Run the tests. Expected: PASS, and no blocked file in the browser console on any page.
- [ ] **Step 5:** Commit: `Add server rules and test the PHP scripts`

### Task 10: Release

**Files:**
- Modify: `.github/workflows/deploy.yml`, `.github/DEPLOY.md`, `CLAUDE.md`, `README.md`, `.claude/skills/live-diff/live_diff.py`, `.claude/skills/deploy/SKILL.md`

- [ ] **Step 1:** In `deploy.yml`: Node 24, no `--ignore-engines`, `yarn lint`, `yarn test --no-watch`, `yarn build`, `npx playwright test`. The uploaded folder is `dist/currency/browser`. `currency.json` and `*.php` are still removed from it. Upload-artifact needs `include-hidden-files: true`, or `.htaccess` is left out.
- [ ] **Step 2:** Change the check after the upload. File names now change with every build, so compare `mk/index.html` instead of `main.js`, then load the script it names and expect 200.
- [ ] **Step 3:** Upload in two passes: everything except `*.html`, then the `*.html` files. Visitors never get a page whose scripts are not there yet.
- [ ] **Step 4:** Owner downloads the host's current `.htaccess`, if there is one. Its rules, for example the one that sends `http` to `https`, are copied into `public/.htaccess` first. The upload would replace it.
- [ ] **Step 5:** Copy the build into a test folder or subdomain on the host and run `e2e/server.spec.ts` against it, without the saving and mail tests. This is the first check on LiteSpeed.
- [ ] **Step 6:** Update the documents. `CLAUDE.md` describes the new structure and commands. `live_diff.py` reads Angular 7 output, so change it to read the prerendered pages.
- [ ] **Step 7:** Upload `limit.php`, `mailer.php` and `updateCurrency.php` by hand. Run the workflow in `preview`, read the list with the owner, then the owner runs `deploy`.
- [ ] **Step 8:** Owner saves the rates of the day once, prints them, opens `/#/shalter` again on the screen in the window, checks it and sends one message.
- [ ] **Step 9:** After a week without problems, delete the old `assets/js`, `assets/css`, `assets/fonts` and unused images on the host. The workflow never deletes anything.
- [ ] **Step 10:** Commit: `Deploy the Angular 22 build`

Going back: restore the backup that the workflow makes in `~/site-backups/`, and keep the current `currency.json`.

---

## After the release: being found

Code alone does not bring visitors. In order of effect, for the owner:

1. **Google Business Profile.** Claim or complete the entry for the office: category "Currency exchange service", hours, phone, photos from this site, link to `/en/`. Someone who searches "exchange office near me" sees the map before any website.
2. **Google Search Console and Bing Webmaster Tools.** Add the site and submit `sitemap.xml`.
3. **Reviews.** Ask customers for a Google review, for example with a QR code at the counter. Answer every review.
4. **The same name, address and phone everywhere:** Facebook, Google, Apple Maps, TripAdvisor.
5. **An own domain.** `intercoop.delovski.net` belongs to another name. If a domain is bought, every old address must redirect to it.
6. **One post a week on Facebook** with the euro and dollar rate and a link to the site. The share picture and text are ready.

## Open questions for the owner

1. Which mock: A, B or C? Parts can be combined.
2. Do `HRK` and `BGN` leave the list?
3. Are visitor statistics wanted? If yes, choose one without cookies, or a consent banner is needed.
4. Is there an own domain, or is one planned?
