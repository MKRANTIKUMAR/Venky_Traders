import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import next from "next";
import sharp from "sharp";

const port = 3100;
const app = next({ dev: false, hostname: "127.0.0.1", port });
await app.prepare();
const server = createServer(app.getRequestHandler());
await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
const browser = await chromium.launch({
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
    : { channel: process.env.PLAYWRIGHT_CHANNEL || "chrome" }),
  args: ["--enable-webgl", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const out = "preview";
await mkdir(out, { recursive: true });
const results = [],
  errors = [];
const quick = process.argv.includes("--quick");
const poster = process.argv.includes("--poster");
const variants = process.argv.includes("--variants");
try {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
    [320, 640],
    [360, 780],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1920, 1080],
  ]) {
    const name = width === 390 ? "mobile" : width === 1440 ? "desktop" : String(width);
    const primary = width === 390 || width === 1440;
    if (poster && width !== 1440) continue;
    if ((quick || variants) && !primary) continue;
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 768,
      hasTouch: width < 768,
      reducedMotion: primary && !quick && !poster ? "no-preference" : "reduce",
    });
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    if (variants) {
      // Exercise both rendering branches on a software-only test host.
      await page.addInitScript((noWebGL) => {
        const context = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          if (type === "webgl2" && noWebGL) return null;
          return context.call(this, type, ...args);
        };
        Object.defineProperty(navigator, "hardwareConcurrency", { value: 8 });
        const extension = WebGL2RenderingContext.prototype.getExtension;
        WebGL2RenderingContext.prototype.getExtension = function (type) {
          return type === "WEBGL_debug_renderer_info" ? null : extension.call(this, type);
        };
      }, width === 390);
      await page.goto("http://127.0.0.1:3100/");
      await page.locator(width === 390 ? ".study-fallback" : ".scene-controls").waitFor();
      await page.waitForTimeout(width === 390 ? 1100 : 5100);
      await page.screenshot({ path: out + "/" + name + "-variant.png" });
      if (width === 1440) {
        await page.getByRole("button", { name: "Replay plant growth animation" }).click();
        for (const stage of ["seed", "sprout", "young"]) {
          await page.waitForTimeout(stage === "seed" ? 150 : 940);
          await page.locator(".study-frame").screenshot({ path: out + "/" + stage + ".png" });
        }
      }
      await page.close();
      continue;
    }
    await page.addInitScript(() => {
      window.metrics = { cls: 0, lcp: 0 };
      const original = WebGL2RenderingContext.prototype.clear;
      const bind = WebGL2RenderingContext.prototype.bindFramebuffer;
      const targets = new WeakMap();
      WebGL2RenderingContext.prototype.bindFramebuffer = function (target, buffer) {
        if (target !== this.READ_FRAMEBUFFER) targets.set(this, buffer);
        return bind.call(this, target, buffer);
      };
      const samples = [];
      WebGL2RenderingContext.prototype.clear = function (mask) {
        if (
          !matchMedia("(prefers-reduced-motion: reduce)").matches &&
          this.canvas.closest(".plant-study") &&
          !targets.get(this)
        ) {
          const t = performance.now();
          if (samples.length === 0 || t - samples[0] < 4200) samples.push(t);
          if (samples.length > 1)
            window.metrics.sceneFps = Math.round(
              ((samples.length - 1) * 1000) / (samples.at(-1) - samples[0]),
            );
        }
        return original.call(this, mask);
      };
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.metrics.cls += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.metrics.lcp = Math.round(entry.startTime);
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto("http://127.0.0.1:3100", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const canvas = page.locator(".plant-study canvas");
    await canvas.waitFor({ timeout: 20000 });
    if (poster) {
      await page.evaluate(() => {
        const style = document.createElement("style");
        style.nonce = document.querySelector("script[nonce]").nonce;
        style.textContent = `
          body,.hero {background:transparent!important}
          .site-header,.hero-landscape,.hero-layout,.hero:before,.hero:after,.hero-rail,.botanical-backdrop {visibility:hidden}
          .study-frame {inset:0 auto auto 0;width:705px;height:900px}
        `;
        document.head.append(style);
      });
      await page.waitForTimeout(2400);
      const frame = await page.screenshot({
        omitBackground: true,
        clip: { x: 0, y: 0, width: 705, height: 900 },
      });
      await sharp(frame).webp({ quality: 92 }).toFile("public/images/seedling-poster.webp");
      await sharp(frame)
        .resize(350)
        .png()
        .toFile(out + "/poster.png");
      await page.close();
      continue;
    }
    if (primary && !quick) {
      await page.locator(".scene-controls").waitFor();
      await page.evaluate(() => {
        window.metrics.frames = 0;
        window.metrics.worst = 0;
        const t0 = performance.now();
        let last = t0;
        function tick(t) {
          window.metrics.frames++;
          window.metrics.worst = Math.max(window.metrics.worst, Math.round(t - last));
          last = t;
          if (t - t0 < 4400) requestAnimationFrame(tick);
          else window.metrics.rafPerSecond = Math.round((window.metrics.frames * 1000) / (t - t0));
        }
        requestAnimationFrame(tick);
      });
      await page.waitForTimeout(5000);
    } else await page.waitForTimeout(1450);
    const metrics = await page.evaluate(() => ({
      ...window.metrics,
      viewport: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      fcp: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime),
      bytes: performance.getEntriesByType("resource").reduce((sum, e) => sum + e.transferSize, 0),
      height: document.querySelector("#home").offsetHeight,
    }));
    console.log(name, metrics);
    results.push(metrics);
    await page.screenshot({ path: out + "/" + name + "-hero.png" });
    if (primary) {
      for (const id of ["about", "collection", "story", "crop-finder", "contact", "footer"]) {
        await page.evaluate(
          (id) =>
            document.querySelector(id === "footer" ? id : "#" + id).scrollIntoView({ behavior: "instant" }),
          id,
        );
        await page.waitForTimeout(quick ? 420 : 1100);
        if (!quick) await page.screenshot({ path: out + "/" + name + "-" + id + ".png" });
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(600);
      const full = await page.screenshot({ path: out + "/" + name + ".png", fullPage: true });
      await sharp(full)
        .resize(width < 768 ? 240 : 650)
        .png()
        .toFile(out + "/" + name + "-small.png");
    }
    await page.close();
  }
  console.log("Page errors", errors);
  if (!quick && !poster && !variants)
    await writeFile(out + "/metrics.json", JSON.stringify({ results, errors }, null, 2));
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
  await app.close();
}
process.exit(errors.length ? 1 : 0);
