import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "JustGreenTz Studio",
  robots: { index: false, follow: false },
};

/** Sanity Studio has its own document shell, separate from the public site's locale layout. */
export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
