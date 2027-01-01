import { expect, test } from "@playwright/test";
import { setupTravelList, travels } from "./travel-list.fixtures";

test.beforeEach(async ({ page }) => { await setupTravelList(page); });

test("owner cards show saved states and truthful static route previews", async ({ page, isMobile }, testInfo) => {
  await page.goto("/travels");
  await expect(page.getByRole("heading", { name: "自分の旅行", exact: true })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(3);
  const card = page.getByRole("article", { name: "家族で世界一周", exact: true });
  await expect(card.getByText("2か国（国未入力1件）・3訪問先")).toBeVisible();
  await expect(card.getByText("座標なし1件")).toBeVisible();
  await expect(card.getByRole("img", { name: "概略ルート（実経路ではありません）" })).toBeVisible();
  await expect(page.getByRole("article", { name: "世界一周・半年案" }).getByText("記録", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "旅行を作成", exact: true })).toBeVisible();
  await page.screenshot({ animations: "disabled", scale: "css", path: testInfo.outputPath(isMobile ? "mobile.png" : "desktop.png") });
});

test("search and sort support an empty result and clearing the condition", async ({ page }) => {
  await page.goto("/travels");
  await expect(page.getByRole("article")).toHaveCount(3);
  await page.getByLabel("並び順").selectOption("title");
  await expect(page.getByRole("article").nth(1)).toHaveAccessibleName("世界一周・半年案");
  for (const [query, count] of [["台湾", 1], ["存在しない旅行", 0]] as const) {
    await page.getByLabel("旅行名で検索").fill(query);
    await expect(page.getByRole("article")).toHaveCount(count);
  }
  await expect(page.getByText("条件に一致する旅行がありません")).toBeVisible();
  await page.getByRole("button", { name: "検索条件を解除" }).click();
  await expect(page.getByRole("article")).toHaveCount(3);
});

test("loading and errors are distinct from an empty list and retry recovers", async ({ page }) => {
  const pending = Promise.withResolvers<void>();
  await page.route("**/api/travels", async (route) => { await pending.promise; await route.fulfill({ status: 500, json: {} }); });
  await page.goto("/travels");
  await expect(page.getByRole("status")).toContainText("旅行を読込中");
  await expect(page.getByText("0件の旅行", { exact: true })).toHaveCount(0);
  pending.resolve();
  await expect(page.getByRole("alert")).toContainText("旅行を取得できませんでした");
  await page.route("**/api/travels", (route) => route.fulfill({ json: [] }));
  await page.getByRole("button", { name: "再試行", exact: true }).click();
  await expect(page.getByRole("heading", { name: "旅行がまだありません" })).toBeVisible();
});

test("an empty list provides a link to create the first travel", async ({ page }) => {
  await page.route("**/api/travels", (route) => route.fulfill({ json: [] }));
  await page.goto("/travels");
  await page.getByRole("link", { name: "最初の旅行を作成" }).click();
  await expect(page).toHaveURL("/travels/new");
});

