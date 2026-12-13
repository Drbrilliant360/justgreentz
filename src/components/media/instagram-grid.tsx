import { Play } from "lucide-react";
import Image from "next/image";
import type { InstagramPost } from "@/lib/instagram/api";

/** Six latest Instagram posts as square tiles linking to the post (SPEC §13). */
export function InstagramGrid({
  posts,
  fallbackAlt,
  videoLabel,
  externalLabel,
}: {
  posts: InstagramPost[];
  /** Used when a post has no caption. */
  fallbackAlt: string;
  videoLabel: string;
  externalLabel: string;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      {posts.map((post) => (
        <li key={post.id}>
          <a
            href={post.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block aspect-square overflow-hidden rounded-md bg-sand-200"
          >
            <Image
              src={post.imageUrl}
              alt={post.caption ? truncate(post.caption) : fallbackAlt}
              fill
              sizes="(min-width: 768px) 33vw, 50vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
            {post.isVideo && (
              <span className="absolute top-2 right-2 rounded-full bg-forest-900 p-2 text-sand-50">
                <Play aria-hidden className="size-4" />
                <span className="sr-only">{videoLabel}</span>
              </span>
            )}
            <span className="sr-only"> ({externalLabel})</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Captions can be very long; alt text should stay a short description. */
function truncate(text: string, max = 140) {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > max ? `${line.slice(0, max - 1).trimEnd()}…` : line;
}
