import { expect, test } from "@playwright/test";
import { setupTravelList } from "./travel-list.fixtures";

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
  await page.screenshot({ animations: "disabled", path: testInfo.outputPath(isMobile ? "mobile.png" : "desktop.png") });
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
