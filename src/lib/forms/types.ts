/** What every form Server Action returns (SPEC §11.1). */
export type ActionResult =
  | { ok: true; notice?: "duplicate" | "waitlisted" }
  | {
      ok: false;
      fieldErrors?: Record<string, string[]>;
      formError?: string;
    };

export type FormAction = (
  previous: ActionResult | null,
  formData: FormData,
) => Promise<ActionResult>;
