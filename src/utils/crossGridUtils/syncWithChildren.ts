import { Children } from "react";

import { cloneItem } from "./cloneItem";
import { getItemById } from "./getItemById";

import type React from "react";
import type { TCrossItem } from "cross-grid";

const synchWithChildren = (
  crossItems: TCrossItem[],
  children: React.ReactElement | React.ReactElement[]
): TCrossItem[] => {
  crossItems = crossItems || [];

  const newCrossItems: TCrossItem[] = [];

  Children.forEach(children, (child: React.ReactElement, index: number) => {
    if (!child || !child.key) return;
    const existingItem = getItemById(crossItems, `${child.key}`);

    if (existingItem) {
      newCrossItems.push(cloneItem(existingItem));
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

export { synchWithChildren };
