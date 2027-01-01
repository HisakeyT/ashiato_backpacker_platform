import { mapPlans } from "../travelPlan/map/mapPlans.ts";
import type { TravelPlan } from "../travelPlan/types";

export const createTravelPreview = (plans: TravelPlan[]) => {
  const { located, missing } = mapPlans(plans);
  if (!located.length) return { points: [], missing: missing.length };
  const xs = located.map(({ position }) => position[1]);
  const ys = located.map(({ position }) => -position[0]);
  const [minX, maxX, minY, maxY] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const scale = Math.min(320 / (maxX - minX || 1), 120 / (maxY - minY || 1));
  return {
    points: located.map(({ plan }, index) => ({
      id: plan.id,
      x: 180 + (xs[index] - (minX + maxX) / 2) * scale,
      y: 80 + (ys[index] - (minY + maxY) / 2) * scale,
    })),
    missing: missing.length,
  };
};

export const visitSummary = (plans: TravelPlan[]): string => {
  const known = plans
    .map((plan) => plan.country?.trim())
    .filter((country): country is string => Boolean(country));
  const count = new Set(known.map((country) => country.toLocaleLowerCase("ja"))).size;
  const unknown = plans.length - known.length;
  if (plans.length && !count) return `国未入力・${plans.length}訪問先`;
  return `${count}か国${unknown ? `（国未入力${unknown}件）` : ""}・${plans.length}訪問先`;
};
