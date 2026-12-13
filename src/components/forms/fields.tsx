"use client";

import type { ComponentProps, ReactNode } from "react";
import { ConsentCheckbox } from "@/components/forms/consent-checkbox";
import {
  describedBy,
  FormField,
  FormStatus,
  Honeypot,
} from "@/components/forms/form-field";
import { TurnstileField } from "@/components/forms/turnstile-field";
import type { ActionForm } from "@/components/forms/use-action-form";
import { Button } from "@/components/ui/button";
import { Checkbox, CheckboxGroup } from "@/components/ui/choice";
import { Input, PhoneInput, Select, Textarea } from "@/components/ui/input";

type Common = {
  f: ActionForm;
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
};

function aria(f: ActionForm, name: string, required?: boolean, hint?: string) {
  const error = f.error(name);
  return {
    id: f.id(name),
    "aria-required": required || undefined,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": describedBy(f.id(name), { hint, error }),
  };
}

function Field({
  f,
  name,
  label,
  required,
  hint,
  children,
}: Common & { children: ReactNode }) {
  return (
    <FormField
      id={f.id(name)}
      label={label}
      required={required}
      requiredLabel={f.requiredLabel}
      hint={hint}
      error={f.error(name)}
    >
      {children}
    </FormField>
  );
}

export function TextField({
  f,
  name,
  label,
  required,
  hint,
  kind = "text",
  ...props
}: Common & { kind?: "text" | "phone" } & Omit<
    ComponentProps<"input">,
    "name" | "id"
  >) {
  const Control = kind === "phone" ? PhoneInput : Input;
  return (
    <Field f={f} name={name} label={label} required={required} hint={hint}>
      <Control
        {...props}
        {...aria(f, name, required, hint)}
        {...f.register(name)}
      />
    </Field>
  );
}

export function TextAreaField({
  f,
  name,
  label,
  required,
  hint,
  ...props
}: Common & Omit<ComponentProps<"textarea">, "name" | "id">) {
  return (
    <Field f={f} name={name} label={label} required={required} hint={hint}>
      <Textarea
        {...props}
        {...aria(f, name, required, hint)}
        {...f.register(name)}
      />
    </Field>
  );
}

export function SelectField({
  f,
  name,
  label,
  required,
  hint,
  placeholder,
  options,
}: Common & {
  placeholder: string;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <Field f={f} name={name} label={label} required={required} hint={hint}>
      <Select {...aria(f, name, required, hint)} {...f.register(name)}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

export function ChoicesField({
  f,
  name,
  label,
  required,
  hint,
  options,
  columns = 2,
}: Common & {
  options: readonly { value: string; label: string }[];
  columns?: 1 | 2;
}) {
  return (
    <CheckboxGroup
      id={f.id(name)}
      name={name}
      legend={label}
      required={required}
      requiredLabel={f.requiredLabel}
      hint={hint}
      error={f.error(name)}
      columns={columns}
      options={options}
      inputProps={f.register(name)}
    />
  );
}

export function CheckField({
  f,
  name,
  label,
}: {
  f: ActionForm;
  name: string;
  label: string;
}) {
  return <Checkbox id={f.id(name)} label={label} {...f.register(name)} />;
}

/**
 * Everything below the fields that all forms share: consent, honeypot, Turnstile,
 * the locale, and the submit button (disabled while the action is pending).
 */
export function FormFooter({
  f,
  submitLabel,
  consent = true,
}: {
  f: ActionForm;
  submitLabel: string;
  consent?: boolean;
}) {
  return (
    <>
      {consent && (
        <ConsentCheckbox
          id={f.id("privacyConsent")}
          error={f.error("privacyConsent")}
          {...f.register("privacyConsent")}
        />
      )}
      <Honeypot />
      <input type="hidden" name="locale" value={f.locale} />
      <TurnstileField
        label={f.securityLabel}
        locale={f.locale}
        resetSignal={f.state && !f.state.ok ? f.state : undefined}
      />
      <Button type="submit" size="lg" disabled={f.pending}>
        {f.pending ? f.sendingLabel : submitLabel}
      </Button>
    </>
  );
}

/**
 * Errors gathered at the top of the form; receives focus after a failed submission.
 * Each entry links to its field.
 */
export function ErrorSummary({
  f,
  fields,
}: {
  f: ActionForm;
  /** Field names in page order, with the label shown in the summary. */
  fields: readonly (readonly [name: string, label: string])[];
}) {
  const { focusSummaryNode } = f;
  const errors = fields
    .map(([name, label]) => ({ name, label, message: f.error(name) }))
    .filter((item) => item.message);
  const visible = errors.length > 0 || !!f.formError;
  return (
    <div ref={focusSummaryNode} tabIndex={-1} className="outline-none">
      {visible && (
        <FormStatus
          variant="error"
          title={
            errors.length > 0 ? f.summaryTitle(errors.length) : f.errorTitle
          }
        >
          {f.formError && <p>{f.formError}</p>}
          {errors.length > 0 && (
            <ul className="list-disc space-y-1 pl-5">
              {errors.map((item) => (
                <li key={item.name}>
                  <a
                    href={`#${f.id(item.name)}`}
                    className="font-bold text-danger-700 underline underline-offset-4"
                  >
                    {item.label}: {item.message}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </FormStatus>
      )}
    </div>
  );
}

/** Success panel that replaces the form and receives focus. */
export function SuccessPanel({
  f,
  title,
  children,
}: {
  f: ActionForm;
  title: string;
  children?: ReactNode;
}) {
  const { focusSuccessNode } = f;
  return (
    <div
      ref={focusSuccessNode}
      tabIndex={-1}
      className="max-w-2xl outline-none"
    >
      <FormStatus variant="success" title={title}>
        {children}
      </FormStatus>
    </div>
  );
}
