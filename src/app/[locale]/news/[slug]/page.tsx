import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { Section, SectionHeading } from "@/components/layout/section";
import { photos, postPhotos } from "@/lib/constants/photos";
import { CmsImage } from "@/components/media/cms-image";
import { LeafFrame } from "@/components/media/leaf-frame";
import { publishablePosts, StoryList } from "@/components/sections/story-list";
import { Badge } from "@/components/ui/badge";
import { RichText } from "@/components/utility/rich-text";
import { ShareButtons } from "@/components/utility/share-buttons";
import { getPathname } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { routing } from "@/i18n/routing";
import { getPost, getSlugs } from "@/lib/content";
import { urlFor } from "@/lib/sanity/image";
import {
  absoluteUrl,
  articleJsonLd,
  breadcrumbJsonLd,
  JsonLd,
} from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const slugs = await getSlugs("post");
  return routing.locales.flatMap((locale) =>
    slugs.map(({ slug }) => ({ locale, slug: slug ?? "" })),
  );
}

const coverUrl = (asset: { _ref: string } | null | undefined) =>
  asset ? urlFor({ asset }).width(1200).height(630).fit("crop").url() : null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = toLocale(rawLocale);
  const post = await getPost(locale, slug);
  if (!post?.title) return {};
  return {
    ...pageMetadata({
      title: post.seo?.title ?? post.title,
      description: post.seo?.description ?? post.excerpt,
      path: `/news/${slug}`,
      locale,
      image: coverUrl(post.seo?.ogImage ?? post.image?.asset),
    }),
  };
}

export default async function ArticlePage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = toLocale(rawLocale);
  setRequestLocale(locale);
  const [t, post] = await Promise.all([
    getTranslations(),
    getPost(locale, slug),
  ]);
  if (!post?.title) notFound();
  const coverKey = postPhotos[slug];

  const category =
    post.category === "story" ||
    post.category === "campaign" ||
    post.category === "press"
      ? post.category
      : "news";
  const categoryLabel = (value: string | null) =>
    t(
      `News.categories.${value === "story" || value === "campaign" || value === "press" ? value : "news"}`,
    );
  const minutes = Math.max(1, Math.round((post.wordCount ?? 0) / 200));
  const path = getPathname({ href: `/news/${slug}`, locale });
  const related = publishablePosts(post.related);
  const meta = [
    post.author?.name && t("News.by", { name: post.author.name }),
    t("News.readingTime", { minutes }),
  ].filter(Boolean);

  return (
    <>
      <JsonLd
        data={articleJsonLd({
          title: post.title,
          description: post.excerpt,
          path,
          image: coverUrl(post.image?.asset),
          publishedAt: post.publishedAt,
          updatedAt: post._updatedAt,
          author: post.author?.name,
          locale,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("Header.nav.home"), path: "/" },
          { name: t("Header.nav.news"), path: "/news" },
          { name: post.title, path: `/news/${slug}` },
        ])}
      />
      {/* Shows how far through the article the reader is (modern browsers only). */}
      <div
        aria-hidden
        className="reading-progress fixed inset-x-0 top-0 z-40 h-1 bg-leaf-700"
      />
      <article>
        <Container className="max-w-4xl pt-8 pb-16 md:pt-12 md:pb-24">
          <Breadcrumbs
            label={t("Common.breadcrumbs")}
            items={[
              { label: t("Header.nav.home"), href: "/" },
              { label: t("Header.nav.news"), href: "/news" },
              { label: post.title },
            ]}
          />
          <header className="mt-6">
            <Badge>{t(`News.categories.${category}`)}</Badge>
            <h1 className="mt-4 type-h1 text-forest-900">{post.title}</h1>
            <p className="mt-4 type-small text-ink-600">
              {post.publishedAt && (
                <time dateTime={post.publishedAt}>
                  {formatDate(post.publishedAt, locale)}
                </time>
              )}
              {meta.map((item) => (
                <span key={item}> · {item}</span>
              ))}
            </p>
          </header>
          <LeafFrame className="parallax mt-8">
            <CmsImage
              image={post.image}
              fallback={
                coverKey && {
                  ...photos[coverKey],
                  alt: t(`Photos.${coverKey}`),
                }
              }
              placeholderLabel={post.title}
              ratio="16/9"
              sizes="(min-width: 896px) 832px, 100vw"
              priority
            />
          </LeafFrame>
          <RichText
            value={post.body}
            locale={locale}
            linkCardLabel={t("News.linkCard")}
            className="mt-10"
          />
          <div className="mt-12 border-t border-sand-200 pt-8">
            <ShareButtons
              url={absoluteUrl(path)}
              text={post.title}
              labels={{
                title: t("News.share"),
                whatsapp: t("News.shareOn", { network: "WhatsApp" }),
                facebook: t("News.shareOn", { network: "Facebook" }),
                x: t("News.shareOn", { network: "X" }),
                copy: t("News.copy"),
                copied: t("News.copied"),
              }}
            />
          </div>
        </Container>
      </article>

      {related.length > 0 && (
        <Section tone="sand-alt">
          <SectionHeading tone="sand-alt" title={t("News.related")} />
          <StoryList
            posts={related}
            locale={locale}
            categoryLabel={categoryLabel}
          />
        </Section>
      )}
    </>
  );
}
