import type { TDragDropContext } from "../DragDropContext";

export interface TPartialPosition {
  height: number;
  left: number;
  top: number;
  width: number;
}

export type TFlexPosition = Pick<TPartialPosition, "left" | "top">;

export interface TFlexDragEvent {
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

export interface TFlexLayoutItem {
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
  flexId?: string;
}

export type TFlexItemCallback = (
  layout: TFlexLayoutItem[],
  oldItem: TFlexLayoutItem,
  newItem: TFlexLayoutItem,
  placeholder: TFlexLayoutItem,
  event: MouseEvent,
  element: HTMLElement
) => void;

type TFlexItemDragCallback = (
  i: TFlexLayoutItem["i"],
  order: TFlexLayoutItem["order"],
  eventData: TFlexDragEvent
) => void;

export interface TState {
  animatingPosition: TPartialPosition | null;
  draggingPosition: TPartialPosition | null;
  isPendingAnimation: boolean;
  originalFlexPosition: TFlexPosition | null;
  pendingAnimationPosition: TPartialPosition | null;
}

export interface TProps extends TFlexLayoutItem {
  children: React.DetailedReactHTMLElement<React.HTMLAttributes<HTMLElement>, HTMLElement>;
  direction?: TFlexDirection;
  externalSize?: { height: number; width: number };
  hidePlaceholder?: boolean;
  isBounded?: boolean;
  isExternalPlaceholder?: boolean;
  onDrag?: TFlexItemDragCallback;
  onDragStart?: TFlexItemDragCallback;
  onDragStop?: TFlexItemDragCallback;
  placeholderTransform?: { x: number; y: number };
}
