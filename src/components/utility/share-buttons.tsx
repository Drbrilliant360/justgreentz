"use client";

import { Check, Link2, MessageCircle, Share2 } from "lucide-react";
import { useState } from "react";

type Labels = {
  title: string;
  whatsapp: string;
  facebook: string;
  x: string;
  copy: string;
  copied: string;
};

const itemClasses =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border border-ink-600 px-4 text-sm font-bold text-forest-900 transition-[color,background-color,translate,box-shadow] duration-200 ease-brand hover:shadow-card motion-safe:hover:-translate-y-0.5 active:translate-y-0 hover:bg-leaf-100";

/** Share links (WhatsApp first — SPEC §8.6) plus copy link. Plain links, no SDKs. */
export function ShareButtons({
  url,
  text,
  labels,
}: {
  url: string;
  text: string;
  labels: Labels;
}) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const links = [
    {
      label: labels.whatsapp,
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
      icon: MessageCircle,
    },
    {
      label: labels.facebook,
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: Share2,
    },
    {
      label: labels.x,
      name: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodeURIComponent(text)}`,
      icon: Share2,
    },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard unavailable (older browsers, insecure context): the URL stays visible in the address bar.
    }
  }

  return (
    <div>
      <h2 className="mb-3 type-eyebrow text-ink-600">{labels.title}</h2>
      <ul className="flex flex-wrap gap-2">
        {links.map(({ label, name, href, icon: Icon }) => (
          <li key={name}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={itemClasses}
            >
              <Icon aria-hidden strokeWidth={1.75} className="size-5" />
              <span aria-hidden>{name}</span>
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={copy} className={itemClasses}>
            {copied ? (
              <Check aria-hidden strokeWidth={1.75} className="size-5" />
            ) : (
              <Link2 aria-hidden strokeWidth={1.75} className="size-5" />
            )}
            <span aria-live="polite">
              {copied ? labels.copied : labels.copy}
            </span>
          </button>
        </li>
      </ul>
    </div>
  );
}
