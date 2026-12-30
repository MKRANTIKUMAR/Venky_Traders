import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-webgl", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 970 } });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await mkdir("preview", { recursive: true });
  await page.goto("http://localhost:3000/mobile-preview");
  const frame = page.frameLocator("iframe");
  await frame.locator(".scene-controls").waitFor({ timeout: 40000 });
  await page.waitForTimeout(4900);
  await page.screenshot({ path: "preview/mobile-preview.png" });
  for (const width of [320, 360, 390, 430]) {
    await page.locator("select").selectOption(String(width));
    await page.waitForTimeout(400);
    const size = await frame.locator("html").evaluate((root) => [root.clientWidth, root.scrollWidth]);
    console.log("Selected width", width, "viewport/content", size);
    if (size.some((value) => value !== width)) errors.push("Width mismatch at " + width);
  }
  await frame.getByRole("button", { name: "Open navigation" }).click();
  await page.waitForTimeout(480);
  await page.locator("iframe").screenshot({ path: "preview/mobile-menu.png" });
  await frame.getByRole("navigation", { name: "Mobile navigation" }).getByText("Explore").click();
  await frame.locator(".botanical-backdrop canvas").waitFor();
  await page.waitForTimeout(1500);
  await page.locator("iframe").screenshot({ path: "preview/preview-collection.png" });
  await page.getByText("Open website").click();
  await page.waitForURL("http://localhost:3000/");
  await page.locator(".scene-controls").waitFor();
  console.log("Page errors", errors);
} finally {
  await browser.close();
}
if (errors.length) process.exitCode = 1;
