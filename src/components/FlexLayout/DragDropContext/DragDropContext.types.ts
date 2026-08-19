import type { TFlexLayoutItem } from "../FlexItem";

export interface TDragState {
  draggedNode?: HTMLElement;
  layoutItem: TFlexLayoutItem;
  mouseX: number;
  mouseY: number;
  offsetX: number;
  offsetY: number;
  sourceId: string;
}

export interface TDropState {
  draggedItem: null | TFlexLayoutItem;
  isActive: boolean;
  isSource: boolean;
}

export type TDropTargetType = "external" | "flex" | "grid";

export interface TDropTargetConfig {
  acceptsDrop: ((layoutItem: TFlexLayoutItem, sourceId: string) => boolean) | boolean;
  containerHeight?: number;
  direction?: "column-reverse" | "column" | "row-reverse" | "row";
  element: HTMLElement;
  gap?: number;
  id: string;
  margin?: [number, number];
  rowHeight?: number;
  type: TDropTargetType;

  onDragEnter?: (layoutItem: TFlexLayoutItem, mouseX: number, mouseY: number) => void;
  onDragLeave?: (layoutItem: TFlexLayoutItem) => void;
  onDragOver?: (layoutItem: TFlexLayoutItem, mouseX: number, mouseY: number) => void;
  onDrop?: (layoutItem: TFlexLayoutItem, mouseX: number, mouseY: number) => void;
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
    layoutItem: TFlexLayoutItem
  ) => null | string;

  getDropState: (targetId: TFlexLayoutItem["i"]) => TDropState;
  isDragging: () => boolean;

  registerDropTarget: (
    id: string,
    element: HTMLElement,
    type: TDropTargetType,
    config: TDropTargetConfig
  ) => void;

  startDrag: (
    sourceId: string,
    layoutItem: TFlexLayoutItem,
    mouseX: number,
    mouseY: number,
    offsetX: number,
    offsetY: number,
    node: HTMLElement
  ) => void;

  transformItem?: (
    layoutItem: TFlexLayoutItem,
    sourceConfig: TDropTargetConfig,
    targetConfig: TDropTargetConfig
  ) => TFlexLayoutItem;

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
    layoutItem: TFlexLayoutItem,
    sourceConfig: TDropTargetConfig,
    targetConfig: TDropTargetConfig
  ) => TFlexLayoutItem;
}
