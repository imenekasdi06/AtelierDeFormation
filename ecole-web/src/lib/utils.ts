import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for combining Tailwind CSS class names.
 * Merges conflicting classes correctly using tailwind-merge.
 *
 * @example
 * cn('px-4 py-2', isActive && 'bg-primary text-primary-foreground')
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
