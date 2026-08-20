import { globalStyle, recipe, type RecipeVariants } from "@/theme";

export const crossItemClass = recipe(({ transitionTimingFunction }) => ({
  base: {
    backgroundColor: "white",
    transitionDuration: ".2s",
    transitionProperty: "transform, order, flex-grow, flex-shrink, flex-basis",
    transitionTimingFunction,
  },

  variants: {
    disableTransitions: {
      true: {
        transition: "none !important",
      },
    },

    isDragging: {
      true: {
        transition: "none",
        zIndex: 3,
      },
    },

    isAnimating: {
      true: {
        transition: `transform 200ms ${transitionTimingFunction}`,
        zIndex: 3,
      },
    },
  },
}));

globalStyle(`${crossItemClass.classNames.variants.isDragging.true} > *`, {
  pointerEvents: "none",
});

export const crossItemPlaceholderClass = recipe(({ transitionTimingFunction }) => ({
  base: {
    background: "red",
    opacity: 0.2,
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
