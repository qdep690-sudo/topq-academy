/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - visible breadcrumbs (Home › Courses › Generative AI & AI Agents)
 * Built from the same trail as the BreadcrumbList JSON-LD and the prerendered
 * HTML (src/seo/routes.ts breadcrumbTrail), so what visitors see and what
 * search engines read always match. Renders nothing on the homepage and on
 * pages without a canonical path (404).
 */

import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { breadcrumbTrail, resolveSeo } from '../seo/routes';

export const Breadcrumbs: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { currentPath } = useRouter();
  const trail = breadcrumbTrail(resolveSeo(currentPath));
  if (trail.length < 2) return null;

  return (
    <nav aria-label="Breadcrumb" className={`text-[13px] font-medium text-ink-muted ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {trail.map((c, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={c.path} className="inline-flex items-center gap-1.5 min-w-0">
              {i > 0 && <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 shrink-0 text-ink-faint" />}
              {last ? (
                <span aria-current="page" className="text-ink truncate max-w-[16rem] sm:max-w-none">
                  {c.name}
                </span>
              ) : (
                <Link href={c.path} className="hover:text-accent transition-colors">
                  {c.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
