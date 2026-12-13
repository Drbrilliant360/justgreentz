import { getTranslations } from "next-intl/server";
import { site } from "@/lib/constants/site";
import { MessageCircle } from "lucide-react";

/** Floating WhatsApp button. Renders nothing until a number is configured (SPEC §7.4). */
export async function WhatsAppButton({
  number = site.whatsappNumber,
}: {
  number?: string | null;
}) {
  if (!number) return null;
  const t = await getTranslations("WhatsApp");

  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent(t("prefill"))}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("label")}
      data-analytics="whatsapp_click"
      className="fixed right-4 bottom-[calc(1rem+var(--sticky-bar-offset,0px))] z-30 inline-flex size-14 items-center justify-center rounded-pill bg-leaf-700 text-white shadow-card transition-colors duration-150 ease-brand hover:bg-forest-900 md:right-6 md:bottom-6"
    >
      <MessageCircle aria-hidden strokeWidth={1.75} className="size-7" />
    </a>
  );
}
