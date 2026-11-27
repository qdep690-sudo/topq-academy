/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Not found (in-app)
 * Shown when the app is asked for a path it doesn't have (an old or mistyped
 * link followed inside the site). Direct visits to unknown URLs get the
 * static public/404.html with a real 404 status from the server; this view
 * mirrors its copy. The head manager marks it "noindex, follow" (src/seo/routes.ts).
 */

import React from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Link } from '../lib/router';
import { COURSES, coursePath } from '../data/courses';
import { BLOG_INDEX, BLOG_POSTS } from '../data/blog';

const visible = (published: boolean) => published || import.meta.env.DEV;

export const NotFoundPage: React.FC = () => {
  const courses = COURSES.filter((c) => visible(c.published));
  const blog = BLOG_POSTS.some((p) => visible(p.published));

  return (
    <div className="text-left pb-10 min-h-[70svh]">
      <PageHero
        kicker="404 · Off the trail"
        kickerIcon={Compass}
        titleLine1="This page"
        titleLine2="doesn't exist"
        description="The link may be old or mistyped. Head back to TopQ Academy to explore our AI, machine learning and data programs."
      >
        <Link href="/" className="btn btn-accent">
          <span>Go to homepage</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        {courses.map((c) => (
          <Link key={c.slug} href={coursePath(c)} className="btn btn-ghost surface-raised !border-0">
            {c.shortName} Course
          </Link>
        ))}
        <Link href="/placementdesk" className="btn btn-ghost surface-raised !border-0">
          Placement Desk
        </Link>
        {blog && (
          <Link href={BLOG_INDEX.path} className="btn btn-ghost surface-raised !border-0">
            Blog &amp; Career Guides
          </Link>
        )}
      </PageHero>
    </div>
  );
};

export default NotFoundPage;
