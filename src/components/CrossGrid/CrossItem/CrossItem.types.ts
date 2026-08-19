import type { TDragDropContext } from "../DragDropContext";

export interface TPartialPosition {
  height: number;
  left: number;
  top: number;
  width: number;
}

export type TCrossPosition = Pick<TPartialPosition, "left" | "top">;

export interface TCrossDragEvent {
  event: Event;
  newPosition: TPartialPosition;
  node: HTMLElement;
}

export type DragOverEvent = MouseEvent & {
  nativeEvent: {
    layerX: number;
    layerY: number;
  };
};

export type TFlexDirection = "row" | "column" | "row-reverse" | "column-reverse";
export type TFlexJustifyContent =
  | "flex-start"
  | "flex-end"
  | "center"
  | "space-between"
  | "space-around"
  | "space-evenly";
export type TFlexAlignItems = "flex-start" | "flex-end" | "center" | "stretch" | "baseline";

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
  isStatic?: boolean;
  isSuccess?: boolean;

  maxHeight?: number;
  maxWidth?: number;
  minHeight?: number;
  minWidth?: number;

  parentId?: string;
  placeholder?: boolean;

  moved?: boolean;
  scale?: number;
  transformOffset?: { x: number; y: number };
  useCSSTransforms?: boolean;

  dragDropContext?: null | TDragDropContext;
  enableCrossGridDrag?: boolean;
  crossId?: string;
}

export type TCrossChildElement = React.ReactElement<any>;

export type TCrossItemCallback = (
  layoutItems: TCrossItem[],
  oldItem: TCrossItem,
  newItem: TCrossItem,
  placeholder: TCrossItem | null,
  event: MouseEvent,
  element: HTMLElement
) => void;

type TCrossItemDragCallback = (
  i: TCrossItem["i"],
  order: TCrossItem["order"],
  eventData: TCrossDragEvent
) => void;

export interface TState {
  animatingPosition: TPartialPosition | null;
  disableTransitions: boolean;
  draggingPosition: TPartialPosition | null;
  isPendingAnimation: boolean;
  originalCrossPosition: TCrossPosition | null;
  pendingAnimationPosition: TPartialPosition | null;
}

export interface TProps extends TCrossItem {
  children: TCrossChildElement;
  direction?: TFlexDirection;
  disableTransitions?: boolean;
  externalSize?: { height: number; width: number };
  hidePlaceholder?: boolean;
  isBounded?: boolean;
  isExternalPlaceholder?: boolean;
  onDrag?: TCrossItemDragCallback;
  onDragStart?: TCrossItemDragCallback;
  onDragStop?: TCrossItemDragCallback;
  placeholderTransform?: { x: number; y: number };
}
