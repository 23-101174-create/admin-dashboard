import { useCallback, useRef, useState } from "react";
import { explain } from "../data/table";
import useToast from "./useToast";

function useSave() {
  const toast = useToast();
  const working = useRef(false);
  const [busy, setBusy] = useState(false);

  const save = useCallback(
    async (action, message) => {
      if (working.current) return false;
      working.current = true;
      setBusy(true);
      try {
        await action();
        if (message) toast(message);
        return true;
      } catch (error) {
        toast(explain(error), "wrong");
        return false;
      } finally {
        working.current = false;
        setBusy(false);
      }
    },
    [toast],
  );

  return { busy, save };
}

export default useSave;
