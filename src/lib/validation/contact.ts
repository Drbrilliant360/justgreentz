/** Contact form subjects (SPEC §10 `contact_messages.subject`). Shared by server and client. */
export const contactSubjects = [
  "general",
  "volunteering",
  "school_visit",
  "partnership",
  "media",
  "other",
] as const;
export type ContactSubject = (typeof contactSubjects)[number];
