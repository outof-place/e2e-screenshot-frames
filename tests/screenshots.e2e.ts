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
});
