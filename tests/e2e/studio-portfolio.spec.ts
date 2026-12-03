import { expect, test } from "@playwright/test";

const excludedTerms = [
  "fin" + "hawa",
  "uplb " + "dx",
  "ten" + "x",
  "ten " + "x",
  "ani" + "lan",
  "kur" + "oda",
  "tx" + "d",
  "tvo" + "dev",
  "duw" + "ende",
  "1." + "632",
  "1." + "53",
  "the orches" + "trator",
];
const forbiddenPattern = new RegExp(`(${excludedTerms.join("|")}|\\b${"g" + "ia"}\\b)`, "i");

test.describe("Studio Desk Portfolio E2E QA", () => {
  test("skips boot on reduced motion, toggles Lamp, lazy-mounts PubHTML5, jumps via RoomNav, and reaches finale", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: /Engineer, Designer & AI/i })).toBeVisible();
    await expect(page.getByTestId("boot-overlay")).toHaveCount(0);

    await page.keyboard.press("l");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "darkroom");

    const portal = page.getByTestId("monitor-work-portal");
    await expect(portal).toHaveAttribute("data-render-mode", "native-clip-path");
    const portalTransform = await portal.evaluate((el) => getComputedStyle(el).transform);
    expect(portalTransform).toBe("none");

    await page.getByRole("button", { name: "Desk" }).click();
    await expect(page.getByText(/Justin Dayne Bryant Lunar Peña/i)).toBeVisible();

    await expect(page.locator('iframe[src*="pubhtml5"]')).toHaveCount(0);
    await page.getByRole("button", { name: /Anthology I \(PDEN\)/i }).click();
    await expect(page.locator('iframe[src*="online.pubhtml5.com/yinjr/pden"]')).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator('iframe[src*="pubhtml5"]')).toHaveCount(0);

    await page.getByRole("button", { name: "Story" }).click();
    await expect(page.getByText("Let's build a story, together")).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);
  });

  test("navigates to /work/kubo, returns to /#act-work without replaying boot, settles portal without transform, and keeps zero horizontal overflow", async ({
    page,
  }) => {
    await page.goto("/work/kubo");
    await expect(page.getByText("1,943+")).toBeVisible();
    await page.getByRole("link", { name: /Back to Studio/i }).first().click();
    await expect(page).toHaveURL(/\/#act-work/);
    await expect(page.getByTestId("boot-overlay")).toHaveCount(0);

    const portal = page.getByTestId("monitor-work-portal");
    await expect(portal).toHaveAttribute("data-render-mode", "native-clip-path");
    await expect
      .poll(() => portal.evaluate((el) => getComputedStyle(el).transform))
      .toBe("none");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);
  });

  test("/resume renders public resume without excluded strings or confidential employers", async ({
    page,
  }) => {
    await page.goto("/resume");
    await expect(page.getByText(/Justin Dayne Bryant Lunar Peña/i)).toBeVisible();
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toMatch(forbiddenPattern);
  });
});
