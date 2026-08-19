import React, { useRef, useState } from "react";

import { DragDropContext } from "./DragDropContext";

import type { TDragDropContext, TDropTargetConfig, TProps, TState } from "./DragDropContext.types";

const DragDropProvider: React.FC<TProps> = ({ children, transformItem }) => {
  const dropTargetsRef = useRef<Map<string, TDropTargetConfig>>(new Map());
  const isDraggingRef = useRef<boolean>(false);
  const previousTargetIdRef = useRef<string>(null);

  const [state, setState] = useState<TState>({
    activeDropTargetId: null,
    dragState: null,
  });

  const isDragging: TDragDropContext["isDragging"] = () => isDraggingRef.current;

  const findInnermostTarget: TDragDropContext["findInnermostTarget"] = (
    mouseX,
    mouseY,
    sourceId,
    layoutItem
  ) => {
    const matchingTargets = [];
    const { dragState } = state;
    const draggedNode = dragState?.draggedNode;

    for (const [targetId, targetConfig] of dropTargetsRef.current.entries()) {
      if (targetConfig.element) {
        if (draggedNode && draggedNode.contains(targetConfig.element)) {
          continue;
        }

        const rect = targetConfig.element.getBoundingClientRect();

        if (
          mouseX >= rect.left &&
          mouseX <= rect.right &&
          mouseY >= rect.top &&
          mouseY <= rect.bottom
        ) {
          if (targetId === sourceId) {
            matchingTargets.push({ id: targetId, element: targetConfig.element, isSource: true });
          } else {
            const acceptsDrop: boolean =
              typeof targetConfig.acceptsDrop === "function"
                ? targetConfig.acceptsDrop(layoutItem, sourceId)
                : targetConfig.acceptsDrop;

            if (acceptsDrop) {
              matchingTargets.push({
                element: targetConfig.element,
                id: targetId,
                isSource: false,
              });
            }
          }
        }
      }
    }

    if (matchingTargets.length === 0) return null;
    if (matchingTargets.length === 1) {
      return matchingTargets[0].isSource ? null : matchingTargets[0].id;
    }

    let innermostTarget = null;

    for (const candidate of matchingTargets) {
      const containsOther = matchingTargets.some(
        (other) => other !== candidate && candidate.element.contains(other.element)
      );

      if (!containsOther) {
        innermostTarget = candidate;
        break;
      }
    }

    if (innermostTarget && innermostTarget.isSource) return null;

    return innermostTarget ? innermostTarget.id : null;
  };

  const registerDropTarget: TDragDropContext["registerDropTarget"] = (
    id,
    element,
    type,
    config
  ) => {
    dropTargetsRef.current.set(id, {
      // @ts-ignore
      element,
      // @ts-ignore
      id,
      // @ts-ignore
      type,
      ...config,
    });
  };

  const unregisterDropTarget: TDragDropContext["unregisterDropTarget"] = (id) => {
    dropTargetsRef.current.delete(id);
  };

  const updateDropTargetConfig: TDragDropContext["updateDropTargetConfig"] = (
    id,
    newDropTargets
  ) => {
    const existingDropTargets = dropTargetsRef.current.get(id);

    if (existingDropTargets) {
      dropTargetsRef.current.set(id, { ...existingDropTargets, ...newDropTargets });
    }
  };

  const startDrag: TDragDropContext["startDrag"] = (
    sourceId,
    layoutItem,
    mouseX,
    mouseY,
    offsetX,
    offsetY,
    draggedNode
  ) => {
    isDraggingRef.current = true;

    setState(
      (prevState: TState): TState => ({
        ...prevState,
        activeDropTargetId: null,
        dragState: {
          draggedNode,
          layoutItem,
          mouseX,
          mouseY,
          offsetX,
          offsetY,
          sourceId,
        },
      })
    );

    previousTargetIdRef.current = null;
  };

  const updateDrag: TDragDropContext["updateDrag"] = (mouseX, mouseY) => {
    if (!state.dragState) return;

    const newDragState = {
      ...state.dragState,
      mouseX,
      mouseY,
    };

    const currentOverTargetId = findInnermostTarget(
      mouseX,
      mouseY,
      state.dragState.sourceId,
      state.dragState.layoutItem
    );

    if (currentOverTargetId !== previousTargetIdRef.current) {
      if (previousTargetIdRef.current) {
        const prevTarget = dropTargetsRef.current.get(previousTargetIdRef.current);

        if (prevTarget && prevTarget.type === "external" && prevTarget.onDragLeave) {
          prevTarget.onDragLeave(state.dragState.layoutItem);
        }
      }

      if (currentOverTargetId) {
        const currentTarget = dropTargetsRef.current.get(currentOverTargetId);

        if (currentTarget && currentTarget.type === "external" && currentTarget.onDragEnter) {
          currentTarget.onDragEnter(state.dragState.layoutItem, mouseX, mouseY);
        }
      }

      previousTargetIdRef.current = currentOverTargetId;
    } else if (currentOverTargetId) {
      const currentTarget = dropTargetsRef.current.get(currentOverTargetId);

      if (currentTarget && currentTarget.type === "external" && currentTarget.onDragOver) {
        currentTarget.onDragOver(state.dragState.layoutItem, mouseX, mouseY);
      }
    }

    setState(
      (prevState: TState): TState => ({
        ...prevState,
        activeDropTargetId: currentOverTargetId,
        dragState: newDragState,
      })
    );
  };

  const endDrag: TDragDropContext["endDrag"] = (droppedOnTargetId) => {
    const { dragState } = state;
    if (!dragState) return;

    // Handle drop on a target (grid, flex, or external)
    if (droppedOnTargetId && droppedOnTargetId !== dragState.sourceId) {
      const targetConfig = dropTargetsRef.current.get(droppedOnTargetId);

      if (targetConfig) {
        const acceptsDrop: boolean =
          typeof targetConfig.acceptsDrop === "function"
            ? targetConfig.acceptsDrop(dragState.layoutItem, dragState.sourceId)
            : targetConfig.acceptsDrop;

        if (acceptsDrop) {
          // Handle grid target - item removal is handled by ReactGridLayout
          if (targetConfig.type === "grid") {
            const sourceConfig = dropTargetsRef.current.get(dragState.sourceId);

            if (sourceConfig && sourceConfig.onItemRemoved) {
              sourceConfig.onItemRemoved(dragState.layoutItem.i);
            }
          }

          // Handle flex target - item removal is handled by ReactFlexLayout
          if (targetConfig.type === "flex") {
            const sourceConfig = dropTargetsRef.current.get(dragState.sourceId);

            if (sourceConfig && sourceConfig.onItemRemoved) {
              sourceConfig.onItemRemoved(dragState.layoutItem.i);
            }
          }

          // Handle external container target
          if (targetConfig.type === "external") {
            // Call external container's onDrop callback
            if (targetConfig.onDrop) {
              targetConfig.onDrop(dragState.layoutItem, dragState.mouseX, dragState.mouseY);
            }

            // Notify source (grid or flex) to remove item
            const sourceConfig = dropTargetsRef.current.get(dragState.sourceId);

            if (sourceConfig && sourceConfig.onItemRemoved) {
              sourceConfig.onItemRemoved(dragState.layoutItem.i);
            }
          }
        }
      }
    } else {
      // Dropped outside or back on source - trigger onDragLeave if needed
      if (previousTargetIdRef.current) {
        const prevTarget = dropTargetsRef.current.get(previousTargetIdRef.current);

        if (prevTarget && prevTarget.type === "external" && prevTarget.onDragLeave) {
          prevTarget.onDragLeave(dragState.layoutItem);
        }
      }
    }

    // Clear synchronous flag
    isDraggingRef.current = false;

    setState(
      (prevState: TState): TState => ({
        ...prevState,
        activeDropTargetId: null,
        dragState: null,
      })
    );

    previousTargetIdRef.current = null;
  };

  const getDropState: TDragDropContext["getDropState"] = (targetId) => {
    const { dragState, activeDropTargetId } = state;

    if (!dragState) {
      return { isSource: false, isActive: false, draggedItem: null };
    }

    return {
      draggedItem: dragState.layoutItem,
      isActive: activeDropTargetId === targetId,
      isSource: dragState.sourceId === targetId,
    };
  };

  return (
    <DragDropContext
      value={{
        dragState: state.dragState,
        dropTargets: dropTargetsRef.current,
        endDrag,
        findInnermostTarget,
        getDropState,
        isDragging,
        registerDropTarget,
        startDrag,
        transformItem,
        unregisterDropTarget,
        updateDrag,
        updateDropTargetConfig,
      }}
    >
      {children}
    </DragDropContext>
  );
};

