import { render } from "@react-email/render";
import { describe, expect, it } from "vitest";
import {
  eventConfirmation,
  eventNotify,
  eventWaitlist,
} from "@/emails/event-emails";
import { contactNotify } from "@/emails/contact-notify";
import { contactReceived } from "@/emails/contact-received";
import { newsletterConfirm } from "@/emails/newsletter-confirm";
import { partnerNotify } from "@/emails/partner-notify";
import { partnerReceived } from "@/emails/partner-received";
import { volunteerNotify } from "@/emails/volunteer-notify";
import { volunteerWelcome } from "@/emails/volunteer-welcome";

const rows = [
  ["Name", "Asha Juma"],
  ["Phone", "+255712345678"],
  ["Email", undefined],
] as const;

const eventDetails = {
  name: "Asha",
  title: "Beach cleanup",
  when: "6 Mar 2027, 09:00 EAT",
  where: "Coco Beach",
  people: 3,
  url: "https://example.org/events/beach-cleanup",
};

describe("email templates", () => {
  it.each(["en", "sw"] as const)(
    "render in %s with HTML and plain text",
    async (locale) => {
      const templates = [
        volunteerWelcome(locale, { name: "Asha" }),
        volunteerNotify(locale, { name: "Asha Juma", rows }),
        partnerReceived(locale, { name: "John" }),
        partnerNotify(locale, { name: "Example School", rows }),
        contactReceived(locale, { name: "Asha" }),
        contactNotify(locale, { name: "Asha", rows }),
        newsletterConfirm(locale, {
          confirmUrl: "https://example.org/newsletter/confirm?token=abc",
          unsubscribeUrl:
            "https://example.org/newsletter/unsubscribe?token=def",
        }),
        eventConfirmation(locale, eventDetails),
        eventWaitlist(locale, eventDetails),
        eventNotify(locale, { name: "Asha Juma", rows }),
      ];
      for (const { subject, body } of templates) {
        expect(subject.length).toBeGreaterThan(5);
        const html = await render(body);
        const text = await render(body, { plainText: true });
        expect(html).toContain(`<html lang="${locale}"`);
        expect(html).toContain("JustGreenTz");
        expect(text.length).toBeGreaterThan(40);
        // No payment wording, ever (SPEC §1.2).
        expect(`${subject} ${text}`.toLowerCase()).not.toMatch(
          /donat|changia|m-pesa/,
        );
      }
    },
  );

  it("uses Kiswahili copy for Kiswahili submissions", async () => {
    const text = await render(volunteerWelcome("sw", { name: "Asha" }).body, {
      plainText: true,
    });
    expect(text).toContain("Habari Asha");
    expect(text).toContain("Asante");
  });

  it("lists submitted fields in notifications and leaves out empty ones", async () => {
    const text = await render(
      volunteerNotify("en", { name: "Asha Juma", rows }).body,
      { plainText: true },
    );
    expect(text).toContain("Asha Juma");
    expect(text).toContain("+255712345678");
    expect(text).not.toContain("Email");
  });

  it("puts the confirm and unsubscribe links in the newsletter email", async () => {
    const text = await render(
      newsletterConfirm("en", {
        confirmUrl: "https://example.org/newsletter/confirm?token=abc",
        unsubscribeUrl: "https://example.org/newsletter/unsubscribe?token=def",
      }).body,
      { plainText: true },
    );
    expect(text).toContain("https://example.org/newsletter/confirm?token=abc");
    expect(text).toContain(
      "https://example.org/newsletter/unsubscribe?token=def",
    );
  });
});
