import { Container } from "@/components/layout/container";

/**
 * Skeleton matching the card grid layouts — no full-page spinner (SPEC §8.10).
 * Use it from a route-level loading.tsx on list pages (news, events). Do not add a
 * loading.tsx at the [locale] level: streaming there makes not-found pages answer 200.
 */
export function CardGridSkeleton() {
  return (
    <Container className="py-16 md:py-24" aria-busy="true">
      <div className="h-10 w-2/3 max-w-md animate-pulse rounded-sm bg-sand-200" />
      <div className="mt-4 h-5 w-full max-w-xl animate-pulse rounded-sm bg-sand-200" />
      <div className="mt-12 grid gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-leaf bg-white shadow-card"
          >
            <div className="aspect-4/3 animate-pulse bg-sand-200" />
            <div className="space-y-3 p-6">
              <div className="h-6 w-3/4 animate-pulse rounded-sm bg-sand-200" />
              <div className="h-4 w-full animate-pulse rounded-sm bg-sand-200" />
              <div className="h-4 w-2/3 animate-pulse rounded-sm bg-sand-200" />
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
