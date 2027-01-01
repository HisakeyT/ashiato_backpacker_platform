/* oxlint-disable jsx-a11y/prefer-tag-over-role -- Inline SVG needs an image role for its accessible name. */
import { Box, Typography } from "@mui/material";

import type { TravelPlan } from "../travelPlan/types";
import { createTravelPreview } from "./travelPreview";

export const TravelRoutePreview = ({ plans }: { plans: TravelPlan[] }) => {
  const { points } = createTravelPreview(plans);
  return (
    <Box
      sx={{
        position: "relative",
        bgcolor: "#DFEAE9",
        borderRadius: 2,
        height: "100%",
        minHeight: { xs: 148, sm: 158 },
        display: "grid",
        placeItems: "center",
      }}
    >
      {points.length ? (
        <svg
          viewBox="0 0 360 160"
          width="100%"
          height="100%"
          role="img"
          aria-label="概略ルート（実経路ではありません）"
        >
          <polyline
            points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
            fill="none"
            stroke="#58655D"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          {points.map(({ id, x, y }) => (
            <circle key={id} cx={x} cy={y} r="5" fill="#285C4D" stroke="white" strokeWidth="2" />
          ))}
        </svg>
      ) : (
        <Typography variant="caption" sx={{ p: 1 }} color="text.secondary">
          {plans.length ? "座標なし" : "訪問先なし"}
        </Typography>
      )}
      {!!points.length && (
        <Typography
          variant="caption"
          sx={{ position: "absolute", right: 8, bottom: 4, fontSize: "0.65rem" }}
        >
          概略ルート
        </Typography>
      )}
    </Box>
  );
};
