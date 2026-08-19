import React, { useContext, useState } from "react";

import { FlexLayout, type TFlexLayoutItem } from "@/components";
import { DragDropContext } from "@/components/FlexLayout/DragDropContext";

const initialLayoutItems: TFlexLayoutItem[] = [0, 1, 2, 3, 4].map<TFlexLayoutItem>(
  (item: number) => ({
    flexGrow: 0,
    flexShrink: 1,
    i: `item-${item}`,
    minHeight: 72,
    order: item,
  })
);

const Content: React.FC = () => {
  const { dragState } = useContext(DragDropContext);
  const [layoutItems, setLayoutItems] = useState<TFlexLayoutItem[]>(initialLayoutItems);

  const handleDragStart = (_: TFlexLayoutItem[]): void => {
    // console.log(oldItem);
  };

  const handleDragStop = (newLayoutItems: TFlexLayoutItem[]): void => {
    setLayoutItems(newLayoutItems);
  };

  console.log(dragState);

  return (
    <FlexLayout
      {...{ layoutItems }}
      direction="column"
      enableCrossGridDrag={false}
      gap={24}
      isBounded
      isDraggable
      onDragStart={handleDragStart}
      onDragStop={handleDragStop}
      useCSSTransforms
    >
      {layoutItems.map<React.ReactElement>(({ i }: TFlexLayoutItem) => (
        <div
          key={i}
          style={{
            backgroundColor: "white",
            border: "1px solid rgb(49, 65, 88)",
            borderRadius: 8,
            color: "rgb(17, 25, 40)",
            height: 72,
            minHeight: 72,
            // transitionDuration: "150ms",
            // transitionProperty: "box-shadow, opacity",
            // transitionTimingFunction: "cubic-bezier(.4, 0, .2, 1)",
          }}
          tabIndex={1}
        >
          <p style={{ fontSize: 18, fontWeight: "bold" }}>Draggable flex item {i}</p>
        </div>
      ))}
    </FlexLayout>
  );
};

export { Content };