export { DragDropProvider };

// export default class DragDropProvider extends React.Component<Props, State> {
// state: State = {
//   dragState: null,
//   activeDropTargetId: null,
// };
// dropTargets: Map<string, DropTargetConfig> = new Map();
// Track previous mouse-over state for external containers
// previousOverTargetId: ?string = null;
// Synchronous flag to track if a drag is in progress (for nested container support)
// This is set immediately in startDrag before setState, allowing nested items
// to detect when a parent is already dragging and prevent duplicate drags
// isDraggingSync: boolean = false;
// registerDropTarget = (
//   id: string,
//   element: HTMLElement,
//   type: DropTargetType,
//   config: $Shape<DropTargetConfig>
// ): void => {
//   this.dropTargets.set(id, {
//     id,
//     element,
//     type,
//     ...config,
//   });
// };
// unregisterDropTarget = (id: string): void => {
//   this.dropTargets.delete(id);
// };
/**
 * Default transform: preserves physical size when moving items between different layouts
 */
// defaultTransformItem = (
//   item: LayoutItem,
//   sourceConfig: DropTargetConfig,
//   targetConfig: DropTargetConfig
// ): LayoutItem => {
//   const sourceType = sourceConfig.type;
//   const targetType = targetConfig.type;
//   // Grid -> Grid transformation
//   if (sourceType === "grid" && targetType === "grid") {
//     return this.transformGridToGrid(item, sourceConfig, targetConfig);
//   }
//   // Grid -> Flex transformation
//   if (sourceType === "grid" && targetType === "flex") {
//     return this.transformGridToFlex(item, sourceConfig, targetConfig);
//   }
//   // Flex -> Grid transformation
//   if (sourceType === "flex" && targetType === "grid") {
//     return this.transformFlexToGrid(item, sourceConfig, targetConfig);
//   }
//   // Flex -> Flex transformation
//   if (sourceType === "flex" && targetType === "flex") {
//     return this.transformFlexToFlex(item, sourceConfig, targetConfig);
//   }
//   // No transformation for other combinations (e.g., to external containers)
//   return item;
// };
// transformGridToGrid = (
//   item: LayoutItem,
//   sourceConfig: DropTargetConfig,
//   targetConfig: DropTargetConfig
// ): LayoutItem => {
//   if (
//     sourceConfig.cols === targetConfig.cols &&
//     sourceConfig.rowHeight === targetConfig.rowHeight &&
//     sourceConfig.containerWidth === targetConfig.containerWidth
//   ) {
//     return item;
//   }
//   const physicalW = (item.w / sourceConfig.cols) * sourceConfig.containerWidth;
//   const physicalH = item.h * sourceConfig.rowHeight;
//   let w = Math.round((physicalW / targetConfig.containerWidth) * targetConfig.cols);
//   let h = Math.round(physicalH / targetConfig.rowHeight);
//   w = Math.max(1, w);
//   h = Math.max(1, h);
//   if (item.minW !== undefined) w = Math.max(item.minW, w);
//   if (item.maxW !== undefined) w = Math.min(item.maxW, w);
//   if (item.minH !== undefined) h = Math.max(item.minH, h);
//   if (item.maxH !== undefined) h = Math.min(item.maxH, h);
//   w = Math.min(w, targetConfig.cols);
//   return { ...item, w, h };
// };
/**
 * Helper: Convert grid constraints (minW, maxW, minH, maxH) to flex constraints (minWidth, maxWidth, etc)
 */
