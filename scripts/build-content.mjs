#!/usr/bin/env node
/**
 * Turns content/posts/*.md into a typed TypeScript module the app imports.
 *
 * Markdown is rendered here, at build time, so no parser ships to the browser
 * and every post route is known before prerendering starts.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import {
  excerptFrom,
  parseFrontmatter,
  readingTimeMinutes,
  slugFromFilename,
} from './content-parser.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const postsDir = join(root, 'content', 'posts');
const outFile = join(root, 'src', 'app', 'data', 'posts.generated.ts');

marked.setOptions({ gfm: true, breaks: false });

function readPosts() {
  let filenames;
  try {
    filenames = readdirSync(postsDir).filter((name) => name.endsWith('.md'));
  } catch {
    console.warn(`build-content: no ${postsDir} directory, writing an empty post list.`);
    return [];
  }

  const posts = filenames.map((filename) => {
    const raw = readFileSync(join(postsDir, filename), 'utf8');
    const { data, body } = parseFrontmatter(raw, filename);

    return {
      slug: slugFromFilename(filename),
      title: String(data['title']),
      date: String(data['date']),
      excerpt: String(data['excerpt'] ?? excerptFrom(body)),
      tags: Array.isArray(data['tags']) ? data['tags'] : [],
      readingTime: readingTimeMinutes(body),
      html: marked.parse(body),
    };
  });

  const slugs = new Set();
  for (const post of posts) {
    if (slugs.has(post.slug)) {
      throw new Error(`build-content: two posts share the slug "${post.slug}".`);
    }
    slugs.add(post.slug);
  }

  return posts.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

const posts = readPosts();

const file = `// GENERATED FILE — do not edit.
// Run \`npm run content\` after changing anything in content/posts/.
import { BlogPost } from '../models/content';

export const POSTS: readonly BlogPost[] = ${JSON.stringify(posts, null, 2)};
`;

writeFileSync(outFile, file, 'utf8');
console.log(`build-content: wrote ${posts.length} post(s) to ${outFile}.`);
