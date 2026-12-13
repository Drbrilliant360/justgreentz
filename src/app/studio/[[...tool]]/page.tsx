import { isSanityConfigured } from "@/sanity/env";
import { Studio } from "./studio";

export const dynamic = "force-static";
export { viewport } from "next-sanity/studio";

/*
 * The Studio is an editor tool outside the public, localized site, so its one
 * setup notice is English-only by design.
 */
export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main
        style={{
          fontFamily: "system-ui, sans-serif",
          maxWidth: "40rem",
          margin: "4rem auto",
          padding: "0 1.25rem",
        }}
      >
        <h1>Studio is not configured yet</h1>
        <p>
          Set <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> and{" "}
          <code>NEXT_PUBLIC_SANITY_DATASET</code> (see <code>.env.example</code>
          ) and restart the app.
        </p>
      </main>
    );
  }
  return <Studio />;
}
