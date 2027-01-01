import type { Page } from "@playwright/test";

export const travels = [
  { id: 1, title: "家族で世界一周", start_date: "2027-01-01", end_date: "2027-12-31", is_public: false, schedule_mode: "planning", updated_at: "2027-01-03T12:00:00Z" },
  { id: 2, title: "世界一周・半年案", start_date: "2027-04-01", end_date: "2027-09-30", is_public: true, schedule_mode: "recorded", updated_at: "2027-01-01T12:00:00Z" },
  { id: 3, title: "台湾旅行", start_date: "2027-08-10", end_date: "2027-08-15", is_public: false, schedule_mode: "planning", updated_at: "2027-01-02T12:00:00Z" },
];
export const plans = [
  { id: 1, sort_order: 1, place: "東京", country: "日本", latitude: 35.68, longitude: 139.76 },
  { id: 2, sort_order: 2, place: "ロンドン", country: "イギリス", latitude: 51.51, longitude: -0.12 },
  { id: 3, sort_order: 3, place: "未入力の候補", country: null, latitude: null, longitude: null },
];

export const setupTravelList = async (page: Page) => {
  await page.addInitScript(() => localStorage.setItem("token", "owner-session"));
  await page.route("**/api/users/me", (route) => route.fulfill({ json: { id: 1, nickname: "旅行一覧確認", email: "owner@example.test" } }));
  await page.route("**/api/travels", (route) => route.fulfill({ json: travels }));
  await page.route("**/api/travels/*/plans", (route) => route.fulfill({ json: route.request().url().includes("/1/") ? plans : [] }));
};
