"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { MapLocation } from "./activity-map-leaflet";

const LeafletMap = dynamic(() => import("./activity-map-leaflet"), {
  ssr: false,
});

/**
 * Activity map (SPEC §8.4). Leaflet and the OSM tiles are only downloaded once the map
 * scrolls near the viewport, so they never cost mobile data on first load. The
 * accessible alternative (the list of locations) is rendered by the page.
 */
export function ActivityMap({
  locations,
  labels,
}: {
  locations: MapLocation[];
  labels: { map: string; loading: string };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={labels.map}
      className="relative aspect-4/3 overflow-hidden rounded-leaf bg-water-100 md:aspect-video"
    >
      {visible ? (
        <LeafletMap locations={locations} />
      ) : (
        <p className="absolute inset-0 flex items-center justify-center type-small text-water-800">
          {labels.loading}
        </p>
      )}
    </div>
  );
}
