# SEO

## Strategy

- All public pages use **Server-Side Rendering (SSR)** or **Incremental Static Regeneration (ISR)**
- Rich metadata on every page (title, description, Open Graph, Twitter Card)
- Structured data (JSON-LD) on key pages
- Sitemap and robots.txt auto-generated
- Canonical URLs on all pages
- `hreflang` alternate links for multilingual pages

---

## Metadata per Page

Use Next.js `generateMetadata` for dynamic metadata:

```typescript
// app/[locale]/courses/[slug]/page.tsx
import { type Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({
  params: { locale, slug },
}: PageProps): Promise<Metadata> {
  const course = await getCourseBySlug(slug, locale);
  const t = await getTranslations({ locale, namespace: 'courses' });

  if (!course) return { title: t('notFound.title') };

  const description = course.translation.description.slice(0, 160);

  return {
    title: `${course.translation.title} | École`,
    description,
    keywords: [course.translation.title, course.category.name, 'formation', 'Algérie'],
    authors: [{ name: 'École' }],
    openGraph: {
      title: course.translation.title,
      description,
      type: 'article',
      url: `/${locale}/courses/${slug}`,
      images: [{ url: course.thumbnailUrl ?? '/og-default.jpg', width: 1200, height: 630 }],
      locale: locale === 'ar' ? 'ar_DZ' : locale === 'fr' ? 'fr_DZ' : 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: course.translation.title,
      description,
      images: [course.thumbnailUrl ?? '/og-default.jpg'],
    },
    alternates: {
      canonical: `/${locale}/courses/${slug}`,
      languages: {
        'fr': `/fr/courses/${slug}`,
        'ar': `/ar/courses/${slug}`,
        'en': `/en/courses/${slug}`,
      },
    },
  };
}
```

### Global Metadata (layout.tsx)

```typescript
// app/[locale]/layout.tsx
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL!),
  title: {
    template: '%s | École',
    default: 'École — Plateforme de Formation',
  },
  description: 'Découvrez nos formations professionnelles en Algérie.',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};
```

---

## Structured Data (JSON-LD)

### Course Page
```tsx
// components/seo/CourseJsonLd.tsx
export function CourseJsonLd({ course }: { course: Course }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.translation.title,
    description: course.translation.description,
    provider: {
      '@type': 'Organization',
      name: 'École',
      sameAs: process.env.NEXT_PUBLIC_SITE_URL,
    },
    hasCourseInstance: course.sessions.map((session) => ({
      '@type': 'CourseInstance',
      courseMode: 'Onsite',
      startDate: session.startDate,
      endDate: session.endDate,
      location: {
        '@type': 'Place',
        name: session.location,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
```

### Trainer Page
```tsx
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: trainer.displayName,
  jobTitle: trainer.title,
  description: trainer.bio,
  image: trainer.photoUrl,
  worksFor: {
    '@type': 'Organization',
    name: 'École',
  },
};
```

### Organization (Home Page)
```tsx
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'École',
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  address: { '@type': 'PostalAddress', addressCountry: 'DZ' },
};
```

---

## Sitemap

```typescript
// app/sitemap.ts
import { type MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const courses = await getPublishedCourses();
  const trainers = await getPublishedTrainers();
  const locales = ['fr', 'ar', 'kab', 'en'];

  const staticPages = locales.flatMap((locale) => [
    { url: `${siteUrl}/${locale}`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/${locale}/courses`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/${locale}/trainers`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${siteUrl}/${locale}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
  ]);

  const coursePages = locales.flatMap((locale) =>
    courses.map((course) => ({
      url: `${siteUrl}/${locale}/courses/${course.slug}`,
      lastModified: course.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))
  );

  return [...staticPages, ...coursePages];
}
```

---

## robots.txt

```typescript
// app/robots.ts
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
```

---

## URL Structure

```
/{locale}/                           ← Homepage
/{locale}/courses                    ← Course catalog
/{locale}/courses/{slug}             ← Course detail
/{locale}/courses/{slug}/apply       ← Application form
/{locale}/trainers                   ← Trainer list
/{locale}/trainers/{slug}            ← Trainer profile
/{locale}/contact                    ← Contact page
```

Rules:
- Slugs are lowercase, hyphen-separated, SEO-friendly
- Slugs are unique and stable (changing a slug breaks indexed URLs)
- Redirects (308) required when slugs change

---

## Core Web Vitals

See `performance.md` for detailed performance targets.

Key SEO-relevant measures:
- Avoid layout shift from images (explicit `width`/`height`)
- Fonts loaded via `next/font` (no FOUT)
- Minimize blocking resources
- First Contentful Paint < 1.8s

---

## Checklist (per page)

- [ ] Unique `<title>` tag (60–70 chars)
- [ ] `<meta name="description">` (150–160 chars)
- [ ] Open Graph tags (`og:title`, `og:description`, `og:image`, `og:url`)
- [ ] Twitter Card tags
- [ ] Canonical URL
- [ ] `hreflang` alternate links for all locales
- [ ] JSON-LD structured data (where applicable)
- [ ] Semantic H1 (one per page, matches title)
- [ ] Optimized images (WebP, correct dimensions)
- [ ] No broken links
- [ ] Mobile-friendly (responsive design)
