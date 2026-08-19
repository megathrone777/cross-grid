import React from "react";
import { deepEqual } from "fast-equals";

import type { TFlexChildElement, TFlexLayoutItem } from "./FlexItem";

export const getLayoutBottom = (layoutItems: TFlexLayoutItem[]): number => {
  let max = 0;

  for (let i = 0, len = layoutItems.length; i < len; i++) {
    max = Math.max(max, layoutItems[i].order);
  }

  return max;
};

export const cloneFlexLayoutItem = (layoutItem: TFlexLayoutItem): TFlexLayoutItem => ({
  flexGrow: layoutItem.flexGrow,
  flexShrink: layoutItem.flexShrink,
  i: layoutItem.i,
  isDraggable: layoutItem.isDraggable,
  isHidden: layoutItem.isHidden,
  isStatic: layoutItem.isStatic,
  maxHeight: layoutItem.maxHeight,
  maxWidth: layoutItem.maxWidth,
  minHeight: layoutItem.minHeight,
  minWidth: layoutItem.minWidth,
  moved: layoutItem.moved,
  order: layoutItem.order,
  placeholder: layoutItem.placeholder,
});

export const cloneFlexLayout = (layout: TFlexLayoutItem[]): TFlexLayoutItem[] => {
  const newLayout = Array(layout.length);

  for (let i = 0, len = layout.length; i < len; i++) {
    newLayout[i] = cloneFlexLayoutItem(layout[i]);
  }

  return newLayout;
};

export const getFlexLayoutItem = (
  layoutItems: TFlexLayoutItem[],
  id: string
): TFlexLayoutItem | null => {
  for (let i = 0, len = layoutItems.length; i < len; i++) {
    if (layoutItems[i].i === id) return layoutItems[i];
  }

  return null;
};

export const validateFlexLayout = (
  layoutItems: TFlexLayoutItem[],
  contextName: string = "FlexLayout"
): void => {
  const subProps = ["i", "order", "grow", "shrink"];
  if (!Array.isArray(layoutItems)) throw new Error(contextName + " must be an array!");
  for (let i = 0, len = layoutItems.length; i < len; i++) {
    const item = layoutItems[i];

    for (let j = 0; j < subProps.length; j++) {
      if (item[subProps[j] as keyof TFlexLayoutItem] === undefined) {
        throw new Error(
          "FlexLayout item at index " + i + ' is missing required property "' + subProps[j] + '"'
        );
      }
    }
  }
};

export const flexLayoutsEqual = (
  layoutItemsA: TFlexLayoutItem[],
  layoutItemsB: TFlexLayoutItem[]
): boolean => deepEqual(layoutItemsA, layoutItemsB);

export const normalizeFlexLayout = (layoutItems: TFlexLayoutItem[]): TFlexLayoutItem[] => {
  const normalized = cloneFlexLayout(layoutItems);

  for (let i = 0, len = normalized.length; i < len; i++) {
    const layoutItem = normalized[i];

    if (layoutItem.order < 0) layoutItem.order = 0;
    if (layoutItem.flexGrow < 0) layoutItem.flexGrow = 0;
    if (layoutItem.flexShrink < 0) layoutItem.flexShrink = 1;
  }

  return normalized;
};

export const sortFlexLayoutItemsByOrder = (layoutItems: TFlexLayoutItem[]): TFlexLayoutItem[] =>
  layoutItems.slice(0).sort((layoutA, layoutB): number => {
    if (layoutA.order > layoutB.order) return 1;
    if (layoutA.order < layoutB.order) return -1;
    return 0;
  });

export const synchronizeFlexLayoutWithChildren = (
  layoutItems: TFlexLayoutItem[],
  children: TFlexChildElement | TFlexChildElement[]
): TFlexLayoutItem[] => {
  layoutItems = layoutItems || [];

  const newLayout: TFlexLayoutItem[] = [];

  React.Children.forEach(children, (child: TFlexChildElement, index: number) => {
    if (!child || !child.key) return;
    const existingItem = getFlexLayoutItem(layoutItems, `${child.key}`);

    if (existingItem) {
      newLayout.push(cloneFlexLayoutItem(existingItem));
      return;
    }

    const newFlexItem: TFlexLayoutItem = {
      flexGrow: 0,
      flexShrink: 1,
      i: `${child.key}`,
      order: index,
    };

    newLayout.push(newFlexItem);
  });

  return newLayout;
};

export const childrenEqual = (
  a: TFlexChildElement | TFlexChildElement[],
  b: TFlexChildElement | TFlexChildElement[]
): boolean =>
  deepEqual(
    React.Children.map(a, (c) => ({ key: c?.key })),
    React.Children.map(b, (c) => ({ key: c?.key }))
  );

export const getStaticItems = (layoutItems: TFlexLayoutItem[]): TFlexLayoutItem[] =>
  layoutItems.filter(({ isStatic }: TFlexLayoutItem): boolean => Boolean(isStatic));

export const noop = (): void => {};
