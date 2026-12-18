import { describe, test } from "@e2e-dev/web";
import { expect } from "e2e";

describe("screenshots of pages with cross-site frames", () => {
  test("a page with a busy widget frame", async ({ screen }) => {
    await screen.navigate("/busy-widget", { waitUntil: "load" });
    await expect(screen.frameLocator("iframe").getByText("widget")).toBeVisible();
    // The widget's script starts its work 800 ms after its load.
    await new Promise((done) => setTimeout(done, 1500));
    await screen.screenshot("busy-widget");
  });

  test("the next page after one with a nested widget frame", async ({ screen }) => {
    await screen.navigate("/nested-widget", { waitUntil: "load" });
    await expect(screen.frameLocator("iframe").frameLocator("iframe").getByText("inner widget")).toBeVisible();
    await screen.screenshot("nested-widget");
    await screen.getByRole("link", "Next").tap();
    await expect(screen.getByRole("heading", "Next")).toBeVisible();
    await screen.screenshot("next");
  });

  // A long task on the page's own main thread right before the screenshot, as a busy app or a loaded CPU makes one.
  for (const busyMs of [1500, 2500]) {
    test(`a page whose main thread is busy for ${busyMs} ms`, async ({ screen }) => {
      await screen.navigate("/next", { waitUntil: "load" });
      await expect(screen.getByRole("heading", "Next")).toBeVisible();
      await screen.evaluate((ms) => {
        setTimeout(() => {
          const end = Date.now() + ms;
          while (Date.now() < end) {}
        }, 0);
        return true;
      }, busyMs);
      await screen.screenshot(`busy-page-${busyMs}`);
    });
  }
});
