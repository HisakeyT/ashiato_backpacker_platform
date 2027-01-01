import { useRef, useState } from "react";

import { useAuth } from "../../app/providers/useAuth";
import { useFlash } from "../../app/providers/useFlash";
import { deleteTravel } from "./repository";
import type { Travel } from "./types";

export const useTravelDeletion = (travel: Travel, onDeleted: (id: number) => void) => {
  const { token } = useAuth();
  const { showFlash } = useFlash();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<{ busy: boolean; error: string | null }>({
    busy: false,
    error: null,
  });
  const saving = useRef(false);
  const confirm = async () => {
    if (!token || saving.current) return;
    saving.current = true;
    setStatus({ busy: true, error: null });
    try {
      await deleteTravel(token, travel.id);
      showFlash("旅行を削除しました");
      onDeleted(travel.id);
    } catch {
      setStatus({ busy: true, error: "旅行を削除できませんでした。もう一度お試しください。" });
    } finally {
      saving.current = false;
      setStatus((current) => ({ ...current, busy: false }));
    }
  };
  return {
    open,
    ...status,
    confirm,
    show: () => {
      setStatus({ busy: false, error: null });
      setOpen(true);
    },
    close: () => setOpen(false),
  };
};
