import type { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';
const locales = ['fr', 'ar', 'kab', 'en'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticPages = locales.flatMap((locale) => [
    { url: `${siteUrl}/${locale}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 1.0 },
    { url: `${siteUrl}/${locale}/courses`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.9 },
    { url: `${siteUrl}/${locale}/trainers`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.7 },
    { url: `${siteUrl}/${locale}/contact`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.5 },
  ]);

  // Dynamic course pages
  let coursePages: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${apiUrl}/courses?isPublished=true&limit=200&locale=fr`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      const courses = data.data?.items ?? [];
      coursePages = locales.flatMap((locale) =>
        courses.map((course: { slug: string; updatedAt: string }) => ({
          url: `${siteUrl}/${locale}/courses/${course.slug}`,
          lastModified: new Date(course.updatedAt),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        })),
      );
    }
  } catch {
    // Fail gracefully — don't crash the build
  }

  return [...staticPages, ...coursePages];
}
