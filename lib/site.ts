/** Site-level settings shared by metadata, robots, sitemap and the OG image. */
export const SITE = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://swiggy-cookspace.vercel.app',
  description:
    'A concept for Swiggy Food for Thought 2.0. Student groups book a mess or canteen kitchen in the hours it sits idle, plan a real meal against a budget, get the groceries, and split the cost.',
  /**
   * Off until Swiggy approves sharing the entry publicly. Set
   * NEXT_PUBLIC_ALLOW_INDEXING=true to let search engines list the site.
   */
  indexable: process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true',
  /**
   * Optional hero footage. Drop a muted loop at public/media/hero.mp4 (and a
   * poster at public/media/hero.jpg), then set NEXT_PUBLIC_HERO_VIDEO=true.
   * Without it the hero uses the animated kitchen scene.
   */
  heroVideo: process.env.NEXT_PUBLIC_HERO_VIDEO === 'true',
  /** Vercel Web Analytics + Speed Insights. Enable both in the Vercel project first. */
  analytics: process.env.NEXT_PUBLIC_ANALYTICS === 'true',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
} as const;
