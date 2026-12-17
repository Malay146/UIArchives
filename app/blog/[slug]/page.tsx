import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug, getAllPosts, getPostComponent } from "@/lib/blog";
import { getMdxComponents } from "@/components/blog/mdx-components";
import Link from "next/link";
import { PostRow } from "@/components/blog/post-row";
import { ArrowLeftGlyph18 } from "@/components/icons";
import { formatDate } from "@/components/blog/format";
import { AUTHOR } from "@/lib/author";
import { BlogCover } from "@/components/blog/cover";
import { toGenre } from "@/lib/journal-genres";
import { mentionedIn } from "@/lib/server/whats-new";
import { EntryList } from "@/components/collection/entry-list";
import { SponsorSlot } from "@/components/sponsor/sponsor-slot";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://uiarchives.com";

/** Posts that rank a list of things: heading pattern whose first group is the item's name. */
const LISTICLE_HEADINGS: Record<string, RegExp> = {
  "50-apis-for-real-products": /^### \d+\. (.+)$/gm,
  "best-react-ui-libraries-2026": /^## \d+\. ([^:\n]+)/gm,
};

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const post = getPostBySlug(resolvedParams.slug);
  if (!post) {
    return {
      title: "Post not found",
      robots: { index: false, follow: false },
    };
  }

  const {
    title,
    description,
    excerpt,
    date,
    coverImage,
    author,
    tags,
    category,
  } = post.frontmatter;
  const metaDesc = description || excerpt || "";
  const canonicalUrl = `${baseUrl}/blog/${post.slug}`;

  const keywords = [
    ...(tags || []),
    category || "Blog",
    "UIArchives",
    "Web Development",
    "UI Design",
  ];

  return {
    // The brand is already shown above the title in results; the layout suffix only pushes it past ~60 characters.
    title: { absolute: title },
    description: metaDesc,
    keywords: keywords.join(", "),
    authors: [{ name: author?.name ?? AUTHOR.name, url: `${baseUrl}${AUTHOR.url}` }],
    creator: author?.name ?? AUTHOR.name,
    publisher: "UIArchives",
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title,
      description: metaDesc,
      type: "article",
      publishedTime: date,
      modifiedTime: post.frontmatter.updated ?? date,
      url: canonicalUrl,
      siteName: "UIArchives",
      locale: "en_US",
      images: coverImage
        ? [
            {
              url: `${baseUrl}${coverImage}`,
              width: 1200,
              height: 630,
              alt: title,
            },
          ]
        : [
            {
              url: `${baseUrl}/og.png`,
              width: 1200,
              height: 630,
              alt: "UIArchives Default Image",
            },
          ],
      authors: [author?.name ?? AUTHOR.name],
      tags: tags,
    },
    twitter: {
      card: "summary_large_image",
      title: title,
      description: metaDesc,
      creator: "@pmalay694",
      site: "@pmalay694",
      images: coverImage ? [`${baseUrl}${coverImage}`] : [`${baseUrl}/og.png`],
    },
  };
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export default async function PostPage({ params }: PostPageProps) {
  const resolvedParams = await params;
  const post = getPostBySlug(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  const {
    title,
    description,
    excerpt,
    date,
    updated,
    category,
    tags,
    author: authorFm,
    coverImage,
  } = post.frontmatter;
  // Every post has a byline: the frontmatter author, or the site's curator.
  const author = authorFm ?? { name: AUTHOR.name };
  const metaDesc = description || excerpt || "";
  const Body = getPostComponent(post.slug);

  const mentioned = await mentionedIn(post.content);

  const allPosts = getAllPosts();
  let suggestions = allPosts.filter((p) => p.slug !== post.slug);
  const sameCategory = suggestions.filter(
    (p) => p.frontmatter.category === category,
  );
  const otherCategory = suggestions.filter(
    (p) => p.frontmatter.category !== category,
  );
  suggestions = [...sameCategory, ...otherCategory].slice(0, 2);

  const formattedDate = formatDate(date, "long");

  // Article JSON-LD
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${baseUrl}/blog/${post.slug}`,
    },
    headline: title,
    description: metaDesc,
    image: coverImage ? [`${baseUrl}${coverImage}`] : [`${baseUrl}/og.png`],
    datePublished: date,
    dateModified: updated ?? date,
    author: {
      "@type": "Person",
      "@id": `${baseUrl}/about#malay-patel`,
      name: author.name,
      url: `${baseUrl}${AUTHOR.url}`,
      sameAs: [AUTHOR.x, AUTHOR.github],
    },
    publisher: {
      "@type": "Organization",
      "@id": `${baseUrl}/#organization`,
      name: "UIArchives",
      logo: { "@type": "ImageObject", url: `${baseUrl}/faviconLight.png` },
    },
    isPartOf: { "@id": `${baseUrl}/#website` },
    keywords: tags ? tags.join(", ") : undefined,
    articleSection: category,
  };

  // FAQPage JSON-LD, read from the post's <FaqItem q="…">answer</FaqItem> blocks.
  const faqs = [...post.content.matchAll(/<FaqItem\s+q="([^"]+)"[^>]*>([\s\S]*?)<\/FaqItem>/g)].map((m) => ({
    q: m[1],
    a: m[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[`*_]/g, "")
      .replace(/\s+/g, " ")
      .trim(),
  }));
  const faqJsonLd = faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  // ItemList JSON-LD for ranked listicles, read from their numbered headings ("### 1. OpenAI", "## 2. Aceternity UI: The Tailwind Masters").
  const listItems = LISTICLE_HEADINGS[post.slug]
    ? [...post.content.matchAll(LISTICLE_HEADINGS[post.slug])].map((m) => m[1].replace(/[*`]/g, "").trim())
    : [];
  const itemListJsonLd = listItems.length
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: title,
        numberOfItems: listItems.length,
        itemListElement: listItems.map((name, i) => ({ "@type": "ListItem", position: i + 1, name })),
      }
    : null;

  // Breadcrumb JSON-LD
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "UIArchives",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Journal",
        item: `${baseUrl}/blog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: `${baseUrl}/blog/${post.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <article className="mx-auto max-w-[680px] px-4 pt-12 sm:px-6 sm:pt-16">
        <Link
          href="/blog"
          className="press -ml-1 inline-flex items-center gap-1.5 p-1 text-fg-2 transition-colors hover:text-fg"
        >
          <ArrowLeftGlyph18 aria-hidden="true" className="size-3" /> Journal
        </Link>

        <header className="mt-12 border-b pb-10">
          <p className="flex flex-wrap items-center gap-x-2 text-fg-3">
            <time dateTime={date} className="tabular-nums">
              {formattedDate}
            </time>
            {updated && updated !== date && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Updated <time dateTime={updated} className="tabular-nums">{formatDate(updated, "long")}</time>
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{post.readingTime}</span>
            <span aria-hidden="true">·</span>
            <span>{category}</span>
          </p>
          <h1 className="mt-3 text-[20px] leading-snug font-medium tracking-[-0.015em] text-balance">
            {title}
          </h1>
          {metaDesc && (
            <p className="mt-3 text-[15px] text-fg-2 text-pretty">{metaDesc}</p>
          )}
          {author && (
            <p className="mt-6">
              <span className="text-fg-3">Author</span>{" "}
              <span className="ml-1.5">{author.name}</span>
            </p>
          )}
        </header>

        <BlogCover
          title={title}
          genre={toGenre(category)}
          className="mt-10 rounded-lg shadow-[0_0_0_1px_var(--line)]"
        />

        <SponsorSlot spot="page" rotate={post.slug} className="mt-6" />

        <div className="mt-10">
          {Body ? <Body components={getMdxComponents()} /> : null}
        </div>

        {tags && tags.length > 0 && (
          <div className="mt-16 flex flex-wrap gap-x-3 gap-y-1 border-t pt-6 text-fg-3">
            {tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
        )}

        {mentioned.length > 0 && (
          <section className="mt-16" aria-labelledby="in-the-archive">
            <h2 id="in-the-archive" className="mb-3 text-fg-3">
              In the archive
            </h2>
            <EntryList entries={mentioned} />
          </section>
        )}
      </article>

      {/* Posts that end with <Explore> already show their own "Keep reading". */}
      {suggestions.length > 0 && !post.content.includes("<Explore") && (
        <section className="mx-auto mt-24 max-w-[1920px]">
          <h2 className="border-b px-4 pb-3 text-fg-3 sm:px-6">Keep reading</h2>
          <ul>
            {suggestions.map((s) => (
              <PostRow key={s.slug} post={s} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
