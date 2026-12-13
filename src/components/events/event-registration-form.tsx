"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { submitEventRegistration } from "@/app/actions/event-registration";
import {
  CheckField,
  ErrorSummary,
  FormFooter,
  SelectField,
  SuccessPanel,
  TextField,
} from "@/components/forms/fields";
import { useActionForm } from "@/components/forms/use-action-form";
import { Checkbox } from "@/components/ui/choice";
import { ageRanges } from "@/lib/db/schema";
import { eventRegistrationSchema } from "@/lib/validation/event-registration";

/**
 * Event registration form (SPEC §11.3). `summary` and `afterSuccess` are rendered on
 * the server (event details, calendar and share buttons) and shown in the success panel.
 */
export function EventRegistrationForm({
  eventId,
  summary,
  afterSuccess,
}: {
  eventId: string;
  summary: ReactNode;
  afterSuccess: ReactNode;
}) {
  const t = useTranslations();
  const f = useActionForm({
    formId: "register",
    successEvent: "event_register_success",
    schema: eventRegistrationSchema,
    action: submitEventRegistration,
    defaultValues: {
      eventId,
      fullName: "",
      phone: "",
      email: "",
      groupSize: "1",
      organization: "",
      ageRange: "",
      guardianConsent: false,
      whatsappOptIn: false,
      privacyConsent: false,
    },
  });
  const under18 = f.watch("ageRange") === "under_18";

  if (f.state?.ok) {
    if (f.state.notice === "duplicate") {
      return (
        <SuccessPanel f={f} title={t("Events.form.success.duplicate")}>
          {summary}
        </SuccessPanel>
      );
    }
    const waitlisted = f.state.notice === "waitlisted";
    return (
      <div className="space-y-6">
        <SuccessPanel
          f={f}
          title={t(
            waitlisted
              ? "Events.form.success.waitlistTitle"
              : "Events.form.success.title",
          )}
        >
          <p>
            {t(
              waitlisted
                ? "Events.form.success.waitlistText"
                : "Events.form.success.text",
            )}
          </p>
          {summary}
        </SuccessPanel>
        {afterSuccess}
      </div>
    );
  }

  const label = (
    name:
      | "fullName"
      | "phone"
      | "email"
      | "groupSize"
      | "organization"
      | "ageRange"
      | "guardianConsent"
      | "whatsappOptIn",
  ) => t(`Events.form.fields.${name}`);
  const guardianError = f.error("guardianConsent");

  return (
    <form {...f.formProps} className="max-w-2xl space-y-6">
      <ErrorSummary
        f={f}
        fields={[
          ["fullName", label("fullName")],
          ["phone", label("phone")],
          ["email", label("email")],
          ["groupSize", label("groupSize")],
          ["organization", label("organization")],
          ["ageRange", label("ageRange")],
          ["guardianConsent", label("guardianConsent")],
          ["privacyConsent", t("Forms.consentLabel")],
        ]}
      />
      <input type="hidden" {...f.register("eventId")} />
      <TextField
        f={f}
        name="fullName"
        label={label("fullName")}
        required
        autoComplete="name"
        maxLength={120}
      />
      <div className="grid gap-6 md:grid-cols-2">
        <TextField
          f={f}
          name="phone"
          kind="phone"
          label={label("phone")}
          required
          hint={t("Forms.phoneHint")}
        />
        <TextField
          f={f}
          name="email"
          label={label("email")}
          type="email"
          autoComplete="email"
          hint={t("Events.form.emailHint")}
        />
        <TextField
          f={f}
          name="groupSize"
          label={label("groupSize")}
          required
          type="number"
          inputMode="numeric"
          min={1}
          max={20}
          hint={t("Events.form.groupSizeHint")}
        />
        <SelectField
          f={f}
          name="ageRange"
          label={label("ageRange")}
          required
          placeholder={t("Volunteer.choose")}
          options={ageRanges.map((value) => ({
            value,
            label: t(`Volunteer.ageRanges.${value}`),
          }))}
        />
      </div>
      <TextField
        f={f}
        name="organization"
        label={label("organization")}
        autoComplete="organization"
        maxLength={160}
      />
      {under18 && (
        <div className="rounded-md bg-leaf-100 px-6 py-3">
          <Checkbox
            id={f.id("guardianConsent")}
            aria-required
            aria-invalid={guardianError ? true : undefined}
            aria-describedby={
              guardianError ? `${f.id("guardianConsent")}-error` : undefined
            }
            label={
              <>
                {label("guardianConsent")}{" "}
                <span className="text-ink-600">{f.requiredLabel}</span>
              </>
            }
            {...f.register("guardianConsent")}
          />
          {guardianError && (
            <p
              id={`${f.id("guardianConsent")}-error`}
              className="type-small font-bold text-danger-700"
            >
              {guardianError}
            </p>
          )}
        </div>
      )}
      <CheckField f={f} name="whatsappOptIn" label={label("whatsappOptIn")} />
      <FormFooter f={f} submitLabel={t("Events.form.submit")} />
    </form>
  );
}
