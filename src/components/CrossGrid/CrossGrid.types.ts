import type { TCrossItem, TCrossLayout } from "cross-grid";

export interface TState {
  activeDrag: null | TCrossItem;
  children: React.ReactElement | React.ReactElement[];
  crossItems: TCrossItem[];
  currentOrder: null | string[];
  disableTransitions: boolean;
  hiddenDragItem: null | string;
  isDropActive: boolean;
  isDropSource: boolean;
  oldCrossItems: null | TCrossItem[];
  oldDragItem: null | TCrossItem;
  transforms: Map<string, { x: number; y: number }>;
}

export interface TProps extends TCrossLayout {
  children: React.ReactElement | React.ReactElement[];
}
