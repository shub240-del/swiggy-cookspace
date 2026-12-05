import type { MetadataRoute } from 'next';
import { KITCHENS } from '@/data/kitchens';
import { SITE } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/explore', '/planner', '/cook-lab', '/owners', '/evaluator', '/privacy', '/terms'];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    ...KITCHENS.map((k) => ({ url: `${SITE.url}/kitchen/${k.id}`, changeFrequency: 'weekly' as const, priority: 0.5 })),
  ];
}
