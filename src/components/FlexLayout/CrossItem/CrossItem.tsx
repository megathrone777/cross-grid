import React, { cloneElement, useEffect, useRef, useState } from "react";
import { DraggableCore, type DraggableEventHandler } from "react-draggable";
import clsx from "clsx";

import type { TCrossPosition, TPartialPosition, TProps, TState } from "./CrossItem.types";

const transitionResetDelayMs: number = 50;

const CrossItem: React.FC<TProps> = ({
  cancelSelector: cancel = "",
  children,
  className = "",
  direction,
  disableTransitions: disableTransitionsProp,
  dragDropContext,
  enableCrossGridDrag,
  flexGrow,
  flexId,
  flexShrink,
  handleSelector: handle = "",
  hidePlaceholder,
  i,
  isBounded,
  isDraggable,
  isExternalPlaceholder,
  isHidden,
  isStatic,
  maxHeight,
  maxWidth,
  minHeight,
  minWidth,
  onDrag,
  onDragStart,
  onDragStop,
  order,
  placeholderTransform,
  scale = 1,
  style,
  transformOffset,
  useCSSTransforms,
}) => {
  const animationTimeoutRef = useRef<NodeJS.Timeout>(null);
  const nodeRef = useRef<HTMLElement>(null);
  const transitionTimeoutRef = useRef<NodeJS.Timeout>(null);

  const [state, setState] = useState<TState>({
    animatingPosition: null,
    disableTransitions: false,
    draggingPosition: null,
    isPendingAnimation: false,
    originalFlexPosition: null,
    pendingAnimationPosition: null,
  });
  const {
    animatingPosition,
    disableTransitions,
    draggingPosition,
    isPendingAnimation,
    originalFlexPosition,
    pendingAnimationPosition,
  } = state;

  const setTransformStyle = (styleObj: React.CSSProperties, x: number, y: number) => {
    styleObj.transform = `translate(${x}px, ${y}px)`;
  };

  const createStyle = (): React.CSSProperties => {
    const positionOverride = draggingPosition || animatingPosition || pendingAnimationPosition;

    if (positionOverride && useCSSTransforms) {
      const translate: string = `translate(${positionOverride.left}px, ${positionOverride.top}px)`;

      return {
        ...style,
        flexGrow,
        flexShrink,
        height: `${positionOverride.height}px`,
        left: 0,
        order,
        position: "absolute",
        top: 0,
        transform: translate,
        width: `${positionOverride.width}px`,
      };
    }

    const flexStyles: React.CSSProperties = {
      order,
      flexGrow,
      flexShrink,
    };

    // Add constraints
    if (minWidth != null) flexStyles.minWidth = `${minWidth}px`;
    if (maxWidth != null) flexStyles.maxWidth = `${maxWidth}px`;
    if (minHeight != null) flexStyles.minHeight = `${minHeight}px`;
    if (maxHeight != null) flexStyles.maxHeight = `${maxHeight}px`;

    if (
      transformOffset &&
      useCSSTransforms &&
      (transformOffset.x !== 0 || transformOffset.y !== 0)
    ) {
      setTransformStyle(flexStyles, transformOffset.x, transformOffset.y);
    }

    return { ...flexStyles, ...style };
  };

  const handleDragStart: DraggableEventHandler = (event, { node }) => {
    if (!onDragStart) return;
    if (dragDropContext?.isDragging?.()) return false;

    event.stopPropagation();

    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
      animationTimeoutRef.current = null;
    }

    const { offsetParent } = node;

    if (!offsetParent) return;

    const nodeRect: DOMRect = node.getBoundingClientRect();
    const originalFlexPosition: TCrossPosition = {
      left: node.offsetLeft,
      top: node.offsetTop,
    };
    const newPosition: TPartialPosition = {
      height: nodeRect.height,
      left: node.offsetLeft,
      top: node.offsetTop,
      width: nodeRect.width,
    };

    setState(
      (prevState: TState): TState => ({
        ...prevState,
        animatingPosition: null,
        draggingPosition: newPosition,
        originalFlexPosition,
      })
    );

    if (enableCrossGridDrag && dragDropContext && flexId) {
      const flexItem = {
        flexGrow,
        flexShrink,
        height: nodeRect.height,
        i,
        maxHeight,
        maxWidth,
        minHeight,
        minWidth,
        order,
        width: nodeRect.width,
      };

      dragDropContext.startDrag(
        flexId,
        flexItem,
        event.clientX,
        event.clientY,
        event.clientX - nodeRect.left,
        event.clientY - nodeRect.top,
        node
      );
    }

    return onDragStart(i, order, {
      event,
      node,
      newPosition,
    });
  };

  const handleDrag: DraggableEventHandler = (event, { deltaX, deltaY, node }) => {
    if (!onDrag) return;

    if (!draggingPosition) {
      throw new Error("onDrag called before onDragStart.");
    }

    let top = draggingPosition.top + deltaY;
    let left = draggingPosition.left + deltaX;
    const { width, height } = draggingPosition;

    if (isBounded) {
      const { offsetParent } = node;

      if (offsetParent) {
        const bottomBoundary: number = offsetParent.clientHeight - height;

        top = Math.max(0, Math.min(top, bottomBoundary));

        const rightBoundary = offsetParent.clientWidth - width;

        left = Math.max(0, Math.min(left, rightBoundary));
      }
    }

    const newPosition: TPartialPosition = { left, height, top, width };

    setState((prevState: TState): TState => ({ ...prevState, draggingPosition: newPosition }));

    if (enableCrossGridDrag && dragDropContext && event.clientX != null && event.clientY != null) {
      dragDropContext.updateDrag(event.clientX, event.clientY);
    }

    return onDrag(i, order, {
      event,
      node,
      newPosition,
    });
  };

  const handleDragStop: DraggableEventHandler = (event, { node }) => {
    if (!onDragStop) return;

    if (!draggingPosition) {
      throw new Error("onDragStop called before onDragStart.");
    }

    const { height, width } = draggingPosition;
    const newPosition: TPartialPosition = {
      height,
      left: draggingPosition.left,
      top: draggingPosition.top,
      width,
    };

    let isMovingToAnotherTarget = false;
    if (enableCrossGridDrag && dragDropContext && flexId) {
      let targetId = null;

      if (dragDropContext.dragState) {
        targetId = dragDropContext.findInnermostTarget(
          event.clientX,
          event.clientY,
          flexId,
          dragDropContext.dragState.layoutItem
        );

        if (targetId) {
          isMovingToAnotherTarget = true;
        }
      }

      dragDropContext.endDrag(targetId);

      if (isMovingToAnotherTarget) return;
    }

    if (!originalFlexPosition) {
      setState(
        (prevState: TState): TState => ({
          ...prevState,
          animatingPosition: null,
          draggingPosition: null,
          originalFlexPosition: null,
        })
      );

      return;
    }

    setState(
      (prevState: TState): TState => ({
        ...prevState,
        draggingPosition: null,
        isPendingAnimation: true,
        pendingAnimationPosition: newPosition,
      })
    );

    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }

    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
    }

    animationTimeoutRef.current = setTimeout((): void => {
      setState(
        (prevState: TState): TState => ({
          ...prevState,
          animatingPosition: null,
          disableTransitions: true,
          originalFlexPosition: null,
        })
      );

      transitionTimeoutRef.current = setTimeout((): void => {
        setState((prevState: TState): TState => ({ ...prevState, disableTransitions: false }));
      }, transitionResetDelayMs);
    }, 200);

    return onDragStop(i, order, {
      event,
      node,
      newPosition,
    });
  };

  const mixinDraggable = (childElement: React.ReactNode, isDraggable: boolean): React.ReactNode => (
    <DraggableCore
      {...{ cancel, handle, nodeRef, scale }}
      disabled={!isDraggable}
      onDrag={handleDrag}
      onStart={handleDragStart}
      onStop={handleDragStop}
    >
      {childElement}
    </DraggableCore>
  );

  const classes = clsx("cross-grid-item", className, {
    static: isStatic,
    "react-draggable": isDraggable,
    "react-draggable-dragging": Boolean(draggingPosition),
    "react-flex-animating": Boolean(animatingPosition),
    "react-flex-pending-animation": isPendingAnimation,
    "react-flex-no-transition": Boolean(disableTransitionsProp || disableTransitions),
    cssTransforms: useCSSTransforms,
  });
  const childStyle: React.CSSProperties = {
    ...(children.props.style || {}),
    ...createStyle(),
  };

  if (isHidden) {
    childStyle.visibility = "hidden";
  }

  if (isExternalPlaceholder) {
    childStyle.opacity = 0;
    childStyle.pointerEvents = "none";
  }

  let newChild = cloneElement(children, {
    "data-rgl-item-id": i,
    className: clsx(children.props.className, classes),
    ref: nodeRef,
    style: childStyle,
  }) as React.ReactNode;

  newChild = mixinDraggable(newChild, Boolean(isDraggable));

  useEffect(() => {
    if (!isPendingAnimation) return;

    const animationRafId: number = requestAnimationFrame(() => {
      const node = nodeRef.current;

      if (!node || !node.offsetParent) {
        setState(
          (prevState: TState): TState => ({
            ...prevState,
            isPendingAnimation: false,
            originalFlexPosition: null,
          })
        );

        return;
      }

      const placeholder = node.offsetParent.querySelector<HTMLElement>(
        `.cross-grid-placeholder[data-placeholder-for="${i}"]`
      );
      const rect = node.getBoundingClientRect();

      setState(
        (prevState: TState): TState => ({
          ...prevState,
          animatingPosition: {
            height: rect.height,
            left: placeholder ? placeholder.offsetLeft : node.offsetLeft,
            top: placeholder ? placeholder.offsetTop : node.offsetTop,
            width: rect.width,
          },
          isPendingAnimation: false,
          pendingAnimationPosition: null,
        })
      );
    });

    return () => cancelAnimationFrame(animationRafId);
  }, [isPendingAnimation, i]);

  useEffect(
    (): VoidFunction => () => {
      if (animationTimeoutRef.current) clearTimeout(animationTimeoutRef.current);
      if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);
    },
    []
  );

  if (
    (draggingPosition || animatingPosition || isPendingAnimation) &&
    !isExternalPlaceholder &&
    !hidePlaceholder
  ) {
    const sizeSource = draggingPosition || animatingPosition || pendingAnimationPosition;

    const placeholderStyle: React.CSSProperties = {
      flexBasis: "auto",
      flexGrow: 0,
      flexShrink: 0,
      order,
    };

    if (sizeSource) {
      const isHorizontal: boolean = direction === "row" || direction === "row-reverse";

      if (isHorizontal) {
        placeholderStyle.width = `${sizeSource.width}px`;
      } else {
        placeholderStyle.height = `${sizeSource.height}px`;
      }
    }

    if (
      placeholderTransform &&
      useCSSTransforms &&
      (placeholderTransform.x !== 0 || placeholderTransform.y !== 0)
    ) {
      setTransformStyle(placeholderStyle, placeholderTransform.x, placeholderTransform.y);
    }

    const placeholderElement: React.ReactElement = (
      <div
        className="react-flex-item react-flex-placeholder placeholder-dragging"
        data-placeholder-for={i}
        key="placeholder"
        style={placeholderStyle}
      />
    );

    return (
      <>
        {newChild}
        {placeholderElement}
      </>
    );
  }

  return newChild;
};

export { CrossItem };
