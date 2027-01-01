import type { Travel } from "./types";

export type TravelSort = "updated" | "title";
const normalizeTitle = (title: string) => title.normalize("NFKC").trim().toLocaleLowerCase("ja");

export const selectTravels = (travels: Travel[], query: string, sort: TravelSort): Travel[] =>
  travels
    .filter((travel) => normalizeTitle(travel.title).includes(normalizeTitle(query)))
    .sort(
      (a, b) =>
        (sort === "title"
          ? a.title.localeCompare(b.title, "ja", { numeric: true })
          : Date.parse(b.updatedAt) - Date.parse(a.updatedAt)) || a.id - b.id,
    );
