import type { Course, CourseListItem, Category } from '@/types';

export const mockCourseTranslation = {
  id: 'tr-1',
  locale: 'fr' as const,
  title: 'Développement Web Full-Stack',
  description: 'Apprenez à créer des applications web complètes avec les dernières technologies.',
  objectives: null,
  prerequisites: null,
};

export const mockCourse: Course = {
  id: 'course-1',
  slug: 'developpement-web-fullstack',
  level: 'BEGINNER',
  durationHours: 120,
  price: 19000,
  isPublished: true,
  categoryId: 'cat-1',
  createdAt: '2024-01-15T00:00:00.000Z',
  updatedAt: '2024-01-15T00:00:00.000Z',
  category: {
    id: 'cat-1',
    slug: 'developpement-informatique',
    translations: [{ name: 'Développement Informatique', locale: 'fr' }],
  },
  translations: [mockCourseTranslation],
  _count: { sessions: 2 },
};

export const mockCourseListItem: CourseListItem = {
  ...mockCourse,
  translations: [{ title: mockCourseTranslation.title, description: mockCourseTranslation.description, locale: 'fr' }],
};

export const mockCategory: Category = {
  id: 'cat-1',
  slug: 'developpement-informatique',
  sortOrder: 1,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  translations: [{ id: 'ctr-1', locale: 'fr', name: 'Développement Informatique' }],
  _count: { courses: 3 },
};
