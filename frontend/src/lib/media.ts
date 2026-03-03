/**
 * Centralized media utility for resolving Strapi URLs.
 * Handles absolute URLs, relative paths, and prevents double-prefixing.
 */

const STRAPI_API_URL = process.env.STRAPI_API_URL || 'http://localhost:1337';

/**
 * Resolves a raw URL string from Strapi into a valid absolute URL.
 * @param url The raw URL path or absolute URL from Strapi.
 * @returns An absolute URL string.
 */
export function getMediaUrl(url: string | null | undefined): string {
    if (!url || typeof url !== 'string') return '';

    // 1. If it's a relative path (starts with /), prepend the base URL
    if (url.startsWith('/')) {
        // Ensure STRAPI_API_URL doesn't have a trailing slash for clean concatenation
        const baseUrl = STRAPI_API_URL.endsWith('/')
            ? STRAPI_API_URL.slice(0, -1)
            : STRAPI_API_URL;
        return `${baseUrl}${url}`;
    }

    // 2. ABSOLUTE URL GUARD: If we have an absolute URL, check for doubling
    // Cases like "http://localhost:1337http://localhost:1337/uploads/..."
    // We simply find the LAST occurrence of "http" and use that as the start.
    if (url.includes('http') && url.lastIndexOf('http') > 0) {
        return url.substring(url.lastIndexOf('http'));
    }

    return url;
}
