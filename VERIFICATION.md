# Venky Traders redesign checks

## Production build

TypeScript, ESLint, the Next.js production build and all 13 Playwright tests passed. Coverage includes homepage and menu order, the welcome message, the shop address, story navigation, 3D rendering, browser security policies, image restrictions and the production 404 for the development preview. The npm audit reported no known vulnerabilities after the minimatch update. These checks ran locally and did not exercise a public hosting configuration.

## Visual checks

Chrome screenshots in `preview/` cover 320, 360, 390, 430, 768, 1024, 1440 and 1920 pixel layouts. Automated layout checks also covered 375 and 1280 pixels. The development preview matched the selected content width at 320, 360, 390 and 430 pixels. No page or console errors appeared in the final preview runs. The installed React Three Fiber dependency still uses THREE.Clock internally, which triggers a development deprecation warning.

## Local performance

The production preview used headless Chrome and SwiftShader software WebGL at device scale factor 1, without network throttling. The table describes one local run. The initial page was 390 pixels wide. The 1440 pixel page opened next in a new browser context. LCP measures the browser’s largest contentful paint, which excludes the animated canvas. CLS tracks layout shifts through the initial observation period. Scene FPS estimates the rate of WebGL clears to the main canvas during the first 4.2 seconds, including startup. It does not measure hardware presentation times.

| Viewport | First contentful paint | Largest contentful paint | CLS | Estimated scene FPS |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | 3.025 s | 3.025 s | 0 | 19 |
| 1440 × 900 | 0.731 s | 1.531 s | 0 | 12 |

The remaining six screenshot widths used reduced motion. All eight recorded zero horizontal overflow and zero initial layout shift. The separate shadow-enabled and no-WebGL simulations completed without page errors. These measurements do not establish 60 FPS on a physical phone or provide Lighthouse scores. See `preview/metrics.json` for raw data and the README for reproduction commands.
