import { href } from '../lib/site';

const icon = (size: number, purpose?: string) => ({ src: href(`/icons/icon-${size}.png`), sizes: `${size}x${size}`, type: 'image/png', purpose });
export const GET = () => Response.json({
  name: 'Seeker', short_name: 'Seeker', description: 'Explore Zen by looking, sitting and asking.',
  start_url: href('/'), scope: href('/'), display: 'standalone', background_color: '#ffffff', theme_color: '#223a63',
  icons: [icon(192), icon(512), icon(512, 'maskable')]
});
