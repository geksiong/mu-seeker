/* After a build, lists every file in a service worker so the whole site works offline. */
import type { AstroIntegration } from 'astro';
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export default function offline(): AstroIntegration {
  let base = '/';
  return {
    name: 'seeker:offline',
    hooks: {
      'astro:config:done': ({ config }) => { base = config.base.replace(/\/?$/, '/'); },
      'astro:build:done': async ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const found = await readdir(out, { recursive: true, withFileTypes: true });
        const files = found.filter(f => f.isFile() && f.name !== 'sw.js').map(f => join(f.parentPath, f.name)).sort();
        const hash = createHash('sha256');
        for (const f of files) hash.update(f).update(await readFile(f));
        const urls = files.map(f => base + relative(out, f).split(sep).join('/').replace(/(^|\/)index\.html$/, '$1'));
        const source = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8');
        await writeFile(join(out, 'sw.js'), source.replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12))).replace("'__FILES__'", JSON.stringify(urls)).replaceAll("'__ASSETS__'", JSON.stringify(base + '_astro/')));
        logger.info(`${urls.length} files available offline`);
      }
    }
  };
}
