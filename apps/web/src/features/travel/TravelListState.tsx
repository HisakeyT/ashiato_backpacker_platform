import { Alert, Box, Button, Skeleton, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

type Props = { status: "loading" | "ready" | "error"; empty: boolean; onRetry: () => void };

export const TravelListState = ({ status, empty, onRetry }: Props) => {
  if (status === "loading")
    return (
      <Box component="output" sx={{ display: "block" }}>
        <Typography sx={{ mb: 2 }}>旅行を読込中…</Typography>
        <Box
          aria-hidden="true"
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "1fr 1fr 1fr" },
          }}
        >
          {[1, 2, 3].map((id) => (
            <Skeleton key={id} variant="rounded" height={240} />
          ))}
        </Box>
      </Box>
    );
  if (status === "error")
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={onRetry}>
            再試行
          </Button>
        }
      >
        旅行を取得できませんでした
      </Alert>
    );
  if (!empty) return null;
  return (
    <Box sx={{ py: 6, textAlign: "center" }}>
      <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
        旅行がまだありません
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        最初の旅行を作成して、訪問先を追加しましょう。
      </Typography>
      <Button component={RouterLink} to="/travels/new" variant="outlined">
        最初の旅行を作成
      </Button>
    </Box>
  );
};
