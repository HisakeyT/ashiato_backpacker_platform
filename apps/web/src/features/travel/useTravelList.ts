import { useEffect, useState } from "react";

import { getTravelPlans } from "../travelPlan/repository";
import type { TravelPlan } from "../travelPlan/types";
import { getTravels } from "./repository";
import type { Travel } from "./types";

type ListData = {
  travels: Travel[];
  previews: Record<number, TravelPlan[] | null>;
  status: "loading" | "ready" | "error";
};
type PreviewLoader = {
  travels: Travel[];
  token: string;
  isActive: () => boolean;
  publish: (id: number, plans: TravelPlan[] | null) => void;
};

const loadPreviews = async ({ travels, token, isActive, publish }: PreviewLoader) => {
  const queue = [...travels];
  const worker = async () => {
    while (queue.length && isActive()) {
      const travel = queue.shift()!;
      const plans = await getTravelPlans(token, travel.id).catch(() => null);
      if (isActive()) publish(travel.id, plans);
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, queue.length) }, worker));
};

export const useTravelList = (token: string | null) => {
  const [data, setData] = useState<ListData>({ travels: [], previews: {}, status: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!token) return;
    let active = true;
    void getTravels(token)
      .then((travels) => {
        if (!active) return;
        setData({ travels, previews: {}, status: "ready" });
        void loadPreviews({
          travels,
          token,
          isActive: () => active,
          publish: (id, plans) =>
            setData((current) => ({ ...current, previews: { ...current.previews, [id]: plans } })),
        });
      })
      .catch(() => {
        if (active) setData({ travels: [], previews: {}, status: "error" });
      });
    return () => {
      active = false;
    };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- Explicit retry refetches even when the token is unchanged.
  }, [token, attempt]);
  const retryPreview = async (id: number) => {
    if (!token) return;
    setData((current) => {
      const previews = { ...current.previews };
      delete previews[id];
      return { ...current, previews };
    });
    const plans = await getTravelPlans(token, id).catch(() => null);
    setData((current) => ({ ...current, previews: { ...current.previews, [id]: plans } }));
  };
  return {
    ...data,
    retryPreview,
    reload: () => {
      setData({ travels: [], previews: {}, status: "loading" });
      setAttempt((current) => current + 1);
    },
    remove: (id: number) =>
      setData((current) => ({
        ...current,
        travels: current.travels.filter((travel) => travel.id !== id),
      })),
  };
};
