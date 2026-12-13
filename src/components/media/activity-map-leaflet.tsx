"use client";

import "leaflet/dist/leaflet.css";
import { latLngBounds } from "leaflet";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { Link } from "@/i18n/navigation";

export type MapLocation = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  meta?: string;
  program?: { title: string; href: string };
};

const TANZANIA: [number, number] = [-6.37, 34.89];

export default function ActivityMapLeaflet({
  locations,
}: {
  locations: MapLocation[];
}) {
  const bounds =
    locations.length > 1
      ? latLngBounds(
          locations.map((location) => [location.lat, location.lng]),
        ).pad(0.2)
      : undefined;
  const only = locations[0];

  return (
    <MapContainer
      bounds={bounds}
      center={bounds ? undefined : only ? [only.lat, only.lng] : TANZANIA}
      zoom={bounds ? undefined : only ? 11 : 6}
      scrollWheelZoom={false}
      className="size-full"
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {locations.map((location) => (
        // Colours come from the .activity-pin class (design tokens), not Leaflet options.
        <CircleMarker
          key={location.id}
          center={[location.lat, location.lng]}
          radius={9}
          pathOptions={{ className: "activity-pin" }}
        >
          <Popup>
            <strong>{location.name}</strong>
            {location.meta && <span className="block">{location.meta}</span>}
            {location.program && (
              <Link href={location.program.href}>{location.program.title}</Link>
            )}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