async function openDeletion(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "家族で世界一周のメニュー", exact: true }).click();
  await page.getByRole("menuitem", { name: "削除", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("訪問先");
}

test("card menus restore keyboard focus and settings use the existing route", async ({ page }) => {
  await page.goto("/travels");
  const trigger = page.getByRole("button", { name: "家族で世界一周のメニュー", exact: true });
  await trigger.press("Enter");
  await expect(page).toHaveURL("/travels");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("menuitem", { name: "設定", exact: true }).click();
  await expect(page).toHaveURL("/travels/1/edit");
});

test("deletion requires confirmation and cancellation keeps the card", async ({ page }) => {
  let deletions = 0;
  await page.route("**/api/travels/1", (route) => { deletions++; return route.fulfill({ status: 204 }); });
  await page.goto("/travels");
  await openDeletion(page);
  await expect(page.getByRole("dialog")).toContainText("記録");
  await page.getByRole("button", { name: "キャンセル", exact: true }).click();
  await expect(page.getByRole("button", { name: "家族で世界一周のメニュー", exact: true })).toBeFocused();
  await expect(page.getByRole("article")).toHaveCount(3);
  expect(deletions).toBe(0);
});

test("failed deletion preserves the dialog and retry removes only the selected travel", async ({ page }) => {
  await page.route("**/api/travels/1", (route) => route.fulfill({ status: 500, json: {} }));
  await page.goto("/travels");
  await openDeletion(page);
  await page.getByRole("button", { name: "削除する", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();
  await expect(page.getByRole("article", { includeHidden: true })).toHaveCount(3);
  await page.route("**/api/travels/1", (route) => route.fulfill({ status: 204 }));
  await page.getByRole("button", { name: "削除する", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "自分の旅行", exact: true })).toBeFocused();
});

test("a failed preview stays unknown and can be retried without losing the travel", async ({ page }) => {
  await page.route("**/api/travels/1/plans", (route) => route.fulfill({ status: 500, json: {} }));
  await page.goto("/travels");
  const card = page.getByRole("article", { name: "家族で世界一周", exact: true });
  await expect(card.getByText("訪問先を取得できませんでした")).toBeVisible();
  await expect(card.getByText("0か国・0訪問先")).toHaveCount(0);
  await page.route("**/api/travels/1/plans", (route) => route.fulfill({ json: [] }));
  await card.getByRole("button", { name: "訪問先を再取得", exact: true }).click();
  await expect(card.getByText("0か国・0訪問先")).toBeVisible();
});

test("the travel grid follows the approved desktop content width", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/travels");
  await expect(page.getByRole("article")).toHaveCount(3);
  expect(await page.getByRole("article").first().evaluate((card) => Math.round(card.getBoundingClientRect().left))).toBe(80);
});

test("cards adapt to 3, 2, and 1 columns without overflow", async ({ page }) => {
  await page.goto("/travels");
  await expect(page.getByRole("article")).toHaveCount(3);
  for (const [width, columns] of [[1200, 3], [900, 2], [600, 2], [599, 1], [320, 1]]) {
    await page.setViewportSize({ width, height: 844 });
    const tops = await page.getByRole("article").evaluateAll((cards) => cards.map((card) => Math.round(card.getBoundingClientRect().top)));
    expect(tops.filter((top) => top === tops[0]).length).toBe(columns);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("many long titles keep previews bounded and never request map tiles", async ({ page }) => {
  let active = 0, maximum = 0, tileRequests = 0;
  await page.route("**/api/travels", (route) => route.fulfill({ json: Array.from({ length: 24 }, (_, index) => ({ ...travels[0], id: index + 1, title: `旅行${index}・${"長い旅行名".repeat(8)}` })) }));
  page.on("request", (request) => { if (request.url().includes("tile.openstreetmap.org")) tileRequests++; });
  await page.route("**/api/travels/*/plans", async (route) => {
    maximum = Math.max(maximum, ++active);
    await new Promise((resolve) => setTimeout(resolve, 20));
    active--;
    await route.fulfill({ json: [] });
  });
  await page.goto("/travels");
  await expect(page.getByRole("article")).toHaveCount(24);
  await expect(page.getByText("0か国・0訪問先", { exact: true })).toHaveCount(24);
  expect(maximum).toBeLessThanOrEqual(4);
  expect(tileRequests).toBe(0);
});

test("card selection uses pointer or touch and the existing detail route", async ({ page, isMobile }) => {
  await page.route("**/api/travels/1", (route) => route.fulfill({ status: 403, json: {} }));
  await page.goto("/travels");
  const link = page.getByRole("link", { name: "家族で世界一周", exact: true });
  if (isMobile) await link.tap(); else await link.click();
  await expect(page).toHaveURL("/travels/1");
});

test("enlarged text and the mobile create bar remain usable", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/travels");
  await expect(page.getByRole("article")).toHaveCount(3);
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("article").last().scrollIntoViewIfNeeded();
  await expect(page.getByRole("link", { name: "旅行を作成", exact: true })).toBeInViewport();
  await page.getByRole("link", { name: "旅行を作成", exact: true }).click();
  await expect(page).toHaveURL("/travels/new");
});
