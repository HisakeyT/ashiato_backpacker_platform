import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Skeleton,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

import { formatPeriod } from "../travelPlan/format";
import type { TravelPlan } from "../travelPlan/types";
import { scheduleLabel } from "./scheduleLabel";
import { TravelCardMenu } from "./TravelCardMenu";
import { travelDateLabel } from "./travelList";
import { createTravelPreview, visitSummary } from "./travelPreview";
import { TravelRoutePreview } from "./TravelRoutePreview";
import type { Travel } from "./types";

type Props = {
  travel: Travel;
  plans?: TravelPlan[] | null;
  onDeleted: (id: number) => void;
  onRetryPreview: (id: number) => void;
};

const VisitDetails = ({ plans }: Pick<Props, "plans">) => {
  if (plans === undefined)
    return (
      <Typography variant="body2" color="text.secondary">
        訪問先を読込中…
      </Typography>
    );
  if (plans === null)
    return (
      <Typography variant="body2" color="error">
        訪問先を取得できませんでした
      </Typography>
    );
  const { missing } = createTravelPreview(plans);
  return (
    <>
      <Typography variant="body2" color="text.secondary">
        {visitSummary(plans)}
      </Typography>
      {!!missing && (
        <Typography variant="caption" color="text.secondary">
          座標なし{missing}件
        </Typography>
      )}
    </>
  );
};

const TravelCardContent = ({ travel, plans }: Pick<Props, "travel" | "plans">) => (
  <CardContent
    sx={{
      width: { xs: "70%", sm: "100%" },
      minWidth: 0,
      flex: 1,
      p: 1.5,
      display: "flex",
      flexDirection: "column",
      gap: 0.75,
    }}
  >
    <Typography
      variant="h5"
      component="h2"
      sx={{ fontSize: { xs: "1rem", sm: "1.25rem" }, overflowWrap: "anywhere", pr: 3 }}
    >
      {travel.title}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {formatPeriod(travelDateLabel(travel.startDate), travelDateLabel(travel.endDate))}
    </Typography>
    <VisitDetails plans={plans} />
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: "auto" }}>
      <Chip
        size="small"
        label={scheduleLabel(travel.scheduleMode)}
        sx={{ bgcolor: "action.selected", color: "primary.main" }}
      />
      <Chip size="small" label={travel.isPublic ? "公開" : "非公開"} />
    </Box>
    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ display: { xs: "none", sm: "block" } }}
    >
      {travelDateLabel(travel.updatedAt)} 更新
    </Typography>
  </CardContent>
);

export const TravelCard = ({ travel, plans, onDeleted, onRetryPreview }: Props) => (
  <Card
    component="article"
    aria-label={travel.title}
    className="TravelCard"
    sx={{ height: "100%", position: "relative", display: "flex", flexDirection: "column" }}
  >
    <CardActionArea
      component={RouterLink}
      to={`/travels/${travel.id}`}
      aria-label={travel.title}
      sx={{
        flex: 1,
        display: "flex",
        flexDirection: { xs: "row", sm: "column" },
        alignItems: "stretch",
        justifyContent: "flex-start",
      }}
    >
      <Box
        sx={{
          width: { xs: "30%", sm: "100%" },
          height: { xs: "auto", sm: 174 },
          p: 1,
          flexShrink: 0,
        }}
      >
        {plans ? (
          <TravelRoutePreview plans={plans} />
        ) : plans === null ? (
          <Box sx={{ minHeight: 158, bgcolor: "action.hover", borderRadius: 2 }} />
        ) : (
          <Skeleton variant="rounded" height={158} />
        )}
      </Box>
      <TravelCardContent travel={travel} plans={plans} />
    </CardActionArea>
    {plans === null && (
      <Button fullWidth onClick={() => onRetryPreview(travel.id)}>
        訪問先を再取得
      </Button>
    )}
    <TravelCardMenu travel={travel} onDeleted={onDeleted} />
  </Card>
);
