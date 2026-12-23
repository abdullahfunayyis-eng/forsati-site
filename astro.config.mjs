import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// تاريخ آخر تعديل لكل مقال من الـfrontmatter (updatedDate ثم pubDate).
// الصفحات الأخرى بلا lastmod عمداً: تاريخ غير دقيق أسوأ من غيابه.
const guideDir = new URL('./src/content/guide/', import.meta.url);
const lastmods = new Map();
for (const file of readdirSync(guideDir)) {
  if (!file.endsWith('.md')) continue;
  const fm = readFileSync(new URL(file, guideDir), 'utf8').split('---')[1] ?? '';
  const date = fm.match(/^updatedDate:\s*(\S+)/m)?.[1] ?? fm.match(/^pubDate:\s*(\S+)/m)?.[1];
  if (date) lastmods.set(`/guide/${file.slice(0, -3)}`, new Date(date));
}

export default defineConfig({
  site: 'https://forsatijobs.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/go/') && !page.includes('/design-system'),
      serialize(item) {
        const lastmod = lastmods.get(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod: lastmod.toISOString() } : item;
      },
    }),
  ],
});
