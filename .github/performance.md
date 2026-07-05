# Performance

## Frontend Performance Targets

| Metric | Target |
|---|---|
| Largest Contentful Paint (LCP) | < 2.5s |
| First Input Delay (FID) / INP | < 100ms |
| Cumulative Layout Shift (CLS) | < 0.1 |
| Time to First Byte (TTFB) | < 800ms |
| Total Bundle Size (initial JS) | < 200KB gzipped |

---

## Rendering Strategy

| Page Type | Strategy | Why |
|---|---|---|
| Homepage | `generateStaticParams` + ISR (revalidate: 3600) | High traffic, low churn |
| Course catalog | ISR (revalidate: 300) | Moderate churn |
| Course detail | ISR (revalidate: 300) + `generateStaticParams` | SEO critical |
| Admin pages | Dynamic (no cache) | User-specific, auth-gated |
| Application form | Dynamic | No caching needed |

---

## Image Optimization

```tsx
// ✅ CORRECT — always use next/image
import Image from 'next/image';

<Image
  src={trainer.photoUrl}
  alt={trainer.displayName}
  width={400}
  height={400}
  className="rounded-full"
  priority={isAboveFold}
  loading={isAboveFold ? 'eager' : 'lazy'}
/>

// ❌ WRONG — raw img tag
<img src={trainer.photoUrl} />
```

Rules:
- Set `priority` only on above-the-fold images (LCP candidates)
- Use `loading="lazy"` on below-fold images
- Define explicit `width` and `height` to prevent CLS
- Use WebP format; configure `next.config.ts` image domains
- Serve from CDN in production

---

## Font Optimization

```typescript
// ✅ CORRECT — next/font (zero CLS, no FOUT)
import { Inter, Noto_Sans_Arabic } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const notoArabic = Noto_Sans_Arabic({ subsets: ['arabic'], variable: '--font-arabic', display: 'swap' });

// ❌ WRONG — CDN import
<link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet" />
```

---

## Code Splitting & Lazy Loading

```tsx
// ✅ Lazy-load heavy components (charts, rich text editors, map)
const RechartsChart = dynamic(() => import('@/components/charts/ActivityChart'), {
  loading: () => <ChartSkeleton />,
  ssr: false,
});

// ✅ Lazy-load admin-only features
const AdminDataTable = dynamic(() => import('@/features/admin/components/AdminDataTable'));
```

---

## Bundle Optimization

- Analyze bundle: `ANALYZE=true next build`
- Tree-shake imports — import only what you use:

```typescript
// ✅ CORRECT — named import
import { format } from 'date-fns';

// ❌ WRONG — imports entire library
import * as dateFns from 'date-fns';
```

- Avoid importing large libraries for small operations (use native APIs)
- Use `sideEffects: false` in shared package `package.json`

---

## React Performance

```tsx
// Memoize expensive computations
const filteredCourses = useMemo(
  () => courses.filter(c => c.categoryId === selectedCategory),
  [courses, selectedCategory]
);

// Stable callbacks to prevent child re-renders
const handleDelete = useCallback((id: string) => {
  dispatch(deleteCourse(id));
}, [dispatch]);

// Memoize pure components that receive stable props
const CourseCard = memo(function CourseCard({ course }: { course: Course }) {
  return <div>...</div>;
});
```

Avoid premature optimization — profile first with React DevTools.

---

## Backend Performance

### Database Query Optimization

```typescript
// ✅ Run count and data queries in parallel
const [items, total] = await Promise.all([
  prisma.course.findMany({ where, select, skip, take }),
  prisma.course.count({ where }),
]);

// ✅ Index all FK and search columns (see database.md)

// ✅ Use cursor-based pagination for large datasets
const courses = await prisma.course.findMany({
  cursor: lastId ? { id: lastId } : undefined,
  take: limit + 1, // fetch one extra to determine hasNext
});
```

### Avoid N+1 Queries

```typescript
// ✅ Always include related data in one query
prisma.session.findMany({
  include: {
    course: { select: { id: true, slug: true } },
    trainer: { select: { id: true } },
  },
});
```

### Connection Pooling

Configure Prisma connection pool in the connection string:
```
DATABASE_URL="mysql://user:pass@host:3306/db?connection_limit=10&pool_timeout=20"
```

---

## Caching Strategy

| Layer | Strategy | TTL |
|---|---|---|
| Public pages | Next.js ISR | 5–60 min |
| RTK Query | Client-side cache | Per tag, invalidated on mutation |
| Static assets | CDN (1 year) | Immutable with content hash |
| API responses | No server cache yet (add Redis if needed) | — |

---

## Monitoring

- Track Core Web Vitals with `@vercel/speed-insights` or custom `web-vitals` setup
- Log slow API queries (> 500ms) as warnings
- Set up alerts for P95 response time > 1s

```typescript
// Log slow queries in repositories
const start = Date.now();
const result = await prisma.course.findMany(...);
const elapsed = Date.now() - start;
if (elapsed > 500) {
  logger.warn('Slow DB query', { model: 'Course', op: 'findMany', ms: elapsed });
}
```
