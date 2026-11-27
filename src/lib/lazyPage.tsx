/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - lazily loaded views that can be preloaded
 */

import { lazy } from 'react';
import type { ComponentType } from 'react';

/**
 * A lazily loaded page that can also be loaded ahead of time. Once preload()
 * has finished, the page renders synchronously (no Suspense fallback), which
 * is what lets the router swap pages in one commit without a blank frame.
 */
export function lazyPage<P extends object>(load: () => Promise<ComponentType<P>>) {
  let Loaded: ComponentType<P> | null = null;
  let pending: Promise<ComponentType<P>> | null = null;
  const preload = () =>
    (pending ??= load().then(
      (C) => (Loaded = C),
      (err) => {
        pending = null; // allow a retry after a network error
        throw err;
      }
    ));
  const Lazy = lazy(() => preload().then((C) => ({ default: C })));
  const Page = (props: P) => (Loaded ? <Loaded {...props} /> : <Lazy {...props} />);
  return Object.assign(Page, { preload });
}
