/**
 * Navigation utilities from next-intl routing.
 * Use these instead of next/navigation for locale-aware navigation.
 */
import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
