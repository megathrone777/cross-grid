import type {
  TCrossItem,
  TDragState,
  TDropState,
  TDropTargetConfig,
  TTransformItem,
} from "cross-grid";

export interface TCrossGridStoreState {
  activeDropTargetId: null | string;
  dragState: null | TDragState;
  dropTargets: Map<string, TDropTargetConfig>;
  transformItem?: TTransformItem;
}

export interface TCrossGridStoreActions {
  endDrag: (droppedOnTargetId: string | null) => void;

  findInnermostTarget: (
    mouseX: number,
    mouseY: number,
    sourceId: string,
    crossItem: TCrossItem
  ) => null | string;

  getDropState: (targetId: string) => TDropState;
  isDragging: () => boolean;

  registerDropTarget: (id: string, element: HTMLElement, config: TDropTargetConfig) => void;

  setTransformItem: (transformItem: TTransformItem | undefined) => void;

  startDrag: (
    sourceId: string,
    crossItem: TCrossItem,
    mouseX: number,
    mouseY: number,
    offsetX: number,
    offsetY: number,
    node: HTMLElement
  ) => void;

  unregisterDropTarget: (id: string) => void;
  updateDrag: (mouseX: number, mouseY: number) => void;
  updateDropTargetConfig: (id: string, updates: Partial<TDropTargetConfig>) => void;
}

export type TCrossGridStore = TCrossGridStoreState & TCrossGridStoreActions;
