import assert from "node:assert/strict";
import test from "node:test";
import { selectTravels } from "../src/features/travel/travelList.ts";

const travels = [
  { id: 1, title: "台湾 10日", updatedAt: "2027-01-01T10:00:00Z" },
  { id: 2, title: "世界一周", updatedAt: "2027-01-03T10:00:00Z" },
  { id: 3, title: "台湾 2日", updatedAt: "2027-01-02T10:00:00Z" },
];

test("travel search normalizes text and sorting leaves API data unchanged", () => {
  const original = structuredClone(travels);
  assert.deepEqual(selectTravels(travels, "", "updated").map(t => t.id), [2, 3, 1]);
  assert.deepEqual(selectTravels(travels, " 台湾 ", "title").map(t => t.id), [3, 1]);
  assert.deepEqual(selectTravels(travels, "１０日", "updated").map(t => t.id), [1]);
  assert.deepEqual(selectTravels(travels, "未登録", "updated"), []);
  assert.deepEqual(travels, original);
});
