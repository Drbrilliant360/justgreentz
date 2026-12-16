import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Builds the `aria-describedby` value matching what `FormField` renders. */
export function describedBy(
  id: string,
  { hint, error }: { hint?: string; error?: string },
) {
  return (
    [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") ||
    undefined
  );
}

/**
 * Visible label + hint + error for one control (SPEC §11.1). Required fields are marked
 * with text, not colour. The control itself is passed as children with the same `id`.
 */
export function FormField({
  id,
  label,
  required,
  requiredLabel,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  required?: boolean;
  requiredLabel: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block type-small font-bold text-ink-900"
      >
        {label}{" "}
        {required && (
          <span className="font-medium text-ink-600">{requiredLabel}</span>
        )}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 type-small text-ink-600">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 flex items-center gap-1.5 type-small font-bold text-danger-700"
        >
          <CircleAlert
            aria-hidden
            strokeWidth={1.75}
            className="size-4 shrink-0"
          />
          {error}
        </p>
      )}
    </div>
  );
}

/** Success / error panel shown above or instead of a form. */
export function FormStatus({
  variant,
  title,
  children,
}: {
  variant: "success" | "error";
  title: string;
  children?: ReactNode;
}) {
  const Icon = variant === "success" ? CircleCheck : CircleAlert;
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      tabIndex={-1}
      className={cn(
        "rounded-md border-2 p-6",
        variant === "success"
          ? "border-leaf-700 bg-leaf-100 text-forest-900"
          : "border-danger-700 bg-white text-danger-700",
      )}
    >
      <p className="flex items-center gap-2 type-h4">
        <Icon
          aria-hidden
          strokeWidth={1.75}
          className={cn(
            "size-6 shrink-0",
            variant === "success" && "success-check",
          )}
        />
        {title}
      </p>
      {children && <div className="mt-2 text-ink-900">{children}</div>}
    </div>
  );
}

/** Spam trap: invisible to people, tempting to bots. Server rejects when filled. */
export function Honeypot() {
  return (
    <div aria-hidden className="sr-only">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
      />
    </div>
  );
}
