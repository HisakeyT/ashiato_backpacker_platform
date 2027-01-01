import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { IconButton, Menu, MenuItem } from "@mui/material";
import { type RefObject, useRef, useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import { ConfirmDialog } from "../../components/ConfirmDialog";

import type { Travel } from "./types";
import { useTravelDeletion } from "./useTravelDeletion";

type Props = { travel: Travel; onDeleted: (id: number) => void };

const TravelMenuButton = ({
  travel,
  anchor,
  trigger,
  onOpen,
}: {
  travel: Travel;
  anchor: HTMLElement | null;
  trigger: RefObject<HTMLButtonElement | null>;
  onOpen: (element: HTMLElement) => void;
}) => (
  <IconButton
    ref={trigger}
    aria-label={`${travel.title}のメニュー`}
    aria-haspopup="menu"
    aria-controls={anchor ? `travel-menu-${travel.id}` : undefined}
    aria-expanded={Boolean(anchor)}
    onClick={(event) => onOpen(event.currentTarget)}
    sx={{
      position: "absolute",
      top: { xs: 4, sm: 174 },
      right: 4,
      bgcolor: "background.paper",
    }}
  >
    <MoreHorizIcon />
  </IconButton>
);

const TravelDeleteDialog = ({
  title,
  deletion,
  onClose,
}: {
  title: string;
  deletion: ReturnType<typeof useTravelDeletion>;
  onClose: () => void;
}) => (
  <ConfirmDialog
    open={deletion.open}
    heading="旅行を削除しますか？"
    description={`「${title}」と、この旅行の訪問先・訪問先に紐づく記録が削除されます。公開中の場合は公開ページも表示できなくなります。この操作は取り消せません。`}
    error={deletion.error}
    busy={deletion.busy}
    confirmLabel="削除する"
    busyLabel="削除中…"
    confirmColor="error"
    onClose={onClose}
    onConfirm={deletion.confirm}
  />
);

export const TravelCardMenu = ({ travel, onDeleted }: Props) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [requested, setRequested] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const deletion = useTravelDeletion(travel, onDeleted);
  const handleMenuExited = () => {
    if (!requested) return;
    setRequested(false);
    deletion.show();
  };
  return (
    <>
      <TravelMenuButton travel={travel} anchor={anchor} trigger={trigger} onOpen={setAnchor} />
      <Menu
        id={`travel-menu-${travel.id}`}
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ transition: { onExited: handleMenuExited } }}
      >
        <MenuItem
          component={RouterLink}
          to={`/travels/${travel.id}/edit`}
          onClick={() => setAnchor(null)}
        >
          設定
        </MenuItem>
        <MenuItem
          onClick={() => {
            setRequested(true);
            setAnchor(null);
          }}
          sx={{ color: "error.main" }}
        >
          削除
        </MenuItem>
      </Menu>
      <TravelDeleteDialog
        title={travel.title}
        deletion={deletion}
        onClose={() => {
          deletion.close();
          requestAnimationFrame(() => trigger.current?.focus());
        }}
      />
    </>
  );
};
