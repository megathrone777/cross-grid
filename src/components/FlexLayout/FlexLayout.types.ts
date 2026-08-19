import type React from "react";
import type { TFlexItemCallback, TFlexLayoutItem } from "./FlexItem";

interface TFlexLayoutElement {
  collectItemBounds: () => void;
  currentDragMousePosition?: {
    draggedId: TFlexLayoutItem["i"];
    mouseX: number;
    mouseY: number;
  };

  flexRef: {
    current: HTMLDivElement;
  };

  itemBounds: Map<string, DOMRect>;
  originalOrder: string[];

  updatePlaceholderPosition: (
    draggedId: TFlexLayoutItem["i"],
    mouseX: number,
    mouseY: number
  ) => void;
}

export interface TFlexLayout {
  alignItems?: React.CSSProperties["alignItems"];
  direction?: React.CSSProperties["flexDirection"];
  gap?: number;
  justifyContent?: React.CSSProperties["justifyContent"];

  className?: string;
  crossGridAcceptsDrop?: ((layoutItem: TFlexLayoutItem, sourceId: string) => boolean) | boolean;

  draggableCancel?: string;
  draggableHandle?: string;

  enableCrossGridDrag?: boolean;
  id?: string;

  isBounded?: boolean;
  isDraggable?: boolean;
  isDroppable?: boolean;

  layoutItems: TFlexLayoutItem[];

  onDrag?: TFlexItemCallback;
  onDragStart?: TFlexItemCallback;
  onDragStop?: TFlexItemCallback;
  onDrop?: (layoutItems: TFlexLayoutItem[], layoutItem: TFlexLayoutItem, event: Event) => void;
  onLayoutChange?: (newLayoutItems: TFlexLayoutItem[]) => void;

  ref?: { current: TFlexLayoutElement | null };
  renderDroppingItem?: (layoutItem: TFlexLayoutItem) => React.ReactElement;
  style?: React.CSSProperties;
  transformScale?: number;
  useCSSTransforms?: boolean;
}

export interface TState {
  // propsLayout?: FlexLayout;
  activeDrag: null | TFlexLayoutItem;
  children: React.ReactElement[];
  currentOrder: null | string[];
  disableTransitions: boolean;
  hiddenDragItem: null | string;
  insertionIndicator: {
    index: number;
    position: number;
  } | null;
  isDropActive: boolean;
  isDropSource: boolean;
  isMounted: boolean;
  layoutItems: TFlexLayoutItem[];
  oldDragItem: null | TFlexLayoutItem;
  oldLayoutItems: null | TFlexLayoutItem[];
  transforms: Map<string, { x: number; y: number }>;
}

export interface TProps extends TFlexLayout {
  // React.DetailedReactHTMLElement<React.HTMLAttributes<HTMLElement>, HTMLElement>
  children: React.ReactElement[];
}
