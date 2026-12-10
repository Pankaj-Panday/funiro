import { DURATION, EASE_EXPO_OUT, STAGGER } from "@/constants/shared/motion.constants";

// The sheet slides in first; the content starts once that is mostly done.
const START = 0.25;

// Position in the cascade: search, links, room eyebrow and cards, then the bottom bar.
export function menuDelay(index: number) {
  return START + index * STAGGER;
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
