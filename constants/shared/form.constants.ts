// Shared by every form control, so inputs and the select trigger look the same everywhere.
export const fieldLabelClass = "text-ink-muted text-sm font-normal";

export const fieldInputClass =
  "border-border bg-background placeholder:text-light not-aria-invalid:hover:border-ring focus-visible:border-ink aria-invalid:border-destructive h-12 rounded-none px-4 text-base focus-visible:ring-0 aria-invalid:ring-0 dark:bg-background dark:aria-invalid:border-destructive dark:aria-invalid:ring-0";

// The select trigger ships its own height and width, so those are set again.
export const fieldSelectClass = `${fieldInputClass} data-placeholder:text-light w-full cursor-pointer data-[size=default]:h-12 dark:hover:bg-background`;
