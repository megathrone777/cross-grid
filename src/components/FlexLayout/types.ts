import type React from "react";

export interface DroppingPosition {
  event: Event;
  left: number;
  top: number;
}

export interface Size {
  height: number;
  width: number;
}

export interface RenderProps {
  draggedItem?: FlexLayoutItem;
  isActive: boolean;
  isSource: boolean;
  mouseX?: number;
  mouseY?: number;
}

export interface DroppableProps {
  activeClassName?: string;
  children: ((props: RenderProps) => React.ReactNode) | React.ReactNode;
  className?: string;
  id: string;
  sourceClassName?: string;
  style?: React.CSSProperties;

  acceptsDrop?: ((layoutItem: FlexLayoutItem, sourceId: string) => boolean) | boolean;
  onDragEnter?: (layoutItem: FlexLayoutItem, mouseX: number, mouseY: number) => void;
  onDragLeave?: (layoutItem: FlexLayoutItem) => void;
  onDragOver?: (layoutItem: FlexLayoutItem, mouseX: number, mouseY: number) => void;
  onDrop?: (layoutItem: FlexLayoutItem, mouseX: number, mouseY: number) => void;
}

// export type FlexGrid = Record<FlexLayoutItem["i"], FlexLayoutItem>;
// export type DraggingGrid = { flatGrid: FlexGrid };
export type Droppable = React.FC<DroppableProps>;
// export type ReactFlexLayout = React.FC<FlexLayoutGrid>;
