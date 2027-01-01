import assert from "node:assert/strict";
import test from "node:test";
import { createTravelPreview, visitSummary } from "../src/features/travel/travelPreview.ts";

const plan = (id, [latitude, longitude], country = null) => ({ id, sortOrder: id, latitude, longitude, country });

test("preview distinguishes empty, unlocated, single and partially located visits", () => {
  assert.deepEqual(createTravelPreview([]), { points: [], missing: 0 });
  assert.deepEqual(createTravelPreview([plan(1, [null, null])]), { points: [], missing: 1 });
  assert.deepEqual(createTravelPreview([plan(1, [0, 0])]).points, [{ id: 1, x: 180, y: 80 }]);
  const input = [plan(3, [35, -179]), plan(2, [null, 0]), plan(1, [35, 179])];
  const original = structuredClone(input);
  const { points, missing } = createTravelPreview(input);
  assert.equal(missing, 1);
  assert.deepEqual(points.map(p => p.id), [1, 3]);
  assert(points.every(p => Number.isFinite(p.x) && p.x >= 20 && p.x <= 340 && p.y >= 20 && p.y <= 140));
  assert.deepEqual(input, original);
});

test("counts known countries without presenting unknown countries as zero", () => {
  assert.equal(visitSummary([]), "0か国・0訪問先");
  assert.equal(visitSummary([plan(1, [0, 0])]), "国未入力・1訪問先");
  assert.equal(visitSummary([plan(1, [0, 0], " 日本 "), plan(2, [0, 0], "日本"), plan(3, [0, 0], " ")]), "1か国（国未入力1件）・3訪問先");
});
