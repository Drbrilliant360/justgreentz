import { getTranslations } from "next-intl/server";
import { FormStatus } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/**
 * Stand-in for the volunteer and partner forms until Phase 4 wires them to the
 * database: an honest "opens soon" note with a route to the contact page.
 */
export async function SignUpSoon({
  subject,
}: {
  subject: "volunteering" | "partnership";
}) {
  const t = await getTranslations("GetInvolved");
  return (
    <div className="max-w-2xl">
      <FormStatus variant="success" title={t("formSoon")} />
      <Button asChild className="mt-6">
        <Link href={{ pathname: "/contact", query: { subject } }}>
          {t("contactCta")}
        </Link>
      </Button>
    </div>
  );
}
