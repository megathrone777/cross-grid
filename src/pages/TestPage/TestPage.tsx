import React from "react";

import { Metadata } from "@/components";
import { DragDropProvider } from "@/components/FlexLayout/DragDropContext";

import { Content } from "./Content";

const TestPage: React.FC = () => (
  <>
    <Metadata
      description="qwe"
      title="React App | Test page"
    />

    <div style={{ paddingInline: 16 }}>
      <DragDropProvider>
        <Content />
      </DragDropProvider>
    </div>
  </>
);

export { TestPage };
