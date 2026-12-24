import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { articleLinks, verses, vietnamese } from './src/markdown/rehype';
import offline from './src/integrations/offline';

/* To host in a subfolder, such as GitHub Pages, set BASE=/folder when building. */
const base = process.env.BASE ?? '/';

export default defineConfig({
  base,
  trailingSlash: 'always',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  markdown: { processor: unified({ rehypePlugins: [[articleLinks, { base }], verses, vietnamese] }) },
  integrations: [offline()]
});
