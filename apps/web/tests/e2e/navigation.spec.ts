import { expect, test } from "@playwright/test";

const user = { id: 1, nickname: "ナビゲーション確認", email: "navigation@example.test" };

test.beforeEach(async ({ page }) => {
  await page.route("**/api/users/me", (route) => route.fulfill({ json: user }));
  await page.route("**/api/login", (route) => route.fulfill({ json: { token: "test-session", user } }));
  await page.route("**/api/travels", (route) => route.fulfill({ json: [] }));
});

async function signIn(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("メールアドレス").fill(user.email);
  await page.getByLabel("パスワード", { exact: true }).fill("test-password");
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
}

test("shared theme and current navigation follow v1.1", async ({ page, isMobile }, testInfo) => {
  await signIn(page);
  await expect(page).toHaveURL("/travels");
  await expect(page.locator("header")).toHaveCSS("height", isMobile ? "56px" : "64px");
  await expect(page.locator("header")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(248, 246, 241)");
  if (isMobile) await page.getByRole("button", { name: "メニューを開く" }).click();
  await expect(page.getByRole("link", { name: "旅の計画", exact: true })).toHaveAttribute("aria-current", "page");
  for (const label of ["旅の構想", "旅の実行", "旅の共有"]) {
    await expect(page.getByText(label, { exact: true })).toHaveCount(0);
  }
  await page.screenshot({ path: testInfo.outputPath("navigation.png") });
});

test("menus support Escape, focus restoration, and logout to home", async ({ page, isMobile }) => {
  await signIn(page);
  const trigger = page.getByRole("button", { name: isMobile ? "メニューを開く" : "アカウント" , exact: true });
  await trigger.press("Enter");
  await expect(page.getByRole("menuitem", { name: "ログアウト" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("menuitem", { name: "ログアウト" }).click();
  await expect(page).toHaveURL("/");
  expect(await page.evaluate(() => localStorage.getItem("token"))).toBeNull();
 });

test("protected routes restore pathname, query and hash after login", async ({ page }) => {
  await page.goto("/travels/new?source=test#form");
  await expect(page).toHaveURL("/login");
  await page.getByLabel("メールアドレス").fill(user.email);
  await page.getByLabel("パスワード", { exact: true }).fill("test-password");
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
  await expect(page).toHaveURL("/travels/new?source=test#form");
});

test("a rejected session removes private content and asks for login", async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole("heading", { name: `${user.nickname}の旅行記` })).toBeVisible();
  await page.route("**/api/travels/1", (route) => route.fulfill({ status: 401, json: {} }));
  await page.goto("/travels/1");
  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("heading", { name: `${user.nickname}の旅行記` })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("token"))).toBeNull();
});
