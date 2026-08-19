import { create } from "zustand";

import type { TCrossGridStoreState, TCrossGridStore } from "./CrossGridStore.types";

const initialState: TCrossGridStoreState = { activeDropTargetId: null, dragState: null };

const CrossGridStore = create<TCrossGridStore>()(() => ({
  ...initialState,
  endDrag: () => {},
}));

export { CrossGridStore };
