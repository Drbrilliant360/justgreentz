"use client";

import { X } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";

const KEY = "jgtz-announcement-dismissed";
const listeners = new Set<() => void>();
let dismissedInMemory = false;

function isDismissed() {
  if (dismissedInMemory) return true;
  try {
    return window.sessionStorage.getItem(KEY) === "1";
  } catch {
    return false; // storage blocked (private mode, Opera Mini…)
  }
}
function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}
function dismiss() {
  dismissedInMemory = true;
  try {
    window.sessionStorage.setItem(KEY, "1");
  } catch {
    // remembered in memory only
  }
  listeners.forEach((listener) => listener());
}

/** Thin bar above the header, controlled by `siteSettings.announcementBar` (SPEC §7.1). */
export function AnnouncementBar({
  text,
  href,
  dismissLabel,
}: {
  text: string;
  href?: string;
  dismissLabel: string;
}) {
  const dismissed = useSyncExternalStore(subscribe, isDismissed, () => false);
  if (dismissed) return null;

  return (
    <div className="on-dark bg-forest-900 text-sand-50">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-5 md:px-8">
        <p className="py-2 type-small">
          {href ? (
            <Link
              href={href}
              className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-lime-300"
            >
              {text}
            </Link>
          ) : (
            text
          )}
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label={dismissLabel}
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-pill hover:bg-sand-50/15"
        >
          <X aria-hidden strokeWidth={1.75} className="size-5" />
        </button>
      </div>
    </div>
  );
}
