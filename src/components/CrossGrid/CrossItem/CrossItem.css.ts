import { globalStyle, recipe, type RecipeVariants } from "@/theme";

export const crossItemClass = recipe(({ transitionTimingFunction }) => ({
  base: {
    backgroundColor: "white",
    transitionDuration: "200ms",
    transitionProperty: "transform, order, flex-grow, flex-shrink, flex-basis",
    transitionTimingFunction,
  },

  variants: {
    disableTransitions: {
      true: {
        transition: "none !important",
      },
    },

    isAnimating: {
      true: {
        transition: `transform 200ms ${transitionTimingFunction}`,
        zIndex: 3,
      },
    },

    isDragging: {
      true: {
        cursor: "grabbing",
        opacity: 0.8,
        transition: "none",
        zIndex: 3,
      },
    },
  },
}));

globalStyle(`${crossItemClass.classNames.variants.isDragging.true} > *`, {
  pointerEvents: "none",
});

export const crossItemPlaceholderClass = recipe(({ colors, transitionTimingFunction }) => ({
  base: {
    backgroundColor: colors.cyanLightest,
    border: `3px dashed ${colors.cyanLighter}`,
    borderRadius: 8,
    transitionDuration: "100ms",
    userSelect: "none",
    zIndex: 2,
  },

  variants: {
    isDragging: {
      true: {
        transition: `transform 200ms ${transitionTimingFunction}`,
      },
    },
  },
}));

export type TCrossItemVariants = RecipeVariants<typeof crossItemClass>;
export type TCrossItemPlaceholderVariants = RecipeVariants<typeof crossItemPlaceholderClass>;
