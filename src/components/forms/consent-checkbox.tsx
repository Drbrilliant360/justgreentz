import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { Checkbox } from "@/components/ui/choice";
import { Link } from "@/i18n/navigation";

/** Required privacy consent linking to the Privacy Notice (SPEC §11.1). */
export function ConsentCheckbox({
  id = "privacyConsent",
  error,
  ...props
}: { error?: string } & Omit<ComponentProps<"input">, "type">) {
  const t = useTranslations();
  return (
    <div>
      <Checkbox
        id={id}
        name="privacyConsent"
        aria-required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
        label={
          <>
            {t.rich("Forms.consent", {
              link: (chunks) => (
                <Link
                  href="/privacy"
                  className="font-bold text-leaf-700 underline underline-offset-4 hover:text-forest-900"
                >
                  {chunks}
                </Link>
              ),
            })}{" "}
            <span className="text-ink-600">{t("Common.required")}</span>
          </>
        }
      />
      {error && (
        <p id={`${id}-error`} className="type-small font-bold text-danger-700">
          {error}
        </p>
      )}
    </div>
  );
}
