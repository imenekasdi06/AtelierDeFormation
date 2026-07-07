import { describe, it, expect } from 'vitest';
import { generateSlug, isValidSlug, generateUniqueSlug } from '../../utils/slug.js';

describe('generateSlug', () => {
  it('converts spaces to hyphens', () => {
    expect(generateSlug('Hello World')).toBe('hello-world');
  });

  it('removes diacritics', () => {
    expect(generateSlug('Développement Web')).toBe('developpement-web');
  });

  it('collapses consecutive hyphens', () => {
    expect(generateSlug('web--development')).toBe('web-development');
  });

  it('trims leading and trailing hyphens', () => {
    expect(generateSlug('  hello world  ')).toBe('hello-world');
  });

  it('lowercases everything', () => {
    expect(generateSlug('UPPER CASE')).toBe('upper-case');
  });
});

describe('isValidSlug', () => {
  it('accepts valid slugs', () => {
    expect(isValidSlug('hello-world')).toBe(true);
    expect(isValidSlug('web123')).toBe(true);
    expect(isValidSlug('a')).toBe(true);
  });

  it('rejects slugs with uppercase', () => {
    expect(isValidSlug('Hello-World')).toBe(false);
  });

  it('rejects slugs with spaces', () => {
    expect(isValidSlug('hello world')).toBe(false);
  });

  it('rejects leading/trailing hyphens', () => {
    expect(isValidSlug('-hello')).toBe(false);
    expect(isValidSlug('hello-')).toBe(false);
  });
});

describe('generateUniqueSlug', () => {
  it('returns base slug when not taken', async () => {
    const exists = async () => false;
    expect(await generateUniqueSlug('hello world', exists)).toBe('hello-world');
  });

  it('appends counter when base slug is taken', async () => {
    let call = 0;
    const exists = async () => {
      call++;
      return call <= 2; // first two calls return true (taken), third returns false
    };
    const slug = await generateUniqueSlug('hello', exists);
    expect(slug).toBe('hello-2');
  });
});
