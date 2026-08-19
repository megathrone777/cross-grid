import type { TCrossItem } from "@/components";

export interface TDragState {
  draggedNode?: HTMLElement;
  layoutItem: TCrossItem;
  mouseX: number;
  mouseY: number;
  offsetX: number;
  offsetY: number;
  sourceId: string;
}

export type TCrossGridStoreState = {
  activeDropTargetId: null | string;
  dragState: null | TDragState;
};

interface TCrossGridStoreActions {
  endDrag: (droppedOnTargetId: string | null) => void;
}

export type TCrossGridStore = TCrossGridStoreState & TCrossGridStoreActions;
