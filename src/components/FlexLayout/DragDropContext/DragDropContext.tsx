import { createContext } from "react";

import { TDragDropContext } from "./DragDropContext.types";

const defaultDragDropContext: TDragDropContext = {
  dragState: null,
  dropTargets: new Map(),
  endDrag: () => {},
  findInnermostTarget: () => null,
  getDropState: () => ({ draggedItem: null, isActive: false, isSource: false }),
  isDragging: () => false,
  registerDropTarget: () => {},
  startDrag: () => {},
  unregisterDropTarget: () => {},
  updateDrag: () => {},
  updateDropTargetConfig: () => {},
};

const DragDropContext = createContext<TDragDropContext>(defaultDragDropContext);

export { DragDropContext };
