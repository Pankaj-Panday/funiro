"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { type Control, type FieldPath, useForm } from "react-hook-form";

import FormField from "@/components/shared/form-field";
import Reveal from "@/components/shared/reveal";
import RevealTrigger from "@/components/shared/reveal-trigger";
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

import GoogleSignIn from "./google-sign-in";

type Tab = "login" | "signup";

const errorMessages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Log in instead.",
};
const fallbackError = "Something went wrong. Please try again.";

// The shared indicator replaces each trigger's own underline.
const tabClass = "text-light data-active:text-ink tracking-[0.12em] uppercase after:hidden";

// The Suspense boundary is here, not in the page, so this works wherever it is dropped in. Its
// fallback is the log in tab, which keeps the form in the prerendered HTML.
// `headings` adds a page heading above the tabs that follows the picked tab. `onDone` replaces the
// usual redirect after a successful log in or sign up, so the popup can close instead. Google leaves
// the site, so for it the popup says which page to come back to with `getReturnPath`.
type AuthFormProps = {
  headings?: Record<Tab, string>;
  onDone?: () => void;
  getReturnPath?: () => string;
};

export default function AuthForm(props: AuthFormProps) {
  return (
    <Suspense fallback={<AuthTabs initialTab="login" {...props} />}>
      <AuthTabsFromUrl {...props} />
    </Suspense>
  );
}

function AuthTabsFromUrl(props: AuthFormProps) {
  const tab = useSearchParams().get("tab") === "signup" ? "signup" : "login";
  return <AuthTabs key={tab} initialTab={tab} {...props} />;
}

function AuthTabs({
  initialTab,
  headings,
  onDone,
  getReturnPath,
}: AuthFormProps & { initialTab: Tab }) {
  const [tab, setTab] = useState(initialTab);

  return (
    <>
      {headings && <AuthHeading text={headings[tab]} />}
      <Tabs value={tab} onValueChange={setTab} className="gap-6">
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

        {/* Only the picked panel is mounted. Each has its own trigger, so a switch plays the new
            form's field reveals again instead of waiting on the page's, which already played. */}
        <TabsContent value="login">
          <RevealTrigger>
            <LoginForm onDone={onDone} />
            <GoogleSignIn getReturnPath={getReturnPath} delay={STAGGER * 3} />
          </RevealTrigger>
        </TabsContent>
        <TabsContent value="signup">
          <RevealTrigger>
            <SignupForm onDone={onDone} />
            <GoogleSignIn getReturnPath={getReturnPath} delay={STAGGER * 4} />
          </RevealTrigger>
        </TabsContent>
      </Tabs>
    </>
  );
}

// Rises out of a line mask like the site's other headings on the first view; a tab switch just
// swaps the text.
function AuthHeading({ text }: { text: string }) {
  return (
    <h1 className="text-dark mt-2 mb-6 text-3xl font-semibold">
      <span className={MASK_CLASS}>
        <motion.span
          className="block"
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          transition={{ duration: DURATION.text, delay: AFTER_HEADING, ease: EASE_EXPO_OUT }}
        >
          {text}
        </motion.span>
      </span>
    </h1>
  );
}

// Runs a sign in or sign up call, then either leaves the form or says what went wrong.
function useAuthSubmit(onDone?: () => void) {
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
      if (onDone) {
        onDone();
        return;
      }

      // Back to the page that sent the user here (`?next=`), or home.
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(safeNextPath(next));
      router.refresh();
    } catch {
      setError(fallbackError);
    }
  }

  return { error, submit };
}

function LoginForm({ onDone }: { onDone?: () => void }) {
  const { error, submit } = useAuthSubmit(onDone);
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

function SignupForm({ onDone }: { onDone?: () => void }) {
  const { error, submit } = useAuthSubmit(onDone);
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
