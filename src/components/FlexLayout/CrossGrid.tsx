import React, { useContext, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import clsx from "clsx";
import { deepEqual } from "fast-equals";

import { DragDropContext } from "./DragDropContext";
import {
  FlexItem,
  type TFlexChildElement,
  type TFlexDragEvent,
  type TFlexLayoutItem,
} from "./FlexItem";
import {
  childrenEqual,
  synchronizeFlexLayoutWithChildren,
  getFlexLayoutItem,
  noop,
} from "./flexUtils";

import type { TProps, TState } from "./CrossGrid.types";

const layoutClassName: string = "react-flex-layout";
const transitionResetDelayMs: number = 50;

const CrossGrid: React.FC<TProps> = (props) => {
  const {
    alignItems = "stretch",
    children,
    className = "",
    crossGridAcceptsDrop = true,
    direction = "row",
    draggableCancel = "",
    draggableHandle = "",
    enableCrossGridDrag = false,
    gap = 0,
    id,
    isBounded = false,
    isDraggable = true,
    justifyContent = "flex-start",
    layoutItems: layoutItemsProp = [],
    onDrag = noop,
    onDragStart = noop,
    onDragStop = noop,
    onLayoutChange = noop,
    renderDroppingItem,
    style = {},
    transformScale = 1,
    useCSSTransforms = true,
  } = props;

  const flexRef = useRef<HTMLDivElement>(null);
  const itemBoundsRef = useRef<Map<string, DOMRect>>(new Map());
  const originalOrderRef = useRef<string[]>([]);
  const transitionTimeoutRef = useRef<NodeJS.Timeout>(null);
  const pendingExternalMousePositionRef = useRef<{ mouseX: number; mouseY: number }>(null);
  const currentDragMousePositionRef = useRef<{ mouseX: number; mouseY: number; draggedId: string }>(
    null
  );
  const resizeObserverRef = useRef<ResizeObserver>(null);
  const savedBoundsBeforeCollapseRef = useRef<{
    itemBounds: Map<string, DOMRect>;
    originalOrder: string[];
  }>(null);
  const resizeRafIdRef = useRef<number>(null);
  const collectedContainerBoundsRef = useRef<DOMRect>(null);
  const prevLayoutItemsRef = useRef<TFlexLayoutItem[]>([]);
  const prevActiveDragRef = useRef<TFlexLayoutItem | null>(null);
  const isFirstConfigSyncRef = useRef(true);

  const dragDropContext = useContext(DragDropContext);
  const [state, setState] = useState<TState>({
    activeDrag: null,
    children: [],
    currentOrder: null,
    disableTransitions: false,
    hiddenDragItem: null,
    insertionIndicator: null,
    isDropActive: false,
    isDropSource: false,
    layoutItems: synchronizeFlexLayoutWithChildren(layoutItemsProp, children),
    isMounted: false,
    oldDragItem: null,
    oldLayoutItems: null,
    transforms: new Map(),
  });
  const {
    activeDrag,
    currentOrder,
    disableTransitions,
    hiddenDragItem,
    insertionIndicator: insertionIndicatorState,
    isDropActive,
    isDropSource,
    layoutItems,
    oldDragItem,
    oldLayoutItems,
    transforms,
  } = state;

  // Sync internal layoutItems with the `layoutItems`/`children` props (getDerivedStateFromProps
  // replacement). Skipped while a drag is active so an external prop update doesn't yank the
  // layout out from under an in-progress drag.
  const prevLayoutItemsPropRef = useRef(layoutItemsProp);
  const prevChildrenPropRef = useRef(children);

  if (!activeDrag) {
    const layoutItemsPropChanged = !deepEqual(layoutItemsProp, prevLayoutItemsPropRef.current);
    const childrenChanged = !childrenEqual(children, prevChildrenPropRef.current);

    if (layoutItemsPropChanged || childrenChanged) {
      const newLayoutBase = layoutItemsPropChanged ? layoutItemsProp : layoutItems;
      const newLayoutItems = synchronizeFlexLayoutWithChildren(newLayoutBase, children);

      prevLayoutItemsPropRef.current = layoutItemsProp;
      prevChildrenPropRef.current = children;

      setState((prev) => ({ ...prev, layoutItems: newLayoutItems, children }));
    }
  }

  const getContainerHeight = (): number => {
    if (flexRef.current) return flexRef.current.clientHeight;
    return 0;
  };

  const getAcceptsDrop = (): boolean | ((item: TFlexLayoutItem, sourceId: string) => boolean) => {
    return crossGridAcceptsDrop === false ? false : crossGridAcceptsDrop || true;
  };

  const isMouseOverContainer = (mouseX: number, mouseY: number): boolean => {
    if (!flexRef.current) return false;
    const rect = flexRef.current.getBoundingClientRect();
    return (
      mouseX >= rect.left && mouseX <= rect.right && mouseY >= rect.top && mouseY <= rect.bottom
    );
  };

  const renumberOrders = (items: TFlexLayoutItem[]): TFlexLayoutItem[] => {
    const isReversed = direction === "row-reverse" || direction === "column-reverse";

    return items.map((item, index) => {
      const orderValue = isReversed ? items.length - 1 - index : index;
      return { ...item, order: orderValue };
    });
  };

  const findItemAtPosition = (mouseX: number, mouseY: number): string | null => {
    const isHorizontal = direction === "row" || direction === "row-reverse";
    const halfGap = gap / 2;
    let closestItemId: string | null = null;
    let closestDistance = Infinity;

    for (const [itemId, rect] of itemBoundsRef.current.entries()) {
      if (itemId.startsWith("__external__")) continue;

      const left = rect.left - (isHorizontal ? halfGap : 0);
      const right = rect.right + (isHorizontal ? halfGap : 0);
      const top = rect.top - (isHorizontal ? 0 : halfGap);
      const bottom = rect.bottom + (isHorizontal ? 0 : halfGap);

      const isColliding = isHorizontal
        ? mouseX >= left && mouseX <= right
        : mouseY >= top && mouseY <= bottom;

      if (isColliding) {
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distance = isHorizontal ? Math.abs(mouseX - centerX) : Math.abs(mouseY - centerY);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestItemId = itemId;
        }
      }
    }

    return closestItemId;
  };

  const clearDropState = (): Partial<TState> => ({
    isDropActive: false,
    isDropSource: false,
    hiddenDragItem: null,
    insertionIndicator: null,
  });

  const clearDragState = (): Partial<TState> => {
    savedBoundsBeforeCollapseRef.current = null;

    return {
      activeDrag: null,
      oldLayoutItems: null,
      oldDragItem: null,
      currentOrder: null,
      transforms: new Map(),
    };
  };

  const onLayoutMaybeChanged = (
    newLayoutItems: TFlexLayoutItem[],
    previousLayoutItems: TFlexLayoutItem[]
  ): void => {
    if (!deepEqual(previousLayoutItems, newLayoutItems)) {
      onLayoutChange(newLayoutItems);
    }
  };

  const onItemRemovedFromFlex = (itemId: string): void => {
    const newLayoutItems = layoutItems.filter((l) => l.i !== itemId);
    setState((prev) => ({ ...prev, layoutItems: newLayoutItems, ...clearDragState() }));
    onLayoutChange(newLayoutItems);
  };

  const collectItemBounds = (): void => {
    if (!flexRef.current) return;

    itemBoundsRef.current.clear();
    originalOrderRef.current = [];
    collectedContainerBoundsRef.current = flexRef.current.getBoundingClientRect();

    const items = flexRef.current.querySelectorAll<HTMLElement>(
      ".react-flex-item:not(.react-flex-placeholder)"
    );

    const itemsWithBounds: { id: string; rect: DOMRect }[] = [];
    items.forEach((item) => {
      const itemId = item.getAttribute("data-rgl-item-id");
      if (itemId) {
        itemsWithBounds.push({ id: itemId, rect: item.getBoundingClientRect() });
      }
    });

    const layoutMap = new Map(layoutItems.map((item) => [item.i, item]));

    itemsWithBounds.sort((a, b) => {
      const orderA = layoutMap.get(a.id)?.order ?? 0;
      const orderB = layoutMap.get(b.id)?.order ?? 0;
      return orderA - orderB;
    });

    itemsWithBounds.forEach(({ id: itemId, rect }) => {
      itemBoundsRef.current.set(itemId, rect);
      originalOrderRef.current.push(itemId);
    });
  };

  const updateItemSizes = (): void => {
    if (!flexRef.current || itemBoundsRef.current.size === 0) return;

    const items = flexRef.current.querySelectorAll<HTMLElement>(
      ".react-flex-item:not(.react-flex-placeholder)"
    );

    items.forEach((item) => {
      const itemId = item.getAttribute("data-rgl-item-id");
      if (!itemId || itemId.startsWith("__external__")) return;

      const existingBounds = itemBoundsRef.current.get(itemId);
      if (!existingBounds) return;

      const updatedBounds = new DOMRect(
        existingBounds.x,
        existingBounds.y,
        item.offsetWidth,
        item.offsetHeight
      );

      itemBoundsRef.current.set(itemId, updatedBounds);
    });
  };

  const calculateNewOrder = (
    draggedId: string,
    mouseX: number,
    mouseY: number
  ): string[] | null => {
    const isHorizontal = direction === "row" || direction === "row-reverse";
    const halfGap = gap / 2;

    const hoveredItemId = findItemAtPosition(mouseX, mouseY);

    if (hoveredItemId) {
      const targetIndex = originalOrderRef.current.indexOf(hoveredItemId);
      const draggedIndex = originalOrderRef.current.indexOf(draggedId);

      if (targetIndex === draggedIndex) {
        return originalOrderRef.current;
      }

      const newOrder = [...originalOrderRef.current];
      newOrder.splice(draggedIndex, 1);
      newOrder.splice(targetIndex, 0, draggedId);
      return newOrder;
    }

    const realItems = originalOrderRef.current.filter(
      (itemId) => !itemId.startsWith("__external__") && itemId !== draggedId
    );

    if (realItems.length > 0) {
      const [firstId] = realItems;
      const lastId = realItems[realItems.length - 1];
      const firstRect = itemBoundsRef.current.get(firstId);
      const lastRect = itemBoundsRef.current.get(lastId);

      if (firstRect && lastRect) {
        const firstBound = isHorizontal ? firstRect.left - halfGap : firstRect.top - halfGap;
        const lastBound = isHorizontal ? lastRect.right + halfGap : lastRect.bottom + halfGap;
        const cursorPos = isHorizontal ? mouseX : mouseY;

        if (cursorPos < firstBound) {
          const newOrder = [...originalOrderRef.current];
          const draggedIndex = newOrder.indexOf(draggedId);
          newOrder.splice(draggedIndex, 1);
          newOrder.unshift(draggedId);
          return newOrder;
        }
        if (cursorPos > lastBound) {
          const newOrder = [...originalOrderRef.current];
          const draggedIndex = newOrder.indexOf(draggedId);
          newOrder.splice(draggedIndex, 1);
          const lastRealIndex = newOrder.indexOf(lastId);
          newOrder.splice(lastRealIndex + 1, 0, draggedId);
          return newOrder;
        }
      }
    }

    return null;
  };

  const calculateTransforms = (
    draggedId: string,
    newOrder: string[],
    draggedRect: DOMRect
  ): Map<string, { x: number; y: number }> => {
    const transformsMap = new Map<string, { x: number; y: number }>();
    const isHorizontal = direction === "row" || direction === "row-reverse";
    const isReversed = direction === "row-reverse" || direction === "column-reverse";
    const draggedSize = (isHorizontal ? draggedRect.width : draggedRect.height) + gap;
    const directionMultiplier = isReversed ? -1 : 1;

    const oldDraggedIndex = originalOrderRef.current.indexOf(draggedId);
    const newDraggedIndex = newOrder.indexOf(draggedId);

    originalOrderRef.current.forEach((itemId, oldIndex) => {
      if (itemId === draggedId) return;

      const newIndex = newOrder.indexOf(itemId);
      const indexDiff = newIndex - oldIndex;

      if (indexDiff !== 0) {
        const offset = (indexDiff < 0 ? -1 : 1) * draggedSize * directionMultiplier;
        transformsMap.set(itemId, isHorizontal ? { x: offset, y: 0 } : { x: 0, y: offset });
      } else {
        transformsMap.set(itemId, { x: 0, y: 0 });
      }
    });

    if (oldDraggedIndex !== -1 && newDraggedIndex !== -1) {
      const draggedBounds = itemBoundsRef.current.get(draggedId);

      if (draggedBounds) {
        let gapPosition = 0;

        if (newDraggedIndex > 0) {
          const prevItemId = newOrder[newDraggedIndex - 1];
          const prevItemBounds = itemBoundsRef.current.get(prevItemId);
          const prevItemTransform = transformsMap.get(prevItemId) || { x: 0, y: 0 };

          if (prevItemBounds) {
            const prevPos = isHorizontal ? prevItemBounds.x : prevItemBounds.y;
            const prevSize = isHorizontal ? prevItemBounds.width : prevItemBounds.height;
            const prevOffset = isHorizontal ? prevItemTransform.x : prevItemTransform.y;

            gapPosition = prevPos + prevOffset + prevSize + gap;
          }
        } else {
          const [firstItemId] = originalOrderRef.current;
          const firstItemBounds = itemBoundsRef.current.get(firstItemId);
          if (firstItemBounds) {
            gapPosition = isHorizontal ? firstItemBounds.x : firstItemBounds.y;
          }
        }

        const placeholderPos = isHorizontal ? draggedBounds.x : draggedBounds.y;
        const offset = gapPosition - placeholderPos;

        transformsMap.set(
          "__placeholder__",
          isHorizontal ? { x: offset, y: 0 } : { x: 0, y: offset }
        );
      } else {
        transformsMap.set("__placeholder__", { x: 0, y: 0 });
      }
    } else {
      transformsMap.set("__placeholder__", { x: 0, y: 0 });
    }

    if (draggedId.startsWith("__external__")) {
      const placeholderTransform = transformsMap.get("__placeholder__");
      if (placeholderTransform) {
        transformsMap.set(draggedId, placeholderTransform);
      }
    }

    return transformsMap;
  };

  const calculateInitialOrderForExternalItem = (mouseX: number, mouseY: number): number => {
    const realItems = originalOrderRef.current.filter(
      (itemId) => !itemId.startsWith("__external__")
    );

    if (realItems.length === 0) return 0;

    const hoveredItemId = findItemAtPosition(mouseX, mouseY);

    if (hoveredItemId) {
      return originalOrderRef.current.indexOf(hoveredItemId);
    }

    const isHorizontal = direction === "row" || direction === "row-reverse";
    const halfGap = gap / 2;

    const [firstId] = realItems;
    const lastId = realItems[realItems.length - 1];
    const firstRect = itemBoundsRef.current.get(firstId);
    const lastRect = itemBoundsRef.current.get(lastId);

    if (firstRect && lastRect) {
      const firstBound = isHorizontal ? firstRect.left - halfGap : firstRect.top - halfGap;
      const lastBound = isHorizontal ? lastRect.right + halfGap : lastRect.bottom + halfGap;
      const cursorPos = isHorizontal ? mouseX : mouseY;

      if (cursorPos < firstBound) return 0;
      if (cursorPos > lastBound) return originalOrderRef.current.indexOf(lastId) + 1;
    }

    return originalOrderRef.current.indexOf(lastId) + 1;
  };

  const scheduleReEnableTransitions = (): void => {
    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
    }

    transitionTimeoutRef.current = setTimeout((): void => {
      setState((prevState: TState): TState => ({ ...prevState, disableTransitions: false }));
    }, transitionResetDelayMs);
  };

  const addExternalItemToLayout = (
    transformedItem: TFlexLayoutItem,
    mouseX: number,
    mouseY: number
  ): void => {
    const oldLayoutItemsSnapshot =
      oldLayoutItems || layoutItems.filter((item) => !item.i.startsWith("__external__"));

    const externalId = `__external__${transformedItem.i}`;

    const externalItem: TFlexLayoutItem = {
      i: externalId,
      order: layoutItems.length,
      flexGrow: transformedItem.flexGrow !== undefined ? transformedItem.flexGrow : 0,
      flexShrink: transformedItem.flexShrink !== undefined ? transformedItem.flexShrink : 1,
      minWidth: transformedItem.minWidth,
      maxWidth: transformedItem.maxWidth,
      minHeight: transformedItem.minHeight,
      maxHeight: transformedItem.maxHeight,
      placeholder: true,
    };

    const newLayoutItems = [...layoutItems, externalItem];

    pendingExternalMousePositionRef.current = { mouseX, mouseY };

    setState((prev) => ({
      ...prev,
      layoutItems: newLayoutItems,
      activeDrag: externalItem,
      oldLayoutItems: oldLayoutItemsSnapshot,
      isDropActive: true,
      disableTransitions: false,
    }));
  };

  const updateExternalItemPosition = (externalId: string, mouseX: number, mouseY: number): void => {
    updateItemSizes();

    if (itemBoundsRef.current.size === 0) return;

    const draggedRect = itemBoundsRef.current.get(externalId);
    if (!draggedRect) return;

    const newOrder = calculateNewOrder(externalId, mouseX, mouseY);

    if (!newOrder) return;

    const currentOrderStr = currentOrder?.join(",");
    const newOrderStr = newOrder.join(",");
    if (currentOrderStr === newOrderStr) return;

    const newTransforms = calculateTransforms(externalId, newOrder, draggedRect);

    setState((prev) => ({ ...prev, transforms: new Map(newTransforms), currentOrder: newOrder }));
  };

  const clearExternalDragState = (): void => {
    if (!insertionIndicatorState && !activeDrag?.i.startsWith("__external__")) return;

    if (activeDrag?.i.startsWith("__external__")) {
      itemBoundsRef.current.delete(activeDrag.i);
    }
    pendingExternalMousePositionRef.current = null;

    setState((prev) => ({
      ...prev,
      ...clearDragState(),
      layoutItems: prev.oldLayoutItems || prev.layoutItems,
      isDropActive: false,
      insertionIndicator: null,
      disableTransitions: true,
    }));

    collectItemBounds();
    scheduleReEnableTransitions();
  };

  const handleExternalDrag = (): void => {
    if (!enableCrossGridDrag || !dragDropContext || !flexRef.current) return;

    const { dragState } = dragDropContext;

    if (!dragState || dragState.sourceId === id) {
      clearExternalDragState();
      return;
    }

    const accepts =
      typeof crossGridAcceptsDrop === "function"
        ? crossGridAcceptsDrop(dragState.layoutItem, dragState.sourceId)
        : crossGridAcceptsDrop !== false;

    if (!accepts || !isMouseOverContainer(dragState.mouseX, dragState.mouseY)) {
      clearExternalDragState();
      return;
    }

    if (dragDropContext.findInnermostTarget) {
      const innermostTargetId = dragDropContext.findInnermostTarget(
        dragState.mouseX,
        dragState.mouseY,
        dragState.sourceId,
        dragState.layoutItem
      );
      if (innermostTargetId !== id) {
        clearExternalDragState();
        return;
      }
    }

    const transformedItem = dragState.layoutItem;
    const externalId = `__external__${transformedItem.i}`;
    const alreadyAdded = layoutItems.some((item) => item.i === externalId);

    if (!alreadyAdded) {
      addExternalItemToLayout(transformedItem, dragState.mouseX, dragState.mouseY);
    } else {
      updateExternalItemPosition(externalId, dragState.mouseX, dragState.mouseY);
    }
  };

  const handleExternalDrop = (): void => {
    if (!activeDrag || !activeDrag.i.startsWith("__external__")) return;

    const placeholder = activeDrag;
    const originalId = placeholder.i.replace("__external__", "");

    let newLayoutItems = layoutItems.filter((item) => !item.i.startsWith("__external__"));

    const newItem: TFlexLayoutItem = {
      ...placeholder,
      i: originalId,
      placeholder: false,
    };

    newLayoutItems = [...newLayoutItems, newItem];

    if (currentOrder && currentOrder.length > 0) {
      const isReversed = direction === "row-reverse" || direction === "column-reverse";
      const orderMap = new Map<string, number>();

      currentOrder.forEach((itemId, index) => {
        const finalId = itemId === placeholder.i ? originalId : itemId;
        const orderValue = isReversed ? currentOrder.length - 1 - index : index;
        orderMap.set(finalId, orderValue);
      });

      newLayoutItems = newLayoutItems.map((item) => {
        const newOrder = orderMap.get(item.i);
        if (newOrder !== undefined && newOrder !== item.order) {
          return { ...item, order: newOrder };
        }
        return item;
      });
    } else {
      newLayoutItems = renumberOrders(newLayoutItems);
    }

    setState((prev) => ({
      ...prev,
      activeDrag: null,
      layoutItems: newLayoutItems,
      oldLayoutItems: null,
      transforms: new Map(),
      currentOrder: null,
      disableTransitions: true,
      ...clearDropState(),
    }));

    scheduleReEnableTransitions();
  };

  const updatePlaceholderPosition = (itemId: string, mouseX: number, mouseY: number): void => {
    const l = getFlexLayoutItem(layoutItems, itemId);
    if (!l || itemBoundsRef.current.size === 0) return;

    let shouldCollapseItem = false;
    if (enableCrossGridDrag && dragDropContext?.dragState && oldDragItem) {
      const { dragState } = dragDropContext;
      if (dragState.sourceId === id && dragDropContext.findInnermostTarget) {
        const innermostTargetId = dragDropContext.findInnermostTarget(
          dragState.mouseX,
          dragState.mouseY,
          id,
          dragState.layoutItem
        );
        shouldCollapseItem = innermostTargetId !== null;
      }
    }

    if (shouldCollapseItem) {
      flushSync(() => {
        setState((prev) => ({
          ...prev,
          activeDrag: prev.activeDrag ? { ...prev.activeDrag, isHidden: true } : prev.activeDrag,
          hiddenDragItem: itemId,
          isDropSource: true,
          isDropActive: false,
          transforms: new Map(),
          currentOrder: null,
          disableTransitions: true,
        }));
      });
      return;
    }

    if (savedBoundsBeforeCollapseRef.current) {
      itemBoundsRef.current = new Map(savedBoundsBeforeCollapseRef.current.itemBounds);
      originalOrderRef.current = [...savedBoundsBeforeCollapseRef.current.originalOrder];
    }

    updateItemSizes();

    const draggedBounds = itemBoundsRef.current.get(itemId);
    if (!draggedBounds) return;

    const draggedRect = new DOMRect(
      draggedBounds.left,
      draggedBounds.top,
      draggedBounds.width,
      draggedBounds.height
    );

    let newOrder = calculateNewOrder(itemId, mouseX, mouseY);

    if (!newOrder) {
      newOrder = currentOrder || originalOrderRef.current;
    }

    const newTransforms = calculateTransforms(itemId, newOrder, draggedRect);

    const isSourceFlex = Boolean(
      enableCrossGridDrag && dragDropContext?.dragState && dragDropContext.dragState.sourceId === id
    );

    flushSync(() => {
      setState((prev) => ({
        ...prev,
        transforms: new Map(newTransforms),
        currentOrder: newOrder,
        activeDrag: prev.activeDrag ? { ...prev.activeDrag, isHidden: false } : prev.activeDrag,
        hiddenDragItem: null,
        isDropSource: isSourceFlex,
        isDropActive: isSourceFlex,
      }));
    });
  };

  const handleItemDragStart = (itemId: string, _order: number, eventData: TFlexDragEvent): void => {
    const l = getFlexLayoutItem(layoutItems, itemId);
    if (!l) return;

    collectItemBounds();

    const placeholder: TFlexLayoutItem = { ...l, placeholder: true };

    setState((prev) => ({
      ...prev,
      transforms: new Map(),
      currentOrder: null,
      oldLayoutItems: prev.layoutItems,
      oldDragItem: l,
      activeDrag: placeholder,
    }));

    onDragStart(layoutItems, l, l, null, eventData.event as MouseEvent, eventData.node);
  };

  const handleItemDrag = (itemId: string, _order: number, eventData: TFlexDragEvent): void => {
    const l = getFlexLayoutItem(layoutItems, itemId);
    if (!l) return;

    const { event, node, newPosition } = eventData;
    const mouseEvent = event as MouseEvent;

    if (mouseEvent) {
      currentDragMousePositionRef.current = {
        mouseX: mouseEvent.clientX,
        mouseY: mouseEvent.clientY,
        draggedId: itemId,
      };
    }

    let shouldCollapseItem = false;
    if (enableCrossGridDrag && dragDropContext?.dragState && oldDragItem) {
      const { dragState } = dragDropContext;
      if (dragState.sourceId === id && dragDropContext.findInnermostTarget) {
        const innermostTargetId = dragDropContext.findInnermostTarget(
          dragState.mouseX,
          dragState.mouseY,
          id,
          dragState.layoutItem
        );
        shouldCollapseItem = innermostTargetId !== null;
      }
    }

    if (shouldCollapseItem) {
      if (!activeDrag?.isHidden) {
        savedBoundsBeforeCollapseRef.current = {
          itemBounds: new Map(itemBoundsRef.current),
          originalOrder: [...originalOrderRef.current],
        };
      }

      flushSync(() => {
        setState((prev) => ({
          ...prev,
          activeDrag: prev.activeDrag ? { ...prev.activeDrag, isHidden: true } : prev.activeDrag,
          hiddenDragItem: itemId,
          isDropSource: true,
          isDropActive: false,
          transforms: new Map(),
          currentOrder: null,
          disableTransitions: true,
        }));
      });

      onDrag(layoutItems, l, l, null, mouseEvent, node);
      return;
    }

    if (savedBoundsBeforeCollapseRef.current) {
      itemBoundsRef.current = new Map(savedBoundsBeforeCollapseRef.current.itemBounds);
      originalOrderRef.current = [...savedBoundsBeforeCollapseRef.current.originalOrder];
    }

    if (itemBoundsRef.current.size > 0 && newPosition && mouseEvent) {
      updateItemSizes();

      const draggedRect = new DOMRect(
        newPosition.left,
        newPosition.top,
        newPosition.width,
        newPosition.height
      );

      let newOrder = calculateNewOrder(itemId, mouseEvent.clientX, mouseEvent.clientY);

      if (!newOrder) {
        newOrder = currentOrder || originalOrderRef.current;
      }

      const newTransforms = calculateTransforms(itemId, newOrder, draggedRect);

      const isSourceFlex = Boolean(
        enableCrossGridDrag &&
        dragDropContext?.dragState &&
        dragDropContext.dragState.sourceId === id
      );

      flushSync(() => {
        setState((prev) => ({
          ...prev,
          transforms: new Map(newTransforms),
          currentOrder: newOrder,
          activeDrag: prev.activeDrag ? { ...prev.activeDrag, isHidden: false } : prev.activeDrag,
          hiddenDragItem: null,
          isDropSource: isSourceFlex,
          isDropActive: isSourceFlex,
        }));
      });
    }

    onDrag(layoutItems, l, l, null, mouseEvent, node);
  };

  const handleItemDragStop = (itemId: string, _order: number, eventData: TFlexDragEvent): void => {
    const l = getFlexLayoutItem(layoutItems, itemId);
    if (!l) return;

    const { event, node } = eventData;
    const mouseEvent = event as MouseEvent;

    let newLayoutItems = layoutItems;
    if (currentOrder && currentOrder.length > 0) {
      const isReversed = direction === "row-reverse" || direction === "column-reverse";
      const orderMap = new Map<string, number>();

      currentOrder.forEach((orderedId, index) => {
        const orderValue = isReversed ? currentOrder.length - 1 - index : index;
        orderMap.set(orderedId, orderValue);
      });

      newLayoutItems = layoutItems.map((item) => {
        const newOrder = orderMap.get(item.i);
        if (newOrder !== undefined && newOrder !== item.order) {
          return { ...item, order: newOrder };
        }
        return item;
      });
    }

    setState((prev) => ({
      ...prev,
      ...clearDragState(),
      layoutItems: newLayoutItems,
      disableTransitions: true,
      ...clearDropState(),
    }));

    scheduleReEnableTransitions();
    currentDragMousePositionRef.current = null;

    onLayoutMaybeChanged(newLayoutItems, oldLayoutItems || layoutItems);

    onDragStop(newLayoutItems, l, l, null, mouseEvent, node);
  };

  const processFlexItem = (
    child: TFlexChildElement,
    isItemDraggable: boolean
  ): React.ReactElement | null => {
    if (!child || !child.key) return null;

    const l = getFlexLayoutItem(layoutItems, `${child.key}`);
    if (!l) return null;

    const draggable =
      typeof l.isDraggable === "boolean" ? l.isDraggable : !l.isStatic && isItemDraggable;

    const isExternalPlaceholder = l.i.startsWith("__external__");

    const transform = isExternalPlaceholder
      ? { x: 0, y: 0 }
      : transforms.get(l.i) || { x: 0, y: 0 };

    const placeholderTransform = transforms.get("__placeholder__") || { x: 0, y: 0 };
    const hidePlaceholder = Boolean(activeDrag?.isHidden && l.i === activeDrag.i);
    const hidden = hiddenDragItem === l.i;

    return (
      <FlexItem
        key={child.key}
        cancelSelector={draggableCancel}
        direction={direction}
        disableTransitions={isExternalPlaceholder}
        flexGrow={l.flexGrow}
        flexShrink={l.flexShrink}
        handleSelector={draggableHandle}
        i={l.i}
        isBounded={isBounded}
        isDraggable={draggable && !isExternalPlaceholder}
        isStatic={l.isStatic || isExternalPlaceholder}
        maxHeight={l.maxHeight}
        maxWidth={l.maxWidth}
        minHeight={l.minHeight}
        minWidth={l.minWidth}
        order={l.order}
        scale={transformScale}
        useCSSTransforms={useCSSTransforms}
        className={child.props.className}
        style={child.props.style}
        transformOffset={transform}
        placeholderTransform={placeholderTransform}
        hidePlaceholder={hidePlaceholder}
        isExternalPlaceholder={isExternalPlaceholder}
        flexId={id}
        enableCrossGridDrag={enableCrossGridDrag}
        dragDropContext={dragDropContext}
        isHidden={hidden}
        onDragStart={handleItemDragStart}
        onDrag={handleItemDrag}
        onDragStop={handleItemDragStop}
      >
        {child}
      </FlexItem>
    );
  };

  const renderExternalItem = (): React.ReactElement | null => {
    const externalItem = layoutItems.find((item) => item.i.startsWith("__external__"));
    if (!externalItem) return null;

    const cleanItem: TFlexLayoutItem = {
      ...externalItem,
      i: externalItem.i.replace("__external__", ""),
    };

    const syntheticChild = renderDroppingItem ? (
      React.cloneElement(renderDroppingItem(cleanItem), { key: externalItem.i })
    ) : (
      <div key={externalItem.i} />
    );

    return processFlexItem(syntheticChild, false);
  };

  const renderExternalPlaceholder = (): React.ReactElement | null => {
    if (!flexRef.current) return null;

    const externalItem = layoutItems.find((item) => item.i.startsWith("__external__"));
    if (!externalItem) return null;

    const storedBounds = itemBoundsRef.current.get(externalItem.i);
    if (!storedBounds || !collectedContainerBoundsRef.current) return null;

    const collectedContainer = collectedContainerBoundsRef.current;

    let left = storedBounds.left - collectedContainer.left;
    let top = storedBounds.top - collectedContainer.top;
    const { width, height } = storedBounds;

    const transform = transforms.get(externalItem.i);
    if (transform) {
      left += transform.x;
      top += transform.y;
    }

    const transition = disableTransitions
      ? "none"
      : "left 200ms ease, top 200ms ease, width 100ms ease, height 100ms ease";

    return (
      <div
        key="external-placeholder"
        className="react-flex-item react-flex-placeholder placeholder-dragging"
        style={{
          position: "absolute",
          left: `${left}px`,
          top: `${top}px`,
          width: `${width}px`,
          height: `${height}px`,
          pointerEvents: "none",
          boxSizing: "border-box",
          transition,
        }}
      />
    );
  };

  const renderInsertionIndicator = (): React.ReactElement | null => {
    if (!insertionIndicatorState) return null;

    const isHorizontal = direction === "row" || direction === "row-reverse";

    const indicatorStyle: React.CSSProperties = isHorizontal
      ? {
          position: "absolute",
          left: `${insertionIndicatorState.position}px`,
          top: 0,
          bottom: 0,
          width: "3px",
        }
      : {
          position: "absolute",
          top: `${insertionIndicatorState.position}px`,
          left: 0,
          right: 0,
          height: "3px",
        };

    return (
      <div
        className="react-flex-insertion-indicator"
        style={indicatorStyle}
      />
    );
  };

  // Latest-callback refs: the mount-only effects below (register/unregister, ResizeObserver)
  // must only set up their subscriptions once, but still need to see fresh state/closures
  // whenever they actually fire.
  const latestOnItemRemovedRef = useRef(onItemRemovedFromFlex);
  latestOnItemRemovedRef.current = onItemRemovedFromFlex;

  const latestHandleResizeRef = useRef<() => void>(() => {});
  latestHandleResizeRef.current = () => {
    if (activeDrag && itemBoundsRef.current.size > 0) {
      if (currentDragMousePositionRef.current) {
        collectItemBounds();
        updatePlaceholderPosition(
          currentDragMousePositionRef.current.draggedId,
          currentDragMousePositionRef.current.mouseX,
          currentDragMousePositionRef.current.mouseY
        );
      } else if (activeDrag.i.startsWith("__external__") && dragDropContext?.dragState) {
        if (flexRef.current) {
          collectedContainerBoundsRef.current = flexRef.current.getBoundingClientRect();
        }
        const { mouseX, mouseY } = dragDropContext.dragState;
        updateExternalItemPosition(activeDrag.i, mouseX, mouseY);
      }
    }
  };

  useEffect(() => {
    setState((prev) => ({ ...prev, isMounted: true }));
  }, []);

  useEffect(() => {
    if (!enableCrossGridDrag || !dragDropContext || !id || !flexRef.current) return;

    dragDropContext.registerDropTarget(id, flexRef.current, "flex", {
      id,
      element: flexRef.current,
      type: "flex",
      direction,
      gap,
      containerHeight: getContainerHeight(),
      acceptsDrop: getAcceptsDrop(),
      onItemRemoved: (itemId) => latestOnItemRemovedRef.current(itemId),
    });

    return () => {
      dragDropContext.unregisterDropTarget(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!flexRef.current || typeof ResizeObserver === "undefined") return;

    resizeObserverRef.current = new ResizeObserver(() => {
      if (resizeRafIdRef.current) {
        cancelAnimationFrame(resizeRafIdRef.current);
      }
      resizeRafIdRef.current = requestAnimationFrame(() => {
        latestHandleResizeRef.current();
      });
    });
    resizeObserverRef.current.observe(flexRef.current);

    return () => {
      if (resizeRafIdRef.current) cancelAnimationFrame(resizeRafIdRef.current);
      resizeObserverRef.current?.disconnect();
    };
  }, []);

  // Keep the drop target's registered config in sync with the props that affect it.
  // Skips the initial mount (the register effect above already seeds the config once).
  useEffect(() => {
    if (isFirstConfigSyncRef.current) {
      isFirstConfigSyncRef.current = false;
      return;
    }
    if (!enableCrossGridDrag || !dragDropContext || !id) return;

    dragDropContext.updateDropTargetConfig(id, {
      direction,
      gap,
      containerHeight: getContainerHeight(),
      acceptsDrop: getAcceptsDrop(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [direction, gap, crossGridAcceptsDrop]);

  // Runs after every render (componentDidUpdate replacement): keep the parent notified of
  // layout changes, react to external drags in progress, collect bounds for a newly-added
  // external item, and finalize an external drop once it ends.
  useEffect(() => {
    const previousLayoutItems = prevLayoutItemsRef.current;
    const previousActiveDrag = prevActiveDragRef.current;

    if (!activeDrag) {
      onLayoutMaybeChanged(layoutItems, previousLayoutItems);
    }

    if (enableCrossGridDrag && dragDropContext?.dragState) {
      const isSourceFlex = dragDropContext.dragState.sourceId === id;
      if (!isSourceFlex) {
        handleExternalDrag();
      }
    }

    if (enableCrossGridDrag) {
      const currentExternalItem = layoutItems.find((item) => item.i.startsWith("__external__"));
      const prevExternalItem = previousLayoutItems.find((item) =>
        item.i.startsWith("__external__")
      );

      if (
        (currentExternalItem && !prevExternalItem) ||
        (currentExternalItem && prevExternalItem && currentExternalItem.i !== prevExternalItem.i)
      ) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            collectItemBounds();

            if (pendingExternalMousePositionRef.current && currentExternalItem) {
              const { mouseX, mouseY } = pendingExternalMousePositionRef.current;
              const initialOrder = calculateInitialOrderForExternalItem(mouseX, mouseY);
              const externalId = currentExternalItem.i;

              const newOrderArray = [...originalOrderRef.current];
              const currentIndex = newOrderArray.indexOf(externalId);
              if (currentIndex !== -1) {
                newOrderArray.splice(currentIndex, 1);
              }
              newOrderArray.splice(initialOrder, 0, externalId);

              const draggedRect = itemBoundsRef.current.get(externalId);
              if (draggedRect) {
                const newTransforms = calculateTransforms(externalId, newOrderArray, draggedRect);

                setState((prev) => ({
                  ...prev,
                  transforms: new Map(newTransforms),
                  currentOrder: newOrderArray,
                }));
              }

              pendingExternalMousePositionRef.current = null;
              scheduleReEnableTransitions();
            }

            // Force a re-render so renderExternalPlaceholder picks up the bounds just
            // collected into itemBoundsRef (a ref mutation alone doesn't trigger one).
            setState((prev) => ({ ...prev }));
          });
        });
      }
    }

    if (enableCrossGridDrag && dragDropContext) {
      const dragJustEnded = !dragDropContext.dragState;
      if (previousActiveDrag && dragJustEnded) {
        const hadExternalPlaceholder = previousActiveDrag.i.startsWith("__external__");
        if (hadExternalPlaceholder && activeDrag) {
          handleExternalDrop();
        }
      }
    }

    prevLayoutItemsRef.current = layoutItems;
    prevActiveDragRef.current = activeDrag;
  });

  const mergedClassName = clsx(layoutClassName, className, {
    "react-flex-no-transition": disableTransitions,
    "drop-active": isDropActive,
    "drop-source": isDropSource,
  });
  const mergedStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: direction,
    justifyContent,
    alignItems,
    gap: `${gap}px`,
    position: "relative",
    ...style,
  };

  return (
    <div
      className={mergedClassName}
      ref={flexRef}
      style={mergedStyle}
    >
      {React.Children.map(children, (child: TFlexChildElement) =>
        processFlexItem(child, isDraggable)
      )}
      {renderExternalItem()}
      {renderExternalPlaceholder()}
      {renderInsertionIndicator()}
    </div>
  );
};

export { CrossGrid };
