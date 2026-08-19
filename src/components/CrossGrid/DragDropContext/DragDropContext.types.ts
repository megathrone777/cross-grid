import type { TCrossItem } from "../CrossItem";

export interface TDragState {
  draggedNode?: HTMLElement;
  crossItem: TCrossItem;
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

export interface TDragDropContext {
  dragState: null | TDragState;
  dropTargets: Map<string, TDropTargetConfig>;
  endDrag: (droppedOnTargetId: string | null) => void;

  findInnermostTarget: (
    mouseX: number,
    mouseY: number,
    sourceId: string,
    crossItem: TCrossItem
  ) => null | string;

  getDropState: (targetId: TCrossItem["i"]) => TDropState;
  isDragging: () => boolean;

  registerDropTarget: (
    id: string,
    element: HTMLElement,
    type: TDropTargetType,
    config: TDropTargetConfig
  ) => void;

  startDrag: (
    sourceId: string,
    crossItem: TCrossItem,
    mouseX: number,
    mouseY: number,
    offsetX: number,
    offsetY: number,
    node: HTMLElement
  ) => void;

  transformItem?: (
    crossItem: TCrossItem,
    sourceConfig: TDropTargetConfig,
    targetConfig: TDropTargetConfig
  ) => TCrossItem;

  unregisterDropTarget: (id: string) => void;
  updateDrag: (mouseX: number, mouseY: number) => void;
  updateDropTargetConfig: (id: string, updates: Partial<TDropTargetConfig>) => void;
}

export interface TState {
  activeDropTargetId: null | string;
  dragState: null | TDragState;
}

export interface TProps {
  children: React.ReactNode;
  transformItem?: (
    layoutItem: TCrossItem,
    sourceConfig: TDropTargetConfig,
    targetConfig: TDropTargetConfig
  ) => TCrossItem;
}
