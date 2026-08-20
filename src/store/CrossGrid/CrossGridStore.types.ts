import type { TCrossItem } from "../../components/CrossGrid/CrossItem/CrossItem.types";

export interface TDragState {
  crossItem: TCrossItem;
  draggedNode?: HTMLElement;
  mouseX: number;
  mouseY: number;
  offsetX: number;
  offsetY: number;
  sourceId: string;
}

export interface TDropState {
  draggedItem: null | TCrossItem;
  isActive: boolean;
  isSource: boolean;
}

export type TDropTargetType = "external" | "flex" | "grid";

export interface TDropTargetConfig {
  acceptsDrop: ((crossItem: TCrossItem, sourceId: string) => boolean) | boolean;
  containerHeight?: number;
  direction?: "column-reverse" | "column" | "row-reverse" | "row";
  element: HTMLElement;
  gap?: number;
  id: string;
  margin?: [number, number];
  rowHeight?: number;
  type: TDropTargetType;

  onDragEnter?: (crossItem: TCrossItem, mouseX: number, mouseY: number) => void;
  onDragLeave?: (crossItem: TCrossItem) => void;
  onDragOver?: (crossItem: TCrossItem, mouseX: number, mouseY: number) => void;
  onDrop?: (crossItem: TCrossItem, mouseX: number, mouseY: number) => void;
  onItemRemoved?: (itemId: string) => void;
}

export type TTransformItem = (
  crossItem: TCrossItem,
  sourceConfig: TDropTargetConfig,
  targetConfig: TDropTargetConfig
) => TCrossItem;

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

  registerDropTarget: (
    id: string,
    element: HTMLElement,
    type: TDropTargetType,
    config: TDropTargetConfig
  ) => void;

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
