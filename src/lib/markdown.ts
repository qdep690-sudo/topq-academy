/**
 * TopQ Academy - Markdown renderer for blog posts.
 *
 * Shared by the browser (blog pages, admin preview) and the build-time
 * prerender script, so it is plain TypeScript with no dependencies.
 *
 * Safe by construction: every piece of text is HTML-escaped and only the
 * tags below are ever emitted, so raw HTML typed into a post is shown as
 * text, never executed. Link and image URLs are limited to http(s),
 * mailto:, tel:, site-relative paths and #anchors.
 *
 * Supported: ## / ### / #### headings (a single # is demoted to h2: the
 * post title is the page's only h1), paragraphs, **bold**, *italic*,
 * `code`, [links](url), ![images](url "caption"), fenced ```code```
 * blocks, - / * / 1. lists (one nested level), > quotes, --- rules and
 * GitHub-style | tables |.
 */

export interface MdHeading {
  level: 2 | 3 | 4;
  id: string;
  text: string;
}

export interface MdResult {
  html: string;
  headings: MdHeading[];
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Slug for heading ids (ASCII, hyphenated). */
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[`*_~[\]()"'’‘“”?!:;,./\\|<>{}=+@#$%^&]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);

/** Allowed URL, or null. */
export function safeUrl(raw: string): string | null {
  const url = raw.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(url)) return url;
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  if (url.startsWith('#')) return url;
  return null;
}

export const isExternalUrl = (url: string) => /^https?:\/\//i.test(url) && !/^https?:\/\/(www\.)?topqacademy\.com(\/|$)/i.test(url);

/** Inline formatting. Input is raw text; output is safe HTML. */
export function inline(src: string): string {
  // 1. pull out code spans so nothing inside them is formatted
  const codes: string[] = [];
  let s = src.replace(/`([^`]+)`/g, (_, c: string) => {
    codes.push(`<code>${esc(c)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });

  // 2. images and links (before escaping, on raw text), stored as tokens
  const tokens: string[] = [];
  const keep = (html: string) => {
    tokens.push(html);
    return `\u0001${tokens.length - 1}\u0001`;
  };
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (m, alt: string, url: string) => {
    const u = safeUrl(url);
    return u ? keep(`<img src="${esc(u)}" alt="${esc(alt)}" loading="lazy" decoding="async" />`) : esc(m);
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (m, text: string, url: string) => {
    const u = safeUrl(url);
    if (!u) return text;
    const ext = isExternalUrl(u);
    const attrs = ext ? ' target="_blank" rel="noopener noreferrer"' : '';
    // link text may itself contain bold/italic/code
    return keep(`<a href="${esc(u)}"${attrs}>${emphasis(esc(text)).replace(/\u0000(\d+)\u0000/g, (_x, i) => codes[+i])}</a>`);
  });

  // 3. escape the rest, then emphasis
  s = emphasis(esc(s));
  s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => tokens[+i]);
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[+i]);
  return s;
}

function emphasis(s: string): string {
  return s
    .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
    .replace(/__(?=\S)([\s\S]*?\S)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*(?=\S)([^*]*?\S)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/(^|[^_\w])_(?=\S)([^_]*?\S)_(?!\w)/g, '$1<em>$2</em>');
}

/** Text of a heading line without Markdown markers (for ids and the contents list). */
const plainInline = (s: string) =>
  s
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .trim();

const LIST_RE = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const TABLE_SEP = /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'));

export function renderMarkdown(md: string): MdResult {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  const headings: MdHeading[] = [];
  const usedIds = new Map<string, number>();
  let i = 0;

  const uniqueId = (text: string) => {
    const base = slugify(text) || 'section';
    const n = usedIds.get(base) ?? 0;
    usedIds.set(base, n + 1);
    return n ? `${base}-${n + 1}` : base;
  };

  const isBlockStart = (l: string) =>
    /^\s*```/.test(l) ||
    /^#{1,6}\s/.test(l) ||
    /^\s*>/.test(l) ||
    LIST_RE.test(l) ||
    /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l) ||
    (l.trim().startsWith('|') && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1] ?? ''));

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // fenced code
    const fence = line.match(/^\s*```\s*([\w+#.-]*)\s*$/);
    if (fence) {
      const lang = fence[1];
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) body.push(lines[i++]);
      i++; // closing fence
      out.push(
        `<pre class="md-code"${lang ? ` data-lang="${esc(lang)}"` : ''}><code${lang ? ` class="language-${esc(lang)}"` : ''}>${esc(body.join('\n'))}</code></pre>`
      );
      continue;
    }

    // headings
    const h = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (h) {
      const level = Math.min(4, Math.max(2, h[1].length)) as 2 | 3 | 4;
      const text = plainInline(h[2]);
      const id = uniqueId(text);
      if (level <= 3) headings.push({ level, id, text });
      out.push(`<h${level} id="${esc(id)}">${inline(h[2])}</h${level}>`);
      i++;
      continue;
    }

    // horizontal rule
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      out.push('<hr />');
      i++;
      continue;
    }

    // blockquote
    if (/^\s*>/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push(`<blockquote>${renderMarkdown(body.join('\n')).html}</blockquote>`);
      continue;
    }

    // table
    if (line.trim().startsWith('|') && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1])) {
      const head = splitRow(line);
      const aligns = splitRow(lines[i + 1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : ''));
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(splitRow(lines[i++]));
      const cell = (tag: 'th' | 'td', c: string, j: number) =>
        `<${tag}${aligns[j] ? ` style="text-align:${aligns[j]}"` : ''}${tag === 'th' ? ' scope="col"' : ''}>${inline(c)}</${tag}>`;
      out.push(
        `<div class="md-table"><table><thead><tr>${head.map((c, j) => cell('th', c, j)).join('')}</tr></thead><tbody>` +
          rows.map((r) => `<tr>${head.map((_, j) => cell('td', r[j] ?? '', j)).join('')}</tr>`).join('') +
          '</tbody></table></div>'
      );
      continue;
    }

    // lists (one nested level, by indentation)
    const lm = line.match(LIST_RE);
    if (lm) {
      const ordered = /\d/.test(lm[2]);
      const baseIndent = lm[1].length;
      const items: { text: string; children: { ordered: boolean; items: string[] } | null }[] = [];
      while (i < lines.length) {
        const l = lines[i];
        const m = l.match(LIST_RE);
        if (m && m[1].length <= baseIndent + 1) {
          items.push({ text: m[3], children: null });
          i++;
        } else if (m && m[1].length > baseIndent + 1 && items.length) {
          const last = items[items.length - 1];
          last.children ??= { ordered: /\d/.test(m[2]), items: [] };
          last.children.items.push(m[3]);
          i++;
        } else if (l.trim() && /^\s{2,}\S/.test(l) && items.length && !isBlockStart(l)) {
          // lazy continuation of the previous item
          const last = items[items.length - 1];
          if (last.children) last.children.items[last.children.items.length - 1] += ' ' + l.trim();
          else last.text += ' ' + l.trim();
          i++;
        } else break;
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(
        `<${tag}>` +
          items
            .map((it) => {
              const sub = it.children
                ? `<${it.children.ordered ? 'ol' : 'ul'}>${it.children.items.map((c) => `<li>${inline(c)}</li>`).join('')}</${it.children.ordered ? 'ol' : 'ul'}>`
                : '';
              return `<li>${inline(it.text)}${sub}</li>`;
            })
            .join('') +
          `</${tag}>`
      );
      continue;
    }

    // a standalone image becomes a figure (title = caption)
    const img = line.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if (img) {
      const u = safeUrl(img[2]);
      if (u) {
        out.push(
          `<figure><img src="${esc(u)}" alt="${esc(img[1])}" loading="lazy" decoding="async" />${img[3] ? `<figcaption>${inline(img[3])}</figcaption>` : ''}</figure>`
        );
        i++;
        continue;
      }
    }

    // paragraph: until a blank line or another block
    const para: string[] = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) para.push(lines[i++].trim());
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }

  return { html: out.join('\n'), headings };
}

/** Plain text of a Markdown document (search, word counts, descriptions). */
export function markdownToText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`>|#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const wordCount = (md: string) => {
  const t = markdownToText(md);
  return t ? t.split(' ').length : 0;
};

/** Minutes at ~220 words per minute, at least 1. */
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 220));
