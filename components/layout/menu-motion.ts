import {
  DURATION,
  EASE_EXPO_OUT,
  SHEET_CONTENT_DELAY,
  STAGGER,
} from "@/constants/shared/motion.constants";

// Position in the cascade: search, links, room eyebrow and cards, then the bottom bar.
export function menuDelay(index: number) {
  return SHEET_CONTENT_DELAY + index * STAGGER;
}

// Elements take their place in the cascade through `custom`.
export const MENU_ITEM = {
  hidden: { opacity: 0, y: 24 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.text, ease: EASE_EXPO_OUT, delay: menuDelay(index) },
  }),
};

export const MENU_FADE = {
  hidden: { opacity: 0 },
  visible: (index: number) => ({
    opacity: 1,
    transition: { duration: DURATION.text, ease: EASE_EXPO_OUT, delay: menuDelay(index) },
  }),
};
