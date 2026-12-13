"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { FormField, FormStatus, Honeypot } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import {
  contactSubjects,
  type ContactSubject as Subject,
} from "@/lib/validation/contact";
import { Input, PhoneInput, Select, Textarea } from "@/components/ui/input";

export type ContactFormLabels = {
  name: string;
  email: string;
  phone: string;
  phoneHint: string;
  subject: string;
  choose: string;
  subjects: Record<Subject, string>;
  message: string;
  send: string;
  required: string;
  soon: string;
};

/**
 * Contact form UI (SPEC §11.5). Phase 3 ships the interface only: the Server Action,
 * validation, spam protection and emails arrive in Phase 4, so submitting currently
 * shows an honest "opens soon" note and sends nothing.
 */
export function ContactForm({
  labels,
  consent,
}: {
  labels: ContactFormLabels;
  consent: ReactNode;
}) {
  // Links such as /contact?subject=school-visit preselect the subject.
  const requested = useSearchParams().get("subject")?.replace(/-/g, "_");
  const initialSubject =
    contactSubjects.find((subject) => subject === requested) ?? "";
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <form onSubmit={onSubmit} className="relative space-y-6" noValidate={false}>
      <FormField
        id="contact-name"
        label={labels.name}
        required
        requiredLabel={labels.required}
      >
        <Input
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          maxLength={120}
        />
      </FormField>
      <div className="grid gap-6 md:grid-cols-2">
        <FormField
          id="contact-email"
          label={labels.email}
          required
          requiredLabel={labels.required}
        >
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </FormField>
        <FormField
          id="contact-phone"
          label={labels.phone}
          requiredLabel={labels.required}
          hint={labels.phoneHint}
        >
          <PhoneInput
            id="contact-phone"
            name="phone"
            aria-describedby="contact-phone-hint"
          />
        </FormField>
      </div>
      <FormField
        id="contact-subject"
        label={labels.subject}
        required
        requiredLabel={labels.required}
      >
        <Select
          id="contact-subject"
          name="subject"
          defaultValue={initialSubject}
          required
        >
          <option value="" disabled>
            {labels.choose}
          </option>
          {contactSubjects.map((subject) => (
            <option key={subject} value={subject}>
              {labels.subjects[subject]}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField
        id="contact-message"
        label={labels.message}
        required
        requiredLabel={labels.required}
      >
        <Textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={2000}
        />
      </FormField>
      {consent}
      <Honeypot />
      <Button type="submit" size="lg">
        {labels.send}
      </Button>
      <div aria-live="polite">
        {submitted && <FormStatus variant="success" title={labels.soon} />}
      </div>
    </form>
  );
}
