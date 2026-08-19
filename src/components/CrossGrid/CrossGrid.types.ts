import type React from "react";
import type {
  TCrossChildElement,
  TCrossItem,
  TCrossItemCallback,
  TFlexDirection,
} from "./CrossItem";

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
  alignItems?: React.CSSProperties["alignItems"];
  direction?: TFlexDirection;
  gap?: number;
  justifyContent?: React.CSSProperties["justifyContent"];

  crossItems: TCrossItem[];

  className?: string;
  crossGridAcceptsDrop?: ((crossItem: TCrossItem, sourceId: string) => boolean) | boolean;

  draggableCancel?: string;
  draggableHandle?: string;

  enableCrossGridDrag?: boolean;
  id?: string;

  isBounded?: boolean;
  isDraggable?: boolean;
  isDroppable?: boolean;

  onDrag?: TCrossItemCallback;
  onDragStart?: TCrossItemCallback;
  onDragStop?: TCrossItemCallback;
  onDrop?: (crossItems: TCrossItem[], crossItem: TCrossItem, event: Event) => void;
  onItemsChange?: (newCrossItems: TCrossItem[]) => void;

  ref?: { current: TCrossGridElement | null };
  renderDroppingItem?: (crossItem: TCrossItem) => TCrossChildElement;
  style?: React.CSSProperties;
  transformScale?: number;
  useCSSTransforms?: boolean;
}

export interface TState {
  activeDrag: null | TCrossItem;
  children: TCrossChildElement | TCrossChildElement[];
  crossItems: TCrossItem[];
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
  oldCrossItems: null | TCrossItem[];
  oldDragItem: null | TCrossItem;
  transforms: Map<string, { x: number; y: number }>;
}

export interface TProps extends TCrossLayout {
  children: TCrossChildElement | TCrossChildElement[];
}
