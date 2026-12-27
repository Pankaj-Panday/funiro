"use client";

import { type FormEvent, startTransition, useActionState, useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fieldInputClass } from "@/constants/shared/form.constants";
import { checkDelivery, type DeliveryState } from "@/lib/delivery/check-delivery";
import { formatDays } from "@/lib/delivery/delivery-estimate";
import { usePincode } from "@/lib/delivery/pincode-store";
import { cn } from "@/lib/utils";

type Props = {
  slug: string;
};

const initialState: DeliveryState = { status: "idle" };

// A failed request (database or network) shows in the box instead of reaching the page's error
// boundary; the saved pincode is checked on load, so this can happen without the user doing anything.
async function safeCheckDelivery(prev: DeliveryState, formData: FormData): Promise<DeliveryState> {
  try {
    return await checkDelivery(prev, formData);
  } catch {
    return { status: "error", message: "We couldn't check delivery right now. Please try again." };
  }
}

// The estimate comes from the server; the pincode is remembered so the next product checks it too.
export default function DeliveryCheck({ slug }: Props) {
  const [state, formAction, pending] = useActionState(safeCheckDelivery, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const save = usePincode((store) => store.save);

  // Fills in and checks the saved pincode once, after the saved value has loaded in the browser.
  useEffect(() => {
    const saved = usePincode.getState().pincode;
    if (!saved || !inputRef.current || inputRef.current.value) return;
    inputRef.current.value = saved;
    formRef.current?.requestSubmit();
  }, []);

  // Submitted by hand, not through the form's action prop: React resets a form after its action
  // runs, which would empty the pincode the estimate is for.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };

  useEffect(() => {
    if (state.status === "success") save(state.pincode);
  }, [state, save]);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-2">
      <input type="hidden" name="slug" value={slug} />
      <label htmlFor="pincode" className="text-muted-foreground text-xs tracking-widest uppercase">
        Check delivery
      </label>
      <div className="flex gap-3">
        <Input
          ref={inputRef}
          id="pincode"
          name="pincode"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          placeholder="Enter pincode"
          aria-invalid={state.status === "error"}
          aria-describedby="delivery-result"
          className={cn(fieldInputClass, "flex-1")}
        />
        <Button type="submit" variant="outline" disabled={pending} className="h-12 px-6">
          Check
        </Button>
      </div>
      <div id="delivery-result" aria-live="polite" className="text-ink-muted min-h-10 text-sm">
        {state.status === "success" && (
          <>
            <p>
              Delivery by <span className="text-ink font-medium">{state.date}</span> to{" "}
              {state.pincode}
            </p>
            <p className="text-muted-foreground">
              Ships in {formatDays(state.dispatchDays, "working day")}, then{" "}
              {formatDays(state.transitDays, "working day")} to reach you
            </p>
          </>
        )}
        {state.status === "error" && <p className="text-destructive">{state.message}</p>}
      </div>
    </form>
  );
}
