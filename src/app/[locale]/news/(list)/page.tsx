import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Pagination } from "@/components/layout/pagination";
import { Section } from "@/components/layout/section";
import { CmsImage } from "@/components/media/cms-image";
import { LeafFrame } from "@/components/media/leaf-frame";
import { PageHero } from "@/components/sections/hero";
import { StoryList } from "@/components/sections/story-list";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { getPosts } from "@/lib/content";
import { naturePhotos } from "@/lib/constants/nature-photos";
import { pageHeroPhotos, photos } from "@/lib/constants/photos";
import { pageMetadata } from "@/lib/seo/metadata";
import { cn, formatDate } from "@/lib/utils";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; category?: string }>;
};

const PER_PAGE = 9;
const categories = ["news", "story", "campaign", "press"] as const;
type Category = (typeof categories)[number];
const toCategory = (value: string | null | undefined): Category | null =>
  categories.find((category) => category === value) ?? null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Pages.news" });
  return pageMetadata({
    title: t("title"),
    description: t("lede"),
    path: "/news",
    locale,
  });
}

export default async function NewsPage({ params, searchParams }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const query = await searchParams;
  const [t, all] = await Promise.all([getTranslations(), getPosts(locale)]);

  const category = toCategory(query.category);
  const filtered = category
    ? all.filter((post) => post.category === category)
    : all;
  // The newest post is featured on the first, unfiltered page only.
  const featured = !category ? filtered[0] : undefined;
  const rest = featured ? filtered.slice(1) : filtered;
  const pageCount = Math.max(1, Math.ceil(rest.length / PER_PAGE));
  const page = Math.min(
    Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1),
    pageCount,
  );
  const posts = rest.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const categoryLabel = (value: string | null) =>
    t(`News.categories.${toCategory(value) ?? "news"}`);
  const hrefFor = (
    target: number,
    targetCategory: Category | null = category,
  ) => {
    const search = new URLSearchParams();
    if (targetCategory) search.set("category", targetCategory);
    if (target > 1) search.set("page", String(target));
    const suffix = search.toString();
    return suffix ? `/news?${suffix}` : "/news";
  };
  const chips: { key: Category | "all"; href: string; active: boolean }[] = [
    { key: "all", href: hrefFor(1, null), active: !category },
    ...categories.map((key) => ({
      key,
      href: hrefFor(1, key),
      active: category === key,
    })),
  ];

  return (
    <>
      <PageHero
        image={photos[pageHeroPhotos.news]}
        title={t("Pages.news.title")}
        lede={t("Pages.news.lede")}
      />
      <Section>
        <nav aria-label={t("News.filterLabel")} className="mb-10">
          <ul className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li key={chip.key}>
                <Link
                  href={chip.href}
                  aria-current={chip.active ? "true" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-pill border border-forest-900 px-4 text-sm font-bold",
                    chip.active
                      ? "bg-forest-900 text-sand-50"
                      : "text-forest-900 hover:bg-leaf-100",
                  )}
                >
                  {t(`News.categories.${chip.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {featured && page === 1 && (
          <article className="group relative mb-12 grid items-center gap-6 md:grid-cols-2 md:gap-10">
            <LeafFrame>
              <CmsImage
                image={featured.image}
                placeholderLabel={featured.title ?? ""}
                fallback={{ ...naturePhotos.kilimanjaro, alt: "" }}
                ratio="3/2"
                sizes="(min-width: 768px) 50vw, 100vw"
                priority
              />
            </LeafFrame>
            <div>
              <Badge>{categoryLabel(featured.category)}</Badge>
              <h2 className="mt-3 type-h2 text-forest-900">
                <Link
                  href={`/news/${featured.slug}`}
                  className="rounded-sm underline-offset-4 group-hover:underline after:absolute after:inset-0 after:content-['']"
                >
                  {featured.title}
                </Link>
              </h2>
              {featured.excerpt && (
                <p className="mt-3 max-w-[68ch] type-body-lg text-ink-600">
                  {featured.excerpt}
                </p>
              )}
              {featured.publishedAt && (
                <time
                  dateTime={featured.publishedAt}
                  className="mt-4 block type-small text-ink-600"
                >
                  {formatDate(featured.publishedAt, locale)}
                </time>
              )}
            </div>
          </article>
        )}

        {posts.length > 0 && (
          <StoryList
            posts={posts}
            locale={locale}
            categoryLabel={categoryLabel}
          />
        )}
        {filtered.length === 0 && (
          <p className="type-body-lg text-ink-600">{t("News.empty")}</p>
        )}

        <div className="mt-12">
          <Pagination
            page={page}
            pageCount={pageCount}
            hrefFor={(target) => hrefFor(target)}
            labels={{
              nav: t("Common.pagination"),
              previous: t("Common.previous"),
              next: t("Common.next"),
              page: (target) => t("Common.page", { page: target }),
            }}
          />
        </div>
      </Section>
    </>
  );
}
