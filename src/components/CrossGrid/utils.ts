import React from "react";
import { deepEqual } from "fast-equals";

import type { TCrossChildElement, TCrossItem } from "./CrossItem";

export const getGridBottom = (crossItems: TCrossItem[]): number => {
  let max = 0;

  for (let i = 0, len = crossItems.length; i < len; i++) {
    max = Math.max(max, crossItems[i].order);
  }

  return max;
};

export const cloneCrossItem = ({
  flexGrow,
  flexShrink,
  i,
  isDraggable,
  isHidden,
  isStatic,
  maxHeight,
  maxWidth,
  minHeight,
  minWidth,
  moved,
  order,
  placeholder,
}: TCrossItem): TCrossItem => ({
  flexGrow,
  flexShrink,
  i,
  isDraggable,
  isHidden,
  isStatic,
  maxHeight,
  maxWidth,
  minHeight,
  minWidth,
  moved,
  order,
  placeholder,
});

export const cloneCrossGrid = (crossItems: TCrossItem[]): TCrossItem[] => {
  const newCrossGrid = Array(crossItems.length);

  for (let i = 0, len = crossItems.length; i < len; i++) {
    newCrossGrid[i] = cloneCrossItem(crossItems[i]);
  }

  return newCrossGrid;
};

export const getCrossItem = (crossItems: TCrossItem[], id: string): TCrossItem | null => {
  for (let i = 0, len = crossItems.length; i < len; i++) {
    if (crossItems[i].i === id) return crossItems[i];
  }

  return null;
};

export const validateCrossGrid = (
  crossItems: TCrossItem[],
  contextName: string = "CrossGrid"
): void => {
  const subProps = ["i", "order", "grow", "shrink"];

  if (!Array.isArray(crossItems)) throw new Error(contextName + " must be an array!");

  for (let i = 0, len = crossItems.length; i < len; i++) {
    const item = crossItems[i];

    for (let j = 0; j < subProps.length; j++) {
      if (item[subProps[j] as keyof TCrossItem] === undefined) {
        throw new Error(
          "CrossGrid item at index " + i + ' is missing required property "' + subProps[j] + '"'
        );
      }
    }
  }
};

export const crossItemsEqual = (crossItemsA: TCrossItem[], crossItemsB: TCrossItem[]): boolean =>
  deepEqual(crossItemsA, crossItemsB);

export const normalizeCrossGrid = (crossItems: TCrossItem[]): TCrossItem[] => {
  const normalized = cloneCrossGrid(crossItems);

  for (let i = 0, len = normalized.length; i < len; i++) {
    const crossItem = normalized[i];

    if (crossItem.order < 0) crossItem.order = 0;
    if (crossItem.flexGrow < 0) crossItem.flexGrow = 0;
    if (crossItem.flexShrink < 0) crossItem.flexShrink = 1;
  }

  return normalized;
};

export const sortCrossItemsByOrder = (crossItems: TCrossItem[]): TCrossItem[] =>
  crossItems.slice(0).sort((crossA, crossB): number => {
    if (crossA.order > crossB.order) return 1;
    if (crossA.order < crossB.order) return -1;
    return 0;
  });

export const synchronizeCrossGridWithChildren = (
  crossItems: TCrossItem[],
  children: TCrossChildElement | TCrossChildElement[]
): TCrossItem[] => {
  crossItems = crossItems || [];

  const newCrossItems: TCrossItem[] = [];

  React.Children.forEach(children, (child: TCrossChildElement, index: number) => {
    if (!child || !child.key) return;
    const existingItem = getCrossItem(crossItems, `${child.key}`);

    if (existingItem) {
      newCrossItems.push(cloneCrossItem(existingItem));
      return;
    }

    const newCrossItem: TCrossItem = {
      flexGrow: 0,
      flexShrink: 1,
      i: `${child.key}`,
      order: index,
    };

    newCrossItems.push(newCrossItem);
  });

  return newCrossItems;
};

export const childrenEqual = (
  a: TCrossChildElement | TCrossChildElement[],
  b: TCrossChildElement | TCrossChildElement[]
): boolean =>
  deepEqual(
    React.Children.map(a, (c) => ({ key: c?.key })),
    React.Children.map(b, (c) => ({ key: c?.key }))
  );

export const getStaticItems = (crossItems: TCrossItem[]): TCrossItem[] =>
  crossItems.filter(({ isStatic }: TCrossItem): boolean => Boolean(isStatic));

export const noop = (): void => {};
