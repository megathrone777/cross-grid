import { useStore } from "zustand";
import { useShallow } from "zustand/react/shallow";

import { CrossGridStore, type TCrossGridStore } from "@/store";

const useCrossGridStore = <K extends keyof TCrossGridStore>(
  ...storeKeys: K[]
): Pick<TCrossGridStore, K> =>
  useStore(
    CrossGridStore,
    useShallow(
      (state) =>
        Object.fromEntries(storeKeys.map((key) => [key, state[key]])) as Pick<TCrossGridStore, K>
    )
  );

export { useCrossGridStore };
