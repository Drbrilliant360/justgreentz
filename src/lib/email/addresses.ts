import { env } from "@/lib/env";

/** The JGTZ team inbox for internal notifications, when configured. */
export function contactNotifyAddress(): string | undefined {
  return env.EMAIL_NOTIFY_TO;
}
