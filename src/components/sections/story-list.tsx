import { StoryCard } from "@/components/cards/cards";
import { Reveal } from "@/components/media/reveal";
import { CmsImage, type CmsImageData } from "@/components/media/cms-image";
import {
  naturePhotos,
  storyFallbackPhotos,
} from "@/lib/constants/nature-photos";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export type PostCardData = {
  _id: string;
  slug: string | null;
  title: string | null;
  excerpt: string | null;
  category: string | null;
  publishedAt: string | null;
  image: CmsImageData;
};

/**
 * Landscape shown on a card whose post has no photo yet. Decorative (the title
 * carries the meaning), so the alt is empty.
 */
const fallbackPhoto = (index: number) => {
  const key = storyFallbackPhotos[index % storyFallbackPhotos.length];
  return key ? { ...naturePhotos[key], alt: "" } : undefined;
};

export const publishablePosts = (posts: PostCardData[] | null | undefined) =>
  (posts ?? []).filter((post) => post.title && post.slug);

/**
 * Story cards. With `scrollOnMobile` the row becomes a horizontal scroll-snap strip
 * with the next card peeking in (Home S8); otherwise a responsive grid.
 */
export function StoryList({
  posts,
  locale,
  categoryLabel,
  scrollOnMobile,
}: {
  posts: PostCardData[];
  locale: string;
  categoryLabel: (category: string | null) => string;
  scrollOnMobile?: boolean;
}) {
  return (
    <ul
      className={cn(
        scrollOnMobile
          ? "-mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0 md:pb-0"
          : "grid gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3",
      )}
    >
      {posts.map((post, index) => (
        <li
          key={post._id}
          className={cn(
            scrollOnMobile && "w-[80%] shrink-0 snap-start md:w-auto",
          )}
        >
          <Reveal index={index % 3} className="h-full">
            <StoryCard
              title={post.title ?? ""}
              excerpt={post.excerpt ?? ""}
              href={`/news/${post.slug}`}
              category={categoryLabel(post.category)}
              date={
                post.publishedAt ? formatDate(post.publishedAt, locale) : ""
              }
              dateTime={post.publishedAt ?? ""}
              image={
                <CmsImage
                  image={post.image}
                  placeholderLabel={post.title ?? ""}
                  fallback={fallbackPhoto(index)}
                  ratio="3/2"
                  sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 80vw"
                />
              }
            />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
