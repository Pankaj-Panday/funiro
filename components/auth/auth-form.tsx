"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useLayoutEffect, useRef, useState } from "react";
import { type Control, type FieldPath, useForm } from "react-hook-form";

import FormField from "@/components/shared/form-field";
import Reveal from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AFTER_HEADING,
  DURATION,
  EASE_EXPO_OUT,
  MASK_CLASS,
  STAGGER,
} from "@/constants/shared/motion.constants";
import { authClient } from "@/lib/auth/auth-client";
import {
  loginSchema,
  type LoginValues,
  safeNextPath,
  signupSchema,
  type SignupValues,
} from "@/lib/auth/auth-schema";

type Tab = "login" | "signup";

const errorMessages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Log in instead.",
};
const fallbackError = "Something went wrong. Please try again.";

// The shared indicator replaces each trigger's own underline.
const tabClass = "text-light data-active:text-ink tracking-[0.12em] uppercase after:hidden";

// The old panel leaves towards one side, a bit faster than the new one arrives from the other.
// "right" means the newly picked tab is to the right of the previous one.
const panelClass =
  "transition-[translate,opacity] duration-500 ease-expo-out motion-reduce:transition-none data-starting-style:opacity-0 data-ending-style:absolute data-ending-style:inset-x-1 data-ending-style:top-1 data-ending-style:opacity-0 data-ending-style:duration-300 data-[activation-direction=right]:data-starting-style:translate-x-8 data-[activation-direction=right]:data-ending-style:-translate-x-8 data-[activation-direction=left]:data-starting-style:-translate-x-8 data-[activation-direction=left]:data-ending-style:translate-x-8";

// The Suspense boundary is here, not in the page, so this works wherever it is dropped in. Its
// fallback is the log in tab, which keeps the form in the prerendered HTML.
// `headings` adds a page heading above the tabs that follows the picked tab.
export default function AuthForm({ headings }: { headings?: Record<Tab, string> }) {
  return (
    <Suspense fallback={<AuthTabs initialTab="login" headings={headings} />}>
      <AuthTabsFromUrl headings={headings} />
    </Suspense>
  );
}

function AuthTabsFromUrl({ headings }: { headings?: Record<Tab, string> }) {
  const tab = useSearchParams().get("tab") === "signup" ? "signup" : "login";
  return <AuthTabs key={tab} initialTab={tab} headings={headings} />;
}

function AuthTabs({ initialTab, headings }: { initialTab: Tab; headings?: Record<Tab, string> }) {
  const [tab, setTab] = useState(initialTab);
  const [switched, setSwitched] = useState(false);
  const { panelsRef, keepHeight } = useHeightTransition(tab);

  function changeTab(next: Tab) {
    keepHeight();
    setSwitched(true);
    setTab(next);
  }

  return (
    <>
      {headings && <AuthHeading text={headings[tab]} switched={switched} />}
      <Tabs value={tab} onValueChange={changeTab} className="gap-6">
        <TabsList
          variant="line"
          className="border-border relative w-full gap-0 border-b p-0 group-data-horizontal/tabs:h-12"
        >
          <TabsTrigger value="login" className={tabClass}>
            Log in
          </TabsTrigger>
          <TabsTrigger value="signup" className={tabClass}>
            Sign up
          </TabsTrigger>
          <TabsIndicator
            renderBeforeHydration
            className="bg-ink ease-expo-out absolute -bottom-px left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) transition-[translate,width] duration-500 motion-reduce:transition-none"
          />
        </TabsList>

        {/* The padding, cancelled by the margin, keeps focus rings from being clipped. */}
        <div ref={panelsRef} className="relative -m-1 overflow-clip p-1">
          <TabsContent value="login" className={panelClass}>
            <PanelContent slidesIn={switched}>
              <LoginForm />
            </PanelContent>
          </TabsContent>
          <TabsContent value="signup" className={panelClass}>
            <PanelContent slidesIn={switched}>
              <SignupForm />
            </PanelContent>
          </TabsContent>
        </div>
      </Tabs>
    </>
  );
}

// Rises out of a line mask like the site's other headings; on a tab switch the old text slides up
// out of the mask as the new one rises in, timed with the panels.
function AuthHeading({ text, switched }: { text: string; switched: boolean }) {
  return (
    <h1 className="text-dark mt-2 mb-6 text-3xl font-semibold">
      <span className={MASK_CLASS}>
        <AnimatePresence mode="popLayout">
          <motion.span
            key={text}
            className="block"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            // Its own timing: the leaving text still holds the first entrance's delay otherwise.
            exit={{ y: "-110%", transition: { duration: 0.3, ease: EASE_EXPO_OUT } }}
            transition={
              switched
                ? { duration: 0.5, ease: EASE_EXPO_OUT }
                : { duration: DURATION.text, delay: AFTER_HEADING, ease: EASE_EXPO_OUT }
            }
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </span>
    </h1>
  );
}

