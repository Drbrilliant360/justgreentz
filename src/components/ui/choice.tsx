import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ChoiceProps = Omit<ComponentProps<"input">, "type"> & { label: ReactNode };

const boxClasses =
  "mt-0.5 size-6 shrink-0 cursor-pointer border border-ink-600 bg-white accent-leaf-700 aria-invalid:border-2 aria-invalid:border-danger-700";

/** A single checkbox with its label. The whole row is a 44px+ target. */
export function Checkbox({ label, className, id, ...props }: ChoiceProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex min-h-11 cursor-pointer items-start gap-3 py-2",
        className,
      )}
    >
      <input
        id={id}
        type="checkbox"
        className={cn(boxClasses, "rounded-xs")}
        {...props}
      />
      <span className="type-body">{label}</span>
    </label>
  );
}

export function Radio({ label, className, id, ...props }: ChoiceProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex min-h-11 cursor-pointer items-start gap-3 py-2",
        className,
      )}
    >
      <input
        id={id}
        type="radio"
        className={cn(boxClasses, "rounded-pill")}
        {...props}
      />
      <span className="type-body">{label}</span>
    </label>
  );
}

type GroupProps = {
  /** Id of the fieldset, so an error summary can link to the group. */
  id?: string;
  /** Extra props for every input, e.g. react-hook-form's `register()` result. */
  inputProps?: Omit<ComponentProps<"input">, "type" | "id" | "value">;
  legend: ReactNode;
  name: string;
  options: readonly { value: string; label: ReactNode }[];
  required?: boolean;
  requiredLabel: string;
  error?: string;
  hint?: string;
  columns?: 1 | 2;
  defaultValue?: string | readonly string[];
};

function ChoiceGroup({
  type,
  id,
  inputProps,
  legend,
  name,
  options,
  required,
  requiredLabel,
  error,
  hint,
  columns = 1,
  defaultValue,
}: GroupProps & { type: "checkbox" | "radio" }) {
  const describedBy =
    [hint && `${name}-hint`, error && `${name}-error`]
      .filter(Boolean)
      .join(" ") || undefined;
  const selected = ([] as string[]).concat(defaultValue ?? []);
  const Item = type === "checkbox" ? Checkbox : Radio;

  return (
    <fieldset
      id={id}
      tabIndex={id ? -1 : undefined}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
    >
      <legend className="mb-1 type-small font-bold text-ink-900">
        {legend}{" "}
        {required && (
          <span className="font-medium text-ink-600">{requiredLabel}</span>
        )}
      </legend>
      {hint && (
        <p id={`${name}-hint`} className="type-small text-ink-600">
          {hint}
        </p>
      )}
      <div className={cn("grid gap-x-6", columns === 2 && "sm:grid-cols-2")}>
        {options.map((option) => (
          <Item
            key={option.value}
            id={`${name}-${option.value}`}
            name={name}
            value={option.value}
            label={option.label}
            defaultChecked={
              inputProps ? undefined : selected.includes(option.value)
            }
            required={type === "radio" ? required : undefined}
            {...inputProps}
          />
        ))}
      </div>
      {error && (
        <p
          id={`${name}-error`}
          className="mt-1 type-small font-bold text-danger-700"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function CheckboxGroup(props: GroupProps) {
  return <ChoiceGroup type="checkbox" {...props} />;
}

export function RadioGroup(props: GroupProps) {
  return <ChoiceGroup type="radio" {...props} />;
}
