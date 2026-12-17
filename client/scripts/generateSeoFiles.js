import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const publicPaths = ['/', '/how-it-works', '/hostels', '/about', '/contact'];
const siteUrl = process.env.VITE_SITE_URL;
const outputDirectory = resolve('dist');

await mkdir(outputDirectory, { recursive: true });

const robotsLines = [
  'User-agent: *',
  'Allow: /',
];

if (siteUrl) {
  const parsedSiteUrl = new URL(siteUrl);
  if (
    !['http:', 'https:'].includes(parsedSiteUrl.protocol) ||
    parsedSiteUrl.pathname !== '/' ||
    parsedSiteUrl.search ||
    parsedSiteUrl.hash ||
    parsedSiteUrl.username ||
    parsedSiteUrl.password
  ) {
    throw new Error('VITE_SITE_URL must be an origin such as https://hostelio.example');
  }

  const origin = parsedSiteUrl.origin;
  const sitemapUrls = publicPaths
    .map((path) => `  <url><loc>${origin}${path}</loc></url>`)
    .join('\n');
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    sitemapUrls,
    '</urlset>',
    '',
  ].join('\n');

  await writeFile(resolve(outputDirectory, 'sitemap.xml'), sitemap, 'utf8');
  robotsLines.push(`Sitemap: ${origin}/sitemap.xml`);
} else {
  console.warn('VITE_SITE_URL is not set; sitemap.xml was not generated.');
}

await writeFile(resolve(outputDirectory, 'robots.txt'), `${robotsLines.join('\n')}\n`, 'utf8');
