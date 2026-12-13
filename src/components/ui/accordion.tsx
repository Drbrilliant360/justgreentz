"use client";

import { ChevronDown } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import type { ReactNode } from "react";

export type AccordionEntry = {
  id: string;
  question: ReactNode;
  answer: ReactNode;
};

/** FAQ-style accordion (Radix): arrow keys, Home/End, Enter/Space. */
export function Accordion({
  items,
  headingLevel = "h3",
}: {
  items: AccordionEntry[];
  headingLevel?: "h2" | "h3" | "h4";
}) {
  const Heading = headingLevel;
  return (
    <AccordionPrimitive.Root
      type="multiple"
      className="divide-y divide-sand-200 border-y border-sand-200"
    >
      {items.map((item) => (
        <AccordionPrimitive.Item key={item.id} value={item.id}>
          <AccordionPrimitive.Header asChild>
            <Heading>
              <AccordionPrimitive.Trigger className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-4 text-left type-h4 text-forest-900">
                {item.question}
                <ChevronDown
                  aria-hidden
                  strokeWidth={1.75}
                  className="size-6 shrink-0 transition-transform duration-250 ease-brand group-data-[state=open]:rotate-180"
                />
              </AccordionPrimitive.Trigger>
            </Heading>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="max-w-[68ch] pb-5 text-ink-900">
            {item.answer}
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
