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
