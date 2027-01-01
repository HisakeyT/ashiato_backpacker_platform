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
  await expect(page).toHaveURL("/travels");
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
  await page.screenshot({ animations: "disabled", path: testInfo.outputPath("navigation.png") });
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

test("keyboard navigation has a visible focus indicator", async ({ page, isMobile }) => {
  await signIn(page);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const trigger = page.getByRole("button", { name: isMobile ? "メニューを開く" : "アカウント", exact: true });
  await trigger.focus();
  await expect(trigger).toHaveCSS("outline-style", "solid");
});

test("registration signs in and opens the travel list", async ({ page }) => {
  await page.route("**/api/register", (route) => route.fulfill({ json: user }));
  await page.goto("/register");
  await page.getByLabel("ニックネーム").fill(user.nickname);
  await page.getByLabel("メールアドレス").fill(user.email);
  await page.getByLabel("パスワード *", { exact: true }).fill("test-password");
  await page.getByLabel("パスワード（確認） *", { exact: true }).fill("test-password");
  await page.getByRole("button", { name: "登録する" }).click();
  await expect(page).toHaveURL("/travels");
});

test("public list and detail stay accessible without authentication", async ({ page }) => {
  await page.route("**/api/travels/public", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/travels/public/12", (route) => route.fulfill({ json: {
    id: 12, title: "公開旅行の回帰確認", start_date: "2027-01-01", end_date: "2027-01-02",
    schedule_mode: "recorded", author_nickname: "公開ユーザー",
  } }));
  await page.route("**/api/travels/public/12/plans", (route) => route.fulfill({ json: [] }));
  await page.goto("/public/travels");
  await expect(page.getByRole("heading", { name: "みんなの旅行記" })).toBeVisible();
  await page.goto("/public/travels/12");
  await expect(page.getByRole("heading", { name: "公開旅行の回帰確認" })).toBeVisible();
  await page.getByRole("button", { name: "ログインしてコピー" }).click();
  await expect(page).toHaveURL("/login");
});

test("restoring a rejected session never reveals protected content", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("token", "expired-session"));
  await page.route("**/api/users/me", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    await route.fulfill({ status: 401, json: {} });
  });
  await page.goto("/travels");
  await expect(page.getByRole("heading", { name: `${user.nickname}の旅行記` })).toHaveCount(0);
  await expect(page).toHaveURL("/login");
});

test("a forbidden resource keeps the valid session", async ({ page }) => {
  await signIn(page);
  await page.route("**/api/travels/1", (route) => route.fulfill({ status: 403, json: {} }));
  await page.goto("/travels/1");
  await expect(page.getByText("旅行が見つかりませんでした")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("token"))).toBe("test-session");
});

test("mobile menu closes after selection, outside tap, and the close button", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile drawer interactions");
  await signIn(page);
  for (const target of [page.getByRole("link", { name: "旅の計画", exact: true }), page.getByRole("button", { name: "メニューを閉じる" })]) {
    await page.getByRole("button", { name: "メニューを開く" }).tap();
    await target.tap();
    await expect(page.getByRole("button", { name: "メニューを開く" })).toBeFocused();
  }
  await page.getByRole("button", { name: "メニューを開く" }).tap();
  await page.touchscreen.tap(380, 400);
  await expect(page.getByRole("button", { name: "メニューを開く" })).toBeFocused();
});

test("header fits narrow screens and enlarged text", async ({ page }) => {
  await page.goto("/login");
  for (const width of [320, 768, 899, 900]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.locator("header").evaluate((header) => header.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 320, height: 844 });
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  expect(await page.locator("header").evaluate((header) => header.scrollWidth <= innerWidth)).toBe(true);
});

test("a stale session response cannot clear a later successful login", async ({ page }) => {
  const pending = Promise.withResolvers<void>();
  await page.addInitScript(() => localStorage.setItem("token", "stale-session"));
  await page.route("**/api/users/me", async (route) => {
    await pending.promise;
    await route.fulfill({ status: 401, json: {} });
  });
  await signIn(page);
  pending.resolve();
  await expect(page.getByRole("heading", { name: `${user.nickname}の旅行記` })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("token"))).toBe("test-session");
});
