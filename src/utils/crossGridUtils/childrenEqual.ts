import React, { Children } from "react";
import { deepEqual } from "fast-equals";

const childrenEqual = (
  childrenA: React.ReactElement | React.ReactElement[],
  childrenB: React.ReactElement | React.ReactElement[]
): boolean =>
  deepEqual(
    Children.map(childrenA, (child) => ({ key: child?.key })),
    Children.map(childrenB, (child) => ({ key: child?.key }))
  );

export { childrenEqual };
