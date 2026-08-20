import type {
  TCrossDirection,
  TCrossItem,
  TCrossItemDragCallback,
  TCrossPartialPosition,
  TCrossPosition,
} from "cross-grid";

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
  disableTransitions?: boolean;
  externalSize?: { height: number; width: number };
  flexDirection?: TCrossDirection;
  hidePlaceholder?: boolean;
  isBounded?: boolean;
  isExternalPlaceholder?: boolean;
  onDrag?: TCrossItemDragCallback;
  onDragStart?: TCrossItemDragCallback;
  onDragStop?: TCrossItemDragCallback;
  placeholderTransform?: { x: number; y: number };
}
