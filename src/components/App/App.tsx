import React, { useState } from "react";

import { CrossGrid, type TCrossItem } from "@/components";
// import { useCrossGridStore } from "@/hooks";

const initialCrossItems: TCrossItem[] = [0, 1, 2, 3, 4].map<TCrossItem>((item: number) => ({
  flexGrow: 0,
  flexShrink: 1,
  i: `item-${item}`,
  minHeight: 72,
  order: item,
}));

const App: React.FC = () => {
  // const { dragState } = useContext(DragDropContext);
  const [crossItems, setCrossItems] = useState<TCrossItem[]>(initialCrossItems);

  const handleDragStart = (_: TCrossItem[]): void => {
    // console.log(oldItem);
  };

  const handleDragStop = (newLayoutItems: TCrossItem[]): void => {
    setCrossItems(newLayoutItems);
  };

  return (
    <CrossGrid
      {...{ crossItems }}
      direction="column"
      enableCrossGridDrag={false}
      gap={24}
      isBounded
      isDraggable
      onDragStart={handleDragStart}
      onDragStop={handleDragStop}
      useCSSTransforms
    >
      {crossItems.map<React.ReactElement>(({ i }: TCrossItem) => (
        <div
          key={i}
          style={{
            backgroundColor: "white",
            border: "1px solid rgb(49, 65, 88)",
            borderRadius: 8,
            color: "rgb(17, 25, 40)",
            height: 72,
            minHeight: 72,
          }}
        >
          <p style={{ fontSize: 18, fontWeight: "bold" }}>Draggable flex item {i}</p>
        </div>
      ))}
    </CrossGrid>
  );
};

export { App };
