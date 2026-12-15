/**
 * API response types — defined locally in ecole-web.
 * These mirror the API's response shapes but are NOT imported from ecole-api.
 * The HTTP contract is the only coupling point between the two projects.
 */

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string>;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  success: true;
  data: PaginatedData<T>;
}

// ─── Auth ────────────────────────────────────────────────────

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface CurrentUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'TRAINER';
}

// ─── Locales ─────────────────────────────────────────────────

export type Locale = 'fr' | 'ar' | 'kab' | 'en';

export const SUPPORTED_LOCALES: Locale[] = ['fr', 'ar', 'kab', 'en'];

export const RTL_LOCALES: Locale[] = ['ar'];

// ─── Course ──────────────────────────────────────────────────

export type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export interface CourseTranslation {
  id: string;
  locale: Locale;
  title: string;
  description: string;
  objectives?: string | null;
  prerequisites?: string | null;
}

export interface CourseListItem {
  id: string;
  slug: string;
  level: CourseLevel | null;
  durationHours: number | null;
  price: number | string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  category: {
    id: string;
    slug: string;
    translations: { name: string; locale: Locale }[];
  } | null;
  translations: { title: string; description: string; locale: Locale }[];
  _count: { sessions: number };
}

export interface Course extends CourseListItem {
  categoryId: string | null;
  translations: CourseTranslation[];
  sessions?: Session[];
}

// ─── Category ─────────────────────────────────────────────────

export interface CategoryTranslation {
  id: string;
  locale: Locale;
  name: string;
}

export interface CategoryListItem {
  id: string;
  slug: string;
  sortOrder: number;
  createdAt: string;
  translations: { name: string; locale: Locale }[];
  _count: { courses: number };
}

export interface Category extends CategoryListItem {
  translations: CategoryTranslation[];
  updatedAt: string;
}

// ─── Session ──────────────────────────────────────────────────

export interface Session {
  id: string;
  courseId: string;
  trainerId: string | null;
  startDate: string;
  endDate: string;
  capacity: number;
  location: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  course?: {
    id: string;
    slug: string;
    translations: { title: string; locale: Locale }[];
  };
  trainer?: TrainerSummary | null;
  groups?: Group[];
  /** `applications` = seats taken (non-rejected applications) on the public course detail. */
  _count?: { groups?: number; applications?: number };
}

// ─── Group ────────────────────────────────────────────────────

export interface GroupSessionSummary {
  id: string;
  startDate: string;
  endDate: string;
  capacity?: number;
  course?: {
    id: string;
    slug: string;
    translations: { title: string; locale: Locale }[];
  };
}

export interface GroupEnrollment {
  id: string;
  enrolledAt: string;
  application: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
  };
}

export interface Group {
  id: string;
  sessionId: string;
  name: string;
  capacity: number;
  createdAt: string;
  updatedAt: string;
  session?: GroupSessionSummary;
  enrollments?: GroupEnrollment[];
  _count?: { enrollments: number };
}

// ─── Trainer ─────────────────────────────────────────────────

export interface TrainerTranslation {
  id: string;
  locale: Locale;
  displayName: string;
  title: string;
  bio?: string | null;
}

export interface TrainerSummary {
  id: string;
  photoUrl: string | null;
  user: { id: string; firstName: string; lastName: string; email?: string; isActive?: boolean };
  translations: { displayName: string; title: string; locale: Locale }[];
}

export interface Trainer extends TrainerSummary {
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  translations: TrainerTranslation[];
  _count?: { sessions: number };
}

// ─── Application ──────────────────────────────────────────────

export type ApplicationStatus = 'PENDING' | 'REVIEWED' | 'ACCEPTED' | 'REJECTED';

export interface Application {
  id: string;
  courseId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  message?: string | null;
  status: ApplicationStatus;
  reviewedAt?: string | null;
  reviewNote?: string | null;
  createdAt: string;
  updatedAt: string;
  course?: {
    id: string;
    slug: string;
    translations: { title: string; locale: Locale }[];
  };
  enrollment?: {
    id: string;
    enrolledAt: string;
    group: { id: string; name: string };
  } | null;
}

// ─── Contact ─────────────────────────────────────────────────

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// ─── Common ───────────────────────────────────────────────────

export interface Pagination {
  page: number;
  limit: number;
}

export interface SortOptions {
  sort: string;
  order: 'asc' | 'desc';
}
