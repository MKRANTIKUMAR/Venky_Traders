import { expect, test } from "@playwright/test";

const mapsUrl = "https://maps.app.goo.gl/ysGvsWUcWNadAKty8";

test("layouts fit every requested viewport", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "VENKY TRADERS", exact: true })).toBeVisible();
  for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      overflow: Array.from(document.querySelectorAll("*"))
        .map((element) => ({
          tag: element.tagName,
          className: element.getAttribute("class"),
          right: Math.round(element.getBoundingClientRect().right),
        }))
        .filter((element) => element.right > window.innerWidth + 1)
        .slice(0, 15),
      clipped: Array.from(document.querySelectorAll("h1, h2, h3, .hero-actions a, .study-frame"))
        .filter((element) => {
          const rect = element.getBoundingClientRect();
          return rect.left < -1 || rect.right > window.innerWidth + 1;
        })
        .map((element) => element.textContent),
      heading: (() => {
        const rect = document.querySelector("h1")!.getBoundingClientRect();
        return { left: rect.left, right: rect.right };
      })(),
    }));
    expect(
      dimensions.document,
      `horizontal overflow at ${width}px: ${JSON.stringify(dimensions.overflow)}`,
    ).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.clipped, `clipped content at ${width}px`).toEqual([]);
    expect(dimensions.heading.left).toBeGreaterThanOrEqual(0);
    expect(dimensions.heading.right).toBeLessThanOrEqual(dimensions.viewport);
  }
});

test("navigation works on desktop and mobile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const sections = [
    ["Home", "#home"],
    ["About", "#about"],
    ["Explore", "#collection"],
    ["Our Story", "#story"],
    ["Crop Finder", "#crop-finder"],
    ["Contact", "#contact"],
  ];
  const anchors = sections.map(([, hash]) => hash);
  const order = await page.locator("main > section").evaluateAll((nodes) => nodes.map((node) => "#" + node.id));
  expect(order).toEqual(anchors);
  const links = (selector: string) =>
    page.locator(selector).evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
  expect(await links(".desktop-nav a")).toEqual(anchors);
  expect(await links(".footer-nav a")).toEqual(anchors);
  for (const [label, hash] of [...sections.slice(1), sections[0]]) {
    await nav.getByRole("link", { name: label }).click();
    await expect(page).toHaveURL(new RegExp(`${hash}$`));
    await expect(page.locator(hash)).toBeInViewport();
    await expect(nav.getByRole("link", { name: label })).toHaveAttribute("aria-current", "location");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole("button", { name: "Open navigation" });
  await toggle.click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  expect(await links(".mobile-nav a")).toEqual(anchors);
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Contact" })
    .click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toHaveCount(0);
});

test("content and pending details are present", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Venky Traders/);
  const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(schema["@type"]).toBe("Store");
  expect(schema.address.addressLocality).toBe("Kumelsingha, Bargarh");
  expect(schema.hasMap).toBe(mapsUrl);
  expect(schema.geo).toEqual({ "@type": "GeoCoordinates", latitude: 21.3877597, longitude: 83.8531212 });
  expect(schema.telephone).toBeUndefined();
  await expect(page.locator("#story")).toContainText("agricultural supplies to everyone, wherever you’re from");
  await expect(page.locator("#story")).not.toContainText("farmers in Kumelsingha");
  for (const title of [
    "Rooted in Trust. Growing with Nature.",
    "Our Product Collection",
    "Every Crop Has Its Own Journey.",
    "About Venky Traders",
    "Find Us",
  ]) {
    await expect(page.getByRole("heading", { name: title })).toBeAttached();
  }
  await expect(page.locator("#contact")).toContainText("Kumelsingha, Bargarh, Odisha, India.");
  for (const label of ["Phone", "WhatsApp", "Business hours"]) {
    await expect(page.locator(".contact-detail").filter({ hasText: label })).toContainText("Coming soon");
  }
});

test("uses a fallback when WebGL is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto("/");
  await expect(page.getByText("Botanical study · 3D view unavailable")).toBeVisible();
  await expect(page.locator(".study-fallback")).toHaveCSS("background-image", /seedling-poster.webp/);
  await expect(page.getByRole("button", { name: "Replay plant growth animation" })).toHaveCount(0);
});

test("renders the 3D study and respects reduced motion", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".plant-study canvas")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: "Replay plant growth animation" })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("keeps the botanical backdrop visible through the mobile footer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#collection").scrollIntoViewIfNeeded();
  const backdrop = page.locator(".botanical-backdrop canvas");
  await expect(backdrop).toBeVisible({ timeout: 30_000 });
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(backdrop).toBeInViewport();
});

test("growth can be replayed", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await expect(page.locator(".plant-study canvas")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: "Pause plant animation" })).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(4800);
  await page.getByRole("button", { name: "Pause plant animation" }).click();
  await expect(page.getByRole("button", { name: "Resume plant animation" })).toBeVisible();
  await expect(page.locator(".scene-controls")).toBeInViewport({ ratio: 1 });
  await page.waitForTimeout(250);
  const grown = await page.locator(".plant-study canvas").screenshot();
  await page.waitForTimeout(400);
  expect((await page.locator(".plant-study canvas").screenshot()).equals(grown)).toBe(true);
  await page.getByRole("button", { name: "Replay plant growth animation" }).click();
  await page.waitForTimeout(400);
  const replay = await page.locator(".plant-study canvas").screenshot();
  expect(replay.equals(grown)).toBe(false);
});

test("stage browser, store links and footer navigate on a phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await page.getByRole("link", { name: "Scroll to explore" }).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(page.locator("#about")).toBeInViewport();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.locator(".mobile-nav").getByRole("link", { name: "Our Story" }).click();
  await expect(page).toHaveURL(/#story$/);
  for (const title of ["The seedling", "The harvest", "The soil"]) {
    await page.getByRole("button", { name: "Next stage" }).click();
    await expect(page.locator(".story-nav strong")).toHaveText(title);
  }
  await page.getByRole("button", { name: "Previous stage" }).click();
  await expect(page.locator(".story-nav strong")).toHaveText("The harvest");
  await expect(page.locator(".product, .filters, #crop-finder select")).toHaveCount(0);
  for (const target of [
    ".hero-actions a",
    ".scroll-link",
    ".panorama a",
    ".collection-empty a",
    'footer a[href^="#"]',
    ".site-header .wordmark",
  ]) {
    for (const link of await page.locator(target).all()) {
      const anchor = await link.getAttribute("href");
      await link.click();
      await expect(page.locator(anchor!)).toBeInViewport();
    }
  }
});

test("the contact button and footer open the shop pin on mobile and desktop", async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Exercise the new tabs without relying on Google during the test run.
  await context.route(mapsUrl, (route) => route.fulfill({ contentType: "text/plain", body: "Map" }));
  await page.goto("/#contact");
  await expect(page.locator("#contact")).toContainText("Kumelsingha, Bargarh, Odisha, India.");
  await expect(page.locator("#contact")).not.toContainText("Prepare an enquiry");
  await expect(page.locator("#contact")).not.toContainText("Copy enquiry");
  await expect(page.locator("#contact .contact-detail")).toHaveCount(3);
  await expect(page.locator("#contact")).not.toContainText("Exact map location");
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const section of ["#contact", "footer"]) {
      const link = page.locator(section).getByRole("link", { name: /Open in Google Maps/ });
      await expect(link).toHaveAttribute("href", mapsUrl);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      const opened = context.waitForEvent("page");
      await link.click();
      const map = await opened;
      await expect(map).toHaveURL(mapsUrl);
      await map.close();
    }
  }
});
