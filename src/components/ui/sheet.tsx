"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SheetProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: ReactNode;
  title: string;
  description: string;
  closeLabel: string;
  children: ReactNode;
  className?: string;
};

/**
 * Full-height side panel (Radix Dialog): focus is trapped, Esc closes, body scroll is
 * locked and focus returns to the trigger.
 */
export function Sheet({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  closeLabel,
  children,
  className,
}: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-forest-950/60" />
        <Dialog.Content
          className={cn(
            "fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-y-auto bg-sand-50 px-5 pt-4 pb-8 shadow-card",
            className,
          )}
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="type-eyebrow text-ink-600">
              {title}
            </Dialog.Title>
            <Dialog.Close
              aria-label={closeLabel}
              className="-mr-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-pill text-forest-900 hover:bg-leaf-100"
            >
              <X aria-hidden strokeWidth={1.75} className="size-6" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            {description}
          </Dialog.Description>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
