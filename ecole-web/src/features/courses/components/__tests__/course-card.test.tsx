import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CourseCard } from '@/features/courses/components/course-card';
import { mockCourseListItem } from '@/__tests__/factories';

// Mock next-intl
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string, params?: Record<string, unknown>) => {
    const map: Record<string, string> = {
      'levels.beginner': 'Débutant',
      'detail.duration': `${params?.hours} heures`,
      'detail.sessions': `${params?.count} sessions`,
      'list.viewDetails': 'Voir les détails',
    };
    return map[key] ?? key;
  },
  useLocale: () => 'fr',
}));

// Mock next-intl navigation
vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

describe('CourseCard', () => {
  it('renders the course title', () => {
    render(<CourseCard course={mockCourseListItem} />);
    expect(screen.getByRole('heading', { name: /développement web full-stack/i })).toBeInTheDocument();
  });

  it('renders the level badge', () => {
    render(<CourseCard course={mockCourseListItem} />);
    expect(screen.getByText('Débutant')).toBeInTheDocument();
  });

  it('renders the view details link', () => {
    render(<CourseCard course={mockCourseListItem} />);
    const link = screen.getAllByRole('link').find(
      (l) => (l as HTMLAnchorElement).href.includes('developpement-web-fullstack'),
    );
    expect(link).toBeDefined();
  });

  it('renders duration when provided', () => {
    render(<CourseCard course={mockCourseListItem} />);
    expect(screen.getByText(/120 heures/i)).toBeInTheDocument();
  });

  it('renders nothing when no translations available', () => {
    const { container } = render(
      <CourseCard course={{ ...mockCourseListItem, translations: [] }} />,
    );
    expect(container.firstChild).toBeNull();
  });
});
