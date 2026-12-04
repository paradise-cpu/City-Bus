# Browser testing and QA

## Setup

The project remains a static HTML/CSS/JavaScript app. Browser tests use Playwright Chromium and axe-core; no app framework or runtime dependency was introduced.

```sh
npm install
npx playwright install chromium
npm start
```

Open <http://127.0.0.1:4173> to use the app. In another terminal run:

```sh
npm test
```

Playwright starts the static server automatically for tests. The test report can be opened with `npm run test:report`.

## Automated coverage

`tests/city-bus.spec.js` exercises layout overflow at 390×844, 768×1024, and 1440×900; mobile navigation; search suggestions and keyboard selection; journey search and swapping; route search and selection; map zoom/filter/stop selection; favorite persistence and removal; stop search; Khmer/English and light/dark preferences across reload; initial keyboard focus; and axe-core WCAG 2.1 A/AA checks on the home and map pages.

## Execution status

**Not run in the repository editing environment.** The available environment provides GitHub file operations only, not a local shell, npm installation, browser process, or Playwright runner. No automated test is reported as passed or failed. Run `npm install`, `npx playwright install chromium`, and `npm test` locally or in CI to produce actual results.

## Manual verification still recommended

- Test the application on real iOS and Android devices, including screen readers and touch navigation.
- Confirm focus visibility and contrast in dark mode with actual assistive technology.
- Check font loading without network access and browser geolocation permission denial.
- Validate verified service data and language translations before connecting an operational feed.
