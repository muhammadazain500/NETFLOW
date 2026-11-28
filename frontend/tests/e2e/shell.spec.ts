import { expect, test } from "@playwright/test";
import { routes } from "../../src/pages/routes";

test("ten direct routes load with local assets and fit the viewport", async ({
  page,
}) => {
  const external = new Set<string>();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "127.0.0.1") {
      external.add(url.origin);
      return route.abort();
    }
    return route.continue();
  });
  for (const route of routes) {
    await page.goto(route.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      route.name,
    );
    await expect(page).toHaveTitle(route.name + " · NETFLOW");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  expect(
    await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('14px "Inter Variable"');
    }),
  ).toBe(true);
  expect([...external]).toEqual([]);
  expect(errors).toEqual([]);
});

test("selects the synthetic fixture, applies filters and preserves the URL on navigation", async ({
  page,
}, info) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Full range" })).toBeDisabled();
  await page
    .getByRole("button", { name: "Select source", exact: true })
    .click();
  await page.getByRole("button", { name: /Lab sample/ }).click();
  await expect(page.getByText("Synthetic demo", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("cell", { name: "UDP", exact: true }),
  ).toHaveCount(1);
  await page.getByRole("button", { name: "Full range" }).click();
  await page.getByLabel("IP protocol number").fill("17");
  await page.getByRole("button", { name: "Apply filters" }).click();
  if (info.project.name === "narrow")
    await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Flow Explorer" })
    .click();
  await expect(page).toHaveURL(/\/flows\?source=demo-preview&protocol=17/);
  await page.reload();
  await expect(
    page.getByRole("cell", { name: "TCP", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("cell", { name: "UDP", exact: true }),
  ).toHaveCount(1);
  if (info.project.name === "narrow") {
    expect(
      await page
        .getByRole("region", { name: "Flow records" })
        .evaluate((el) => el.scrollWidth > el.clientWidth),
    ).toBe(true);
  }
});

test("keyboard users can reach navigation and dismiss the source chooser", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  if (info.project.name === "narrow") {
    const menu = page.getByRole("button", { name: "Open navigation" });
    await menu.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
  } else {
    await page.keyboard.press("Tab");
    await expect(
      page
        .getByRole("navigation")
        .getByRole("link", { name: "Overview Dashboard" }),
    ).toBeFocused();
  }
  const trigger = page.getByRole("button", {
    name: "Select source",
    exact: true,
  });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("dialog", { name: "Select data source" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});
