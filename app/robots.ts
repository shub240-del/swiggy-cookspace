import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  if (!SITE.indexable) {
    // Private until Swiggy approves sharing the entry.
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${SITE.url}/sitemap.xml` };
}
