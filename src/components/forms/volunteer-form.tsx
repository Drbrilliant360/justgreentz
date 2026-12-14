"use client";

import { MessageCircle } from "lucide-react";
import { useTranslations, type Messages } from "next-intl";
import { submitVolunteer } from "@/features/volunteers/actions";
import {
  CheckField,
  ChoicesField,
  ErrorSummary,
  FormFooter,
  SelectField,
  SuccessPanel,
  TextAreaField,
  TextField,
} from "@/components/forms/fields";
import { useActionForm } from "@/components/forms/use-action-form";
import { Button } from "@/components/ui/button";
import { ageRanges } from "@/lib/db/schema";
import { regions } from "@/lib/constants/regions";
import {
  availabilityOptions,
  generalInterests,
  howHeardOptions,
  volunteerSchema,
} from "@/lib/validation/volunteer";

/** Volunteer sign-up form (SPEC §11.2). `programs` come from the CMS. */
export function VolunteerForm({
  programs,
  whatsappGroupUrl,
}: {
  programs: readonly { value: string; label: string }[];
  whatsappGroupUrl?: string | null;
}) {
  const t = useTranslations();
  const f = useActionForm({
    formId: "volunteer",
    successEvent: "volunteer_submit_success",
    schema: volunteerSchema,
    action: submitVolunteer,
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      ageRange: "",
      guardianName: "",
      guardianPhone: "",
      region: "",
      institution: "",
      interests: [],
      availability: [],
      skills: "",
      howHeard: "",
      whatsappOptIn: false,
      privacyConsent: false,
    },
  });
  const under18 = f.watch("ageRange") === "under_18";

  if (f.state?.ok) {
    return f.state.notice === "duplicate" ? (
      <SuccessPanel f={f} title={t("Volunteer.duplicate")} />
    ) : (
      <SuccessPanel f={f} title={t("Volunteer.success.title")}>
        <p>{t("Volunteer.success.text")}</p>
        {whatsappGroupUrl && (
          <Button asChild variant="secondary" className="mt-4">
            <a
              href={whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle aria-hidden strokeWidth={1.75} />
              {t("Volunteer.success.whatsappGroup")}
            </a>
          </Button>
        )}
      </SuccessPanel>
    );
  }

  const label = (name: keyof Messages["Volunteer"]["fields"]) =>
    t(`Volunteer.fields.${name}`);

  return (
    <form {...f.formProps} className="max-w-2xl space-y-6">
      <ErrorSummary
        f={f}
        fields={[
          ["fullName", label("fullName")],
          ["phone", label("phone")],
          ["email", label("email")],
          ["ageRange", label("ageRange")],
          ["guardianName", label("guardianName")],
          ["guardianPhone", label("guardianPhone")],
          ["region", label("region")],
          ["institution", label("institution")],
          ["interests", label("interests")],
          ["availability", label("availability")],
          ["skills", label("skills")],
          ["howHeard", label("howHeard")],
          ["privacyConsent", t("Forms.consentLabel")],
        ]}
      />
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
        />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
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
        <SelectField
          f={f}
          name="region"
          label={label("region")}
          required
          placeholder={t("Volunteer.choose")}
          options={regions.map((value) => ({ value, label: value }))}
        />
      </div>
      {under18 && (
        <div className="space-y-6 rounded-md bg-leaf-100 p-6">
          <p className="text-ink-900">{t("Volunteer.hints.guardian")}</p>
          <div className="grid gap-6 md:grid-cols-2">
            <TextField
              f={f}
              name="guardianName"
              label={label("guardianName")}
              required
              maxLength={120}
            />
            <TextField
              f={f}
              name="guardianPhone"
              kind="phone"
              autoComplete="off"
              label={label("guardianPhone")}
              required
              hint={t("Forms.phoneHint")}
            />
          </div>
        </div>
      )}
      <TextField
        f={f}
        name="institution"
        label={label("institution")}
        autoComplete="organization"
        maxLength={160}
      />
      <ChoicesField
        f={f}
        name="interests"
        label={label("interests")}
        required
        options={[
          ...programs,
          ...generalInterests.map((value) => ({
            value,
            label: t(`Volunteer.interests.${value}`),
          })),
        ]}
      />
      <ChoicesField
        f={f}
        name="availability"
        label={label("availability")}
        required
        options={availabilityOptions.map((value) => ({
          value,
          label: t(`Volunteer.availability.${value}`),
        }))}
      />
      <TextAreaField
        f={f}
        name="skills"
        label={label("skills")}
        hint={t("Volunteer.hints.skills")}
        maxLength={500}
        rows={3}
      />
      <SelectField
        f={f}
        name="howHeard"
        label={label("howHeard")}
        placeholder={t("Volunteer.choose")}
        options={howHeardOptions.map((value) => ({
          value,
          label: t(`Volunteer.howHeard.${value}`),
        }))}
      />
      <CheckField f={f} name="whatsappOptIn" label={label("whatsappOptIn")} />
      <FormFooter f={f} submitLabel={t("Volunteer.submit")} />
    </form>
  );
}
