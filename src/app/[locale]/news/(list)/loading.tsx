import { CardGridSkeleton } from "@/components/layout/card-grid-skeleton";

// In a route group so it covers the list only: on detail pages a loading screen
// would make missing items answer 200 instead of 404.
export default function Loading() {
  return <CardGridSkeleton />;
}
