"use client";

import { useTranslations, type Messages } from "next-intl";
import { submitPartner } from "@/features/partners/actions";
import {
  ChoicesField,
  ErrorSummary,
  FormFooter,
  SelectField,
  SuccessPanel,
  TextAreaField,
  TextField,
} from "@/components/forms/fields";
import { useActionForm } from "@/components/forms/use-action-form";
import { orgTypes } from "@/lib/db/schema";
import { partnerInterests, partnerSchema } from "@/lib/validation/partner";

/** Partnership inquiry form (SPEC §11.4). */
export function PartnerForm() {
  const t = useTranslations();
  const f = useActionForm({
    formId: "partner",
    successEvent: "partner_submit_success",
    schema: partnerSchema,
    action: submitPartner,
    defaultValues: {
      organizationName: "",
      contactName: "",
      role: "",
      email: "",
      phone: "",
      orgType: "",
      interests: [],
      message: "",
      privacyConsent: false,
    },
  });

  if (f.state?.ok) {
    return (
      <SuccessPanel f={f} title={t("Partner.success.title")}>
        <p>{t("Partner.success.text")}</p>
      </SuccessPanel>
    );
  }

  const label = (name: keyof Messages["Partner"]["fields"]) =>
    t(`Partner.fields.${name}`);

  return (
    <form {...f.formProps} className="max-w-2xl space-y-6">
      <ErrorSummary
        f={f}
        fields={[
          ["organizationName", label("organizationName")],
          ["contactName", label("contactName")],
          ["role", label("role")],
          ["email", label("email")],
          ["phone", label("phone")],
          ["orgType", label("orgType")],
          ["interests", label("interests")],
          ["message", label("message")],
          ["privacyConsent", t("Forms.consentLabel")],
        ]}
      />
      <TextField
        f={f}
        name="organizationName"
        label={label("organizationName")}
        required
        autoComplete="organization"
        maxLength={160}
      />
      <div className="grid gap-6 md:grid-cols-2">
        <TextField
          f={f}
          name="contactName"
          label={label("contactName")}
          required
          autoComplete="name"
          maxLength={120}
        />
        <TextField
          f={f}
          name="role"
          label={label("role")}
          autoComplete="organization-title"
          maxLength={120}
        />
        <TextField
          f={f}
          name="email"
          label={label("email")}
          required
          type="email"
          autoComplete="email"
        />
        <TextField
          f={f}
          name="phone"
          kind="phone"
          label={label("phone")}
          hint={t("Forms.phoneHint")}
        />
      </div>
      <SelectField
        f={f}
        name="orgType"
        label={label("orgType")}
        required
        placeholder={t("Partner.choose")}
        options={orgTypes.map((value) => ({
          value,
          label: t(`Partner.orgTypes.${value}`),
        }))}
      />
      <ChoicesField
        f={f}
        name="interests"
        label={label("interests")}
        required
        columns={1}
        options={partnerInterests.map((value) => ({
          value,
          label: t(`Partner.interests.${value}`),
        }))}
      />
      <TextAreaField
        f={f}
        name="message"
        label={label("message")}
        required
        hint={t("Partner.hints.message")}
        maxLength={2000}
      />
      <FormFooter f={f} submitLabel={t("Partner.submit")} />
    </form>
  );
}
