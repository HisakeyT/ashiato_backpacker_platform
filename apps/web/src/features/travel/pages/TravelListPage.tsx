import AddIcon from "@mui/icons-material/Add";
import { Box, Button, Typography } from "@mui/material";
import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import { useAuth } from "../../../app/providers/useAuth";
import { TravelCard } from "../TravelCard";
import { type TravelSort, selectTravels } from "../travelList";
import { TravelListControls } from "../TravelListControls";
import { TravelListState } from "../TravelListState";
import { useTravelList } from "../useTravelList";

const CreateTravel = () => (
  <Box
    sx={{
      position: { xs: "fixed", sm: "static" },
      bottom: 0,
      left: 0,
      right: 0,
      bgcolor: { xs: "background.paper", sm: "transparent" },
      p: { xs: 2, sm: 0 },
      pb: { xs: "max(16px, env(safe-area-inset-bottom))", sm: 0 },
      zIndex: (theme) => theme.zIndex.appBar - 1,
      borderTop: { xs: 1, sm: 0 },
      borderColor: "divider",
    }}
  >
    <Button
      component={RouterLink}
      to="/travels/new"
      startIcon={<AddIcon />}
      variant="contained"
      sx={{ width: { xs: "100%", sm: "auto" } }}
    >
      旅行を作成
    </Button>
  </Box>
);

const TravelListHeader = ({ count }: { count?: number }) => (
  <Box
    sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, mb: 3 }}
  >
    <Box>
      <Typography variant="h4" component="h1" id="travel-list-heading" tabIndex={-1}>
        自分の旅行
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {count !== undefined ? `${count}件の旅行` : "旅行一覧"}
      </Typography>
    </Box>
    <CreateTravel />
  </Box>
);

const gridSx = {
  display: "grid",
  gap: { xs: 1.5, sm: 2 },
  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",
    sm: "repeat(2, minmax(0, 1fr))",
    lg: "repeat(3, minmax(0, 1fr))",
  },
};

export const TravelListPage = () => {
  const { token } = useAuth();
  const { travels, previews, status, reload, remove, retryPreview } = useTravelList(token);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<TravelSort>("updated");
  const visible = selectTravels(travels, query, sort);
  const onDeleted = (id: number) => {
    remove(id);
    requestAnimationFrame(() => document.getElementById("travel-list-heading")?.focus());
  };
  return (
    <Box
      className="TravelListPage"
      sx={{
        maxWidth: 1280,
        mx: "auto",
        pb: { xs: "calc(96px + env(safe-area-inset-bottom))", sm: 0 },
      }}
    >
      <TravelListHeader count={status === "ready" ? travels.length : undefined} />
      <TravelListControls query={query} sort={sort} onQuery={setQuery} onSort={setSort} />
      {status === "ready" && !visible.length && !!travels.length && (
        <Box sx={{ py: 4, textAlign: "center" }}>
          <Typography component="output">条件に一致する旅行がありません</Typography>
          <Button onClick={() => setQuery("")}>検索条件を解除</Button>
        </Box>
      )}
      <TravelListState status={status} empty={!travels.length} onRetry={reload} />
      <Box sx={gridSx}>
        {visible.map((travel) => (
          <TravelCard
            key={travel.id}
            travel={travel}
            plans={previews[travel.id]}
            onDeleted={onDeleted}
            onRetryPreview={retryPreview}
          />
        ))}
      </Box>
    </Box>
  );
};
