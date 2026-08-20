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

  crossId?: string;
  enableCrossGridDrag?: boolean;
}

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

export interface TState {
  animatingPosition: TCrossPartialPosition | null;
  disableTransitions: boolean;
  draggingPosition: TCrossPartialPosition | null;
  isPendingAnimation: boolean;
  originalCrossPosition: TCrossPosition | null;
  pendingAnimationPosition: TCrossPartialPosition | null;
}

export interface TProps extends TCrossItem {
  children: React.ReactElement;
  direction?: TCrossDirection;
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
