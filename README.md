# Playwright E2E Framework

[![tests](https://github.com/ayaelbetar/playwright-e2e-framework/actions/workflows/tests.yml/badge.svg)](https://github.com/ayaelbetar/playwright-e2e-framework/actions/workflows/tests.yml)

**Latest test report:** [ayaelbetar.github.io/playwright-e2e-framework](https://ayaelbetar.github.io/playwright-e2e-framework/) (updated on every run of `main`)

A Playwright + TypeScript test framework for UI and API testing, built the way I set up test automation for product teams: page objects, fixtures, test-data factories, contract checks, CI with sharding, and a flaky-test report on every run.

It runs against two public practice apps, so anyone can clone it and run it:

- **UI:** [SauceDemo](https://www.saucedemo.com), a demo web store (desktop Chrome and a mobile viewport)
- **API:** [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html), a demo hotel-booking API

## Run it

```bash
npm ci
npx playwright install chromium
npm test            # everything
npm run test:ui     # UI only
npm run test:api    # API only
npm run report      # open the HTML report
```

## What is covered

| Area | Tests |
|---|---|
| Login | valid user, locked-out user, wrong password, empty fields, protected page without a session |
| Cart | badge count on add and remove, cart keeps items, sorting by price both ways |
| Checkout | total = subtotal + tax, order completes and empties the cart, each required field |
| Booking API | create and read back, search by guest name, update with auth, partial update leaves other fields unchanged, delete refused without a token, delete removes the booking |

## Structure

```
src/
  pages/      Page objects: one class per screen, locators in one place
  api/        BookingClient + zod schemas (the API contract)
  data/       Demo users and test-data factories
  fixtures/   Custom Playwright fixtures that inject pages and clients into tests
tests/
  auth.setup.ts   Logs in once and saves the session
  ui/             UI specs
  api/            API specs
scripts/
  flaky-report.mjs   Turns the JSON report into a test-health summary
.github/workflows/tests.yml
```

## CI pipeline

Every push, pull request and a nightly run:

1. **Typecheck** the whole project first, so broken code never reaches the test run.
2. **Run tests in 2 parallel shards** with 2 retries on CI.
3. **Merge the shard reports** into one HTML report, uploaded as an artifact and published to [GitHub Pages](https://ayaelbetar.github.io/playwright-e2e-framework/) from `main`.
4. **Write a test-health summary** to the job page: total, passed, flaky, failed and flaky rate, plus the list of flaky tests.

## Design decisions

- **`data-test` attributes over CSS classes.** `testIdAttribute` is set to `data-test`, so tests use the hooks the app exposes for testing and do not break when styling changes.
- **Page objects hold locators and actions, tests hold assertions.** A test reads like the user journey; a selector change is fixed in one file.
- **Fixtures instead of `new Page()` in every test.** Tests ask for `inventory`, `checkout` or `bookings` and get a ready object.
- **Log in once.** `auth.setup.ts` saves the session and UI tests reuse it, which keeps the suite fast and keeps login checks in their own spec.
- **Fresh data per test.** Factories create unique names and future dates, so tests can run in parallel and in any order.
- **Contract checks on every API response.** The client validates each body with zod. If a field disappears or changes type, the test fails with a clear message instead of a vague `undefined` later.
- **Retries are a signal, not a fix.** Retries run only on CI, and any test that needed one is listed as flaky in the summary so it gets fixed rather than hidden.
- **Totals are checked with arithmetic,** not by copying the number from the screen, so a wrong tax or subtotal is caught.

## Next steps

- Visual checks for the product grid
- Accessibility scan with axe on each page
- Performance budget for the login and checkout flows
