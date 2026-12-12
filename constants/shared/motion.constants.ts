// The site's reveal language: slow expo-out, long durations. The same curve is the `ease-expo-out`
// token in globals.css for the CSS-only hero and page banner.
export const EASE_EXPO_OUT = [0.16, 1, 0.3, 1] as const;

export const DURATION = {
  text: 1.1,
  image: 1.4,
  // The photo keeps settling a little after its frame has opened.
  imageSettle: 1.8,
} as const;

export const STAGGER = 0.12;
// How long paragraphs and eyebrows wait after their heading starts.
export const AFTER_HEADING = 0.2;

// A sheet slides in first; its content starts once that is mostly done.
export const SHEET_CONTENT_DELAY = 0.25;

export const REVEAL_VIEWPORT = { once: true, amount: 0.2, margin: "0px 0px -10% 0px" } as const;

// A line mask that leaves room for ascenders and descenders without changing layout.
export const MASK_CLASS = "block [clip-path:inset(-0.25em_-1em_-0.2em_-1em)]";

// Items entering view together cascade left to right; the modulo keeps later rows from lagging.
export function cascadeDelay(index: number, step = 0.1, columns = 4) {
  return (index % columns) * step;
}
