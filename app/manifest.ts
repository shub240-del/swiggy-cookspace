import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Cookspace',
    short_name: 'Cookspace',
    description: 'Cook together in kitchens that sit idle after service.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFF8F0',
    theme_color: '#1C1A17',
    icons: [{ src: '/images/mark.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
