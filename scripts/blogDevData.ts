/**
 * TopQ Academy - blog data on the dev server.
 *
 * The production build writes /blog-data/index.json and
 * /blog-data/posts/<slug>.json (scripts/prerender.ts). On `npm run dev`
 * those files do not exist, so this plugin answers the same URLs straight
 * from content/blog, re-reading the Markdown on every request: save an
 * article and refresh the page to see the change.
 */

import type { Plugin } from 'vite';
import { toSummary } from '../src/data/blog.ts';
import { loadBlogData } from './blog-source.ts';

export function blogDevData(): Plugin {
  return {
    name: 'topq-blog-dev-data',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/blog-data', (req, res, next) => {
        const url = (req.url ?? '').split('?')[0];
        const send = (status: number, body: unknown) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(body));
        };
        try {
          const { posts, categories } = loadBlogData();
          if (url === '/index.json') return send(200, { summaries: posts.map(toSummary), categories });
          const m = /^\/posts\/([a-z0-9-]+)\.json$/.exec(url);
          if (m) {
            const post = posts.find((p) => p.slug === m[1]);
            return post ? send(200, post) : send(404, { error: 'not found' });
          }
        } catch (err) {
          server.config.logger.error(`blog dev data: ${(err as Error).message}`);
          return send(500, { error: 'blog content could not be read' });
        }
        next();
      });
    },
  };
}
