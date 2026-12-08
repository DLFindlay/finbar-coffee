/**
 * Build-time social share images (1200×630) for every page in the registry: /og/{slug}.png
 * Rendered with satori + resvg from the brand fonts and the vector logo; no image files to maintain.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { PAGES, ogSlug, type PageMeta } from '../../lib/pages';
import { SITE } from '../../lib/site';
import logo from '../../assets/logo-mark.svg?raw';

const require = createRequire(import.meta.url);
const font = (pkg: string) => fs.readFileSync(require.resolve(pkg));
const fonts = [
  { name: 'Fraunces', data: font('@fontsource/fraunces/files/fraunces-latin-600-normal.woff'), weight: 600 as const, style: 'normal' as const },
  { name: 'Inter', data: font('@fontsource/inter/files/inter-latin-500-normal.woff'), weight: 500 as const, style: 'normal' as const },
  { name: 'Inter', data: font('@fontsource/inter/files/inter-latin-600-normal.woff'), weight: 600 as const, style: 'normal' as const },
];
const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}`;

const EYEBROW: Record<PageMeta['section'], string> = {
  home: 'Coffee tools, checked and dated',
  tool: 'Free tool',
  guide: 'Guide',
  grinder: 'Grinder',
  about: 'Finbar Coffee',
  legal: 'Finbar Coffee',
};

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children, ...extra },
});

export const getStaticPaths: GetStaticPaths = () => PAGES.map((page) => ({ params: { slug: ogSlug(page.path) }, props: { page } }));

export const GET: APIRoute = async ({ props }) => {
  const page = (props as { page: PageMeta }).page;
  const title = page.path === '/' ? 'Get the grind and the ratio right.' : page.title;
  const tree = h(
    'div',
    { width: 1200, height: 630, boxSizing: 'border-box', background: '#F4EDE1', flexDirection: 'column', justifyContent: 'space-between', padding: '60px 72px 52px', fontFamily: 'Inter', borderBottom: '16px solid #B5542D' },
    [
      h('div', { alignItems: 'center', gap: 20 }, [
        h('img', { width: 84, height: 84 }, undefined, { src: logoSrc, width: 84, height: 84 }),
        h('div', { fontFamily: 'Fraunces', fontSize: 44, color: '#2B1B14' }, [
          h('span', {}, 'finbar'),
          h('span', { color: '#B5542D', marginLeft: 12 }, 'coffee'),
        ]),
      ]),
      h('div', { flexDirection: 'column', gap: 18 }, [
        h('div', { fontSize: 26, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color: '#B5542D' }, EYEBROW[page.section]),
        h('div', { fontFamily: 'Fraunces', fontSize: title.length > 48 ? 62 : 74, lineHeight: 1.08, color: '#2B1B14', maxWidth: 1000 }, title),
      ]),
      h('div', { justifyContent: 'space-between', alignItems: 'center', fontSize: 26, color: '#6B5F53', width: '100%' }, [
        h('span', {}, new URL(SITE.url).host),
        h('span', {}, 'Sourced · Dated · Open to correction'),
      ]),
    ],
  );
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