// convertGridConstraintsToFlex = (
//   item: LayoutItem,
//   cols: number,
//   containerWidth: number,
//   rowHeight: number
// ): $Shape<LayoutItem> => {
//   return {
//     minWidth: item.minW !== undefined ? (item.minW / cols) * containerWidth : undefined,
//     maxWidth: item.maxW !== undefined ? (item.maxW / cols) * containerWidth : undefined,
//     minHeight: item.minH !== undefined ? item.minH * rowHeight : undefined,
//     maxHeight: item.maxH !== undefined ? item.maxH * rowHeight : undefined,
//   };
// };
/**
 * Helper: Convert flex constraints (minWidth, maxWidth, etc) to grid constraints (minW, maxW, etc)
 */
// convertFlexConstraintsToGrid = (
//   item: LayoutItem,
//   cols: number,
//   containerWidth: number,
//   rowHeight: number
// ): $Shape<LayoutItem> => {
//   return {
//     minW:
//       item.minWidth !== undefined
//         ? Math.max(1, Math.round((item.minWidth / containerWidth) * cols))
//         : undefined,
//     maxW:
//       item.maxWidth !== undefined
//         ? Math.round((item.maxWidth / containerWidth) * cols)
//         : undefined,
//     minH:
//       item.minHeight !== undefined
//         ? Math.max(1, Math.round(item.minHeight / rowHeight))
//         : undefined,
//     maxH: item.maxHeight !== undefined ? Math.round(item.maxHeight / rowHeight) : undefined,
//   };
// };
// transformGridToFlex = (
//   item: LayoutItem,
//   sourceConfig: DropTargetConfig,
//   targetConfig: DropTargetConfig
// ): LayoutItem => {
//   // Validate and get config with defaults
//   if (!sourceConfig.containerWidth || !sourceConfig.cols || !sourceConfig.rowHeight) {
//     console.warn(
//       "DragDropProvider: Missing source grid config for grid-to-flex transformation. Using defaults."
//     );
//   }
//   const containerWidth = sourceConfig.containerWidth || 1200;
//   const cols = sourceConfig.cols || 12;
//   const rowHeight = sourceConfig.rowHeight || 30;
//   // Convert grid dimensions to physical pixels
//   const physicalWidth = (item.w / cols) * containerWidth;
//   const physicalHeight = item.h * rowHeight;
//   return {
//     i: item.i,
//     order: 0,
//     grow: 0,
//     shrink: 1,
//     width: physicalWidth,
//     height: physicalHeight,
//     ...this.convertGridConstraintsToFlex(item, cols, containerWidth, rowHeight),
//   };
// };
// transformFlexToGrid = (
//   item: LayoutItem,
//   sourceConfig: DropTargetConfig,
//   targetConfig: DropTargetConfig
// ): LayoutItem => {
//   // Validate and get config with defaults
//   if (!targetConfig.containerWidth || !targetConfig.cols || !targetConfig.rowHeight) {
//     console.warn(
//       "DragDropProvider: Missing target grid config for flex-to-grid transformation. Using defaults."
//     );
//   }
//   const containerWidth = targetConfig.containerWidth || 1200;
//   const cols = targetConfig.cols || 12;
//   const rowHeight = targetConfig.rowHeight || 30;
//   // Use actual measured dimensions with sensible defaults
//   const defaultWidth = (2 / cols) * containerWidth;
//   const defaultHeight = 2 * rowHeight;
//   const physicalW = item.width || defaultWidth;
//   const physicalH = item.height || defaultHeight;
//   // Convert to grid units
//   let w = Math.max(1, Math.round((physicalW / containerWidth) * cols));
//   let h = Math.max(1, Math.round(physicalH / rowHeight));
//   // Get converted constraints
//   const constraints = this.convertFlexConstraintsToGrid(item, cols, containerWidth, rowHeight);
//   // Apply constraints to w and h
//   if (constraints.minW !== undefined) w = Math.max(w, constraints.minW);
//   if (constraints.maxW !== undefined) w = Math.min(w, constraints.maxW);
//   if (constraints.minH !== undefined) h = Math.max(h, constraints.minH);
//   if (constraints.maxH !== undefined) h = Math.min(h, constraints.maxH);
//   w = Math.min(w, cols);
//   return {
//     i: item.i,
//     w,
//     h,
//     x: 0,
//     y: 0,
//     ...constraints,
//   };
// };
// transformFlexToFlex = (
//   item: LayoutItem,
//   sourceConfig: DropTargetConfig,
//   targetConfig: DropTargetConfig
// ): LayoutItem => {
//   return {
//     i: item.i,
//     grow: item.grow || 0,
//     shrink: item.shrink !== undefined ? item.shrink : 1,
//     order: 0,
//     alignSelf: item.alignSelf,
//     minWidth: item.minWidth,
//     maxWidth: item.maxWidth,
//     minHeight: item.minHeight,
//     maxHeight: item.maxHeight,
//   };
// };
// render(): ReactNode {
// }
// }
