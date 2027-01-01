import { Box, TextField } from "@mui/material";

import type { TravelSort } from "./travelList";

type Props = {
  query: string;
  sort: TravelSort;
  onQuery: (query: string) => void;
  onSort: (sort: TravelSort) => void;
};

export const TravelListControls = ({ query, sort, onQuery, onSort }: Props) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: { xs: "column", sm: "row" },
      justifyContent: "space-between",
      gap: 1.5,
      mb: 3,
    }}
  >
    <TextField
      label="旅行名で検索"
      type="search"
      value={query}
      onChange={(event) => onQuery(event.target.value)}
      size="small"
      sx={{ width: { xs: "100%", sm: 380 } }}
    />
    <TextField
      label="並び順"
      select
      value={sort}
      onChange={(event) => onSort(event.target.value as TravelSort)}
      slotProps={{ select: { native: true } }}
      size="small"
      sx={{ minWidth: 178, alignSelf: { xs: "flex-end", sm: "auto" } }}
    >
      <option value="updated">最終更新順</option>
      <option value="title">名称順</option>
    </TextField>
  </Box>
);
