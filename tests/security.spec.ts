import { expect, test } from "@playwright/test";

test("production sends a fresh script policy and browser protections", async ({ request }) => {
  const first = await request.get("/");
  expect(first.status()).toBe(200);
  const headers = first.headers();
  expect(headers["x-powered-by"]).toBeUndefined();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("no-referrer");
  expect(headers["strict-transport-security"]).toContain("max-age=31536000");
  expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
  expect(headers["cross-origin-resource-policy"]).toBe("same-origin");
  expect(headers["cross-origin-embedder-policy"]).toBe("require-corp");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["cache-control"]).toContain("no-store");

  const policy = headers["content-security-policy"];
  const scriptPolicy = policy.split("; ").find((rule) => rule.startsWith("script-src "));
  expect(scriptPolicy).toMatch(/^script-src 'nonce-[\w-]+' 'strict-dynamic'$/);
  for (const target of ["default-src", "base-uri", "object-src", "form-action", "frame-ancestors"]) {
    expect(policy).toContain(`${target} 'none'`);
  }
  const nonce = scriptPolicy!.match(/'nonce-([\w-]+)'/)![1];
  const scripts = (await first.text()).match(/<script\b[^>]*>/g) ?? [];
  expect(scripts.length).toBeGreaterThan(0);
  for (const tag of scripts) expect(tag).toContain(`nonce="${nonce}"`);

  const second = await request.get("/");
  expect(second.headers()["content-security-policy"]).not.toContain(nonce);
});

test("production keeps the site read-only and the development preview private", async ({ request }) => {
  expect((await request.head("/")).status()).toBe(200);
  const response = await request.post("/");
  expect(response.status()).toBe(405);
  expect(response.headers().allow).toBe("GET, HEAD");
  expect((await request.get("/mobile-preview")).status()).toBe(404);
});

test("the image optimizer only processes approved local images", async ({ request }) => {
  const optimize = (url: string) => request.get("/_next/image", { params: { url, w: 640, q: 75 } });
  const photo = await optimize("/images/paddy.webp");
  expect(photo.status()).toBe(200);
  expect(photo.headers()["content-type"]).toMatch(/^image\//);
  for (const src of ["/icon.svg", "/images/paddy.webp?v=2", "https://example.invalid/photo.webp"]) {
    expect((await optimize(src)).status()).toBe(400);
  }
});

test("page, imagery, story controls and error pages work under the policy", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (/content security policy/i.test(message.text())) violations.push(message.text());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/mobile-preview", "/missing-page"]) {
    expect((await page.goto(route))?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  }
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page.locator(".plant-study canvas")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Next stage" }).click();
  const photo = page.getByRole("img", { name: "A seedling unfolding its first leaves in the sun" });
  await expect.poll(() => photo.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator(".botanical-backdrop canvas")).toBeVisible({ timeout: 30_000 });
  expect(violations).toEqual([]);
});