// A panel that slides in arrives whole: initial={false} skips the fields' own entrance reveals,
// which only play on the first view.
function PanelContent({ slidesIn, children }: { slidesIn: boolean; children: ReactNode }) {
  return <AnimatePresence initial={!slidesIn}>{children}</AnimatePresence>;
}

// Eases the panel area from the old tab's height to the new one's. It is only sized while this
// runs, so validation messages still grow it at once.
function useHeightTransition(tab: Tab) {
  const panelsRef = useRef<HTMLDivElement>(null);
  const previousHeight = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();

  // Read before the switch. Mid-animation this is the current height, so a quick switch back
  // carries on from there.
  function keepHeight() {
    previousHeight.current = panelsRef.current?.offsetHeight ?? null;
  }

  useLayoutEffect(() => {
    const panels = panelsRef.current;
    const from = previousHeight.current;
    if (!panels || from === null || reducedMotion) return;

    const animation = panels.animate(
      { height: [`${from}px`, `${panels.offsetHeight}px`] },
      { duration: 500, easing: `cubic-bezier(${EASE_EXPO_OUT.join()})` },
    );
    return () => animation.cancel();
  }, [tab, reducedMotion]);

  return { panelsRef, keepHeight };
}

// Runs a sign in or sign up call, then either leaves the form or says what went wrong.
function useAuthSubmit() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  // The last error stays up while a retry is pending, so the form doesn't jump on every attempt.
  async function submit(request: () => Promise<{ error: { code?: string } | null }>) {
    try {
      const result = await request();
      if (result.error) {
        setError(errorMessages[result.error.code ?? ""] ?? fallbackError);
        return;
      }

      // Read at submit time: the popup may sit on a URL that changed since it mounted.
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(safeNextPath(next));
      router.refresh();
    } catch {
      setError(fallbackError);
    }
  }

  return { error, submit };
}

function LoginForm() {
  const { error, submit } = useAuthSubmit();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  return (
    // method="post" keeps the password out of the URL if it is submitted before hydration.
    <form
      noValidate
      method="post"
      onSubmit={form.handleSubmit((values) => submit(() => authClient.signIn.email(values)))}
      className="grid gap-5"
    >
      <FormField
        control={form.control}
        name="email"
        label="Email address"
        type="email"
        inputMode="email"
        autoComplete="email"
      />
      <PasswordField control={form.control} autoComplete="current-password" delay={STAGGER} />
      <SubmitRow
        label="Log in"
        pending={form.formState.isSubmitting}
        error={error}
        delay={STAGGER * 2}
      />
    </form>
  );
}

function SignupForm() {
  const { error, submit } = useAuthSubmit();
  const form = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "" },
  });

  return (
    <form
      noValidate
      method="post"
      onSubmit={form.handleSubmit((values) => submit(() => authClient.signUp.email(values)))}
      className="grid gap-5"
    >
      <FormField control={form.control} name="name" label="Your name" autoComplete="name" />
      <FormField
        control={form.control}
        name="email"
        label="Email address"
        type="email"
        inputMode="email"
        autoComplete="email"
        delay={STAGGER}
      />
      <PasswordField control={form.control} autoComplete="new-password" delay={STAGGER * 2} />
      <SubmitRow
        label="Sign up"
        pending={form.formState.isSubmitting}
        error={error}
        delay={STAGGER * 3}
      />
    </form>
  );
}

type PasswordFieldProps<T extends LoginValues> = {
  control: Control<T>;
  autoComplete: "current-password" | "new-password";
  delay: number;
};

function PasswordField<T extends LoginValues>({
  control,
  autoComplete,
  delay,
}: PasswordFieldProps<T>) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField
      control={control}
      name={"password" as FieldPath<T>}
      label="Password"
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      delay={delay}
      suffix={
        <Button
          type="button"
          variant="text"
          size="none"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="text-ink-muted h-full px-4"
        >
          {visible ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
        </Button>
      }
    />
  );
}

type SubmitRowProps = {
  label: string;
  pending: boolean;
  error: string | null;
  delay: number;
};

function SubmitRow({ label, pending, error, delay }: SubmitRowProps) {
  return (
    <Reveal delay={delay} className="pt-1">
      <Button type="submit" disabled={pending} className="h-13 w-full">
        {label}
      </Button>
      {/* Always takes its line, so an error showing up doesn't move the centred form. */}
      <p role="alert" className="text-destructive mt-4 min-h-lh text-sm">
        {error}
      </p>
    </Reveal>
  );
}
