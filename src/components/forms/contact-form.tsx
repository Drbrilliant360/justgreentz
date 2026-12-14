"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { submitContact } from "@/features/contact/actions";
import {
  ErrorSummary,
  FormFooter,
  SelectField,
  SuccessPanel,
  TextAreaField,
  TextField,
} from "@/components/forms/fields";
import { useActionForm } from "@/components/forms/use-action-form";
import { contactSchema, contactSubjects } from "@/lib/validation/contact";

/** Contact form (SPEC §11.5). Links such as /contact?subject=school-visit preselect the subject. */
export function ContactForm() {
  const t = useTranslations();
  const requested = useSearchParams().get("subject")?.replace(/-/g, "_");
  const f = useActionForm({
    formId: "contact",
    successEvent: "contact_submit_success",
    schema: contactSchema,
    action: submitContact,
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: contactSubjects.find((subject) => subject === requested) ?? "",
      message: "",
      privacyConsent: false,
    },
  });

  if (f.state?.ok) {
    return (
      <SuccessPanel f={f} title={t("Contact.success.title")}>
        <p>{t("Contact.success.text")}</p>
      </SuccessPanel>
    );
  }

  return (
    <form {...f.formProps} className="space-y-6">
      <ErrorSummary
        f={f}
        fields={[
          ["name", t("Contact.name")],
          ["email", t("Contact.email")],
          ["phone", t("Contact.phone")],
          ["subject", t("Contact.subject")],
          ["message", t("Contact.message")],
          ["privacyConsent", t("Forms.consentLabel")],
        ]}
      />
      <TextField
        f={f}
        name="name"
        label={t("Contact.name")}
        required
        autoComplete="name"
        maxLength={120}
      />
      <div className="grid gap-6 md:grid-cols-2">
        <TextField
          f={f}
          name="email"
          label={t("Contact.email")}
          required
          type="email"
          autoComplete="email"
        />
        <TextField
          f={f}
          name="phone"
          kind="phone"
          label={t("Contact.phone")}
          hint={t("Forms.phoneHint")}
        />
      </div>
      <SelectField
        f={f}
        name="subject"
        label={t("Contact.subject")}
        required
        placeholder={t("Contact.choose")}
        options={contactSubjects.map((subject) => ({
          value: subject,
          label: t(`Contact.subjects.${subject}`),
        }))}
      />
      <TextAreaField
        f={f}
        name="message"
        label={t("Contact.message")}
        required
        hint={t("Contact.messageHint")}
        maxLength={2000}
      />
      <FormFooter f={f} submitLabel={t("Contact.send")} />
    </form>
  );
}
