import { Eye } from "lucide-react";

import Reveal from "@/components/shared/reveal";

// Stays on every admin page, so a demo visitor knows up front why saving won't work.
export default function DemoNotice() {
  return (
    <Reveal className="bg-surface border-primary mb-10 flex gap-4 border-l-2 p-5 md:p-6">
      <Eye className="text-primary mt-0.5 size-5 shrink-0" />
      <div>
        <p className="text-dark font-medium">You are in the demo admin account</p>
        <p className="text-ink-muted mt-1 text-sm">
          Look around as much as you like. Saving and deleting are switched off on the server for
          this account, because its login is public. The store owner&apos;s admin account can do
          both.
        </p>
      </div>
    </Reveal>
  );
}
