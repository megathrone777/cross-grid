declare module "cross-grid" {
  import type React from "react";

  export interface TCrossPartialPosition {
    height: number;
    left: number;
    top: number;
    width: number;
  }

  export type TCrossPosition = Pick<TCrossPartialPosition, "left" | "top">;

  export interface TCrossDragEvent {
    event: Event;
    newPosition: TCrossPartialPosition;
    node: HTMLElement;
  }

  export type DragOverEvent = MouseEvent & {
    nativeEvent: {
      layerX: number;
      layerY: number;
    };
  };

  export type TCrossDirection = "row" | "column" | "row-reverse" | "column-reverse";
  export type TCrossJustifyContent =
    | "flex-start"
    | "flex-end"
    | "center"
    | "space-between"
    | "space-around"
    | "space-evenly";
  export type TCrossAlignItems = "flex-start" | "flex-end" | "center" | "stretch" | "baseline";

  export interface TCrossItem {
    className?: string;
    style?: React.CSSProperties;

    cancelSelector?: string;
    handleSelector?: string;

    flexGrow: number;
    flexShrink: number;
    order: number;

    i: string;
    isCollapsed?: boolean;
    isDraggable?: boolean;
    isHidden?: boolean;
    isSuccess?: boolean;

    maxHeight?: number;
    maxWidth?: number;
    minHeight?: number;
    minWidth?: number;

    parentId?: string;

    transformOffset?: { x: number; y: number };

    crossId?: string;
    enableCrossGridDrag?: boolean;
  }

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

  export interface TDropTargetConfig {
    acceptsDrop: ((crossItem: TCrossItem, sourceId: string) => boolean) | boolean;
    containerHeight?: number;
    flexDirection?: TCrossDirection;
    element: HTMLElement;
    gap?: number;
    id: string;
    onItemRemoved?: (itemId: string) => void;
  }

  export type TTransformItem = (
    crossItem: TCrossItem,
    sourceConfig: TDropTargetConfig,
    targetConfig: TDropTargetConfig
  ) => TCrossItem;

  export type TCrossItemCallback = (
    layoutItems: TCrossItem[],
    oldItem: TCrossItem,
    newItem: TCrossItem,
    placeholder: TCrossItem | null,
    event: MouseEvent,
    element: HTMLElement
  ) => void;

  export type TCrossChildElement = React.ReactElement<
    { className?: string; style?: React.CSSProperties } & Record<string, unknown>
  >;

  type TCrossItemDragCallback = (
    i: TCrossItem["i"],
    order: TCrossItem["order"],
    eventData: TCrossDragEvent
  ) => void;

  interface TCrossGridElement {
    collectItemBounds: () => void;

    currentDragMousePosition?: {
      draggedId: TCrossItem["i"];
      mouseX: number;
      mouseY: number;
    };

    crossRef: {
      current: HTMLDivElement;
    };

    itemBounds: Map<string, DOMRect>;
    originalOrder: string[];
    updatePlaceholderPosition: (draggedId: TCrossItem["i"], mouseX: number, mouseY: number) => void;
  }

  export interface TCrossLayout {
    alignItems?: TCrossAlignItems;
    flexDirection?: TCrossDirection;
    gap?: number;
    justifyContent?: TCrossJustifyContent;

    crossItems: TCrossItem[];
    className?: string;

    draggableCancel?: string;
    draggableHandle?: string;

    crossGridAcceptsDrop?: ((crossItem: TCrossItem, sourceId: string) => boolean) | boolean;
    enableCrossGridDrag?: boolean;

    isBounded?: boolean;
    isDraggable?: boolean;

    onDrag?: TCrossItemCallback;
    onDragStart?: TCrossItemCallback;
    onDragStop?: TCrossItemCallback;
    onItemsChange?: (newCrossItems: TCrossItem[]) => void;

    id?: string;
    ref?: { current: TCrossGridElement | null };
    renderDroppingItem?: (crossItem: TCrossItem) => React.ReactElement;
    style?: React.CSSProperties;
  }

  export type TCrossGrid = Record<TCrossItem["i"], TCrossItem>;
}
