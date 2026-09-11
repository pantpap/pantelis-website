/**
 * Pure helpers for turning a markdown file into a blog post record.
 * No filesystem access here, so this module stays unit-testable.
 */

const REQUIRED_FIELDS = ['title', 'date'];
const WORDS_PER_MINUTE = 200;

/**
 * @param {string} raw Full file contents.
 * @param {string} filename Used in error messages so a bad file is findable.
 * @returns {{ data: Record<string, string | string[]>, body: string }}
 */
export function parseFrontmatter(raw, filename) {
  const normalised = raw.replace(/\r\n/g, '\n');

  if (!normalised.startsWith('---\n')) {
    throw new Error(`${filename}: missing the frontmatter block. A post must start with "---".`);
  }

  const end = normalised.indexOf('\n---', 3);
  if (end === -1) {
    throw new Error(`${filename}: the frontmatter block is never closed with "---".`);
  }

  const block = normalised.slice(4, end);
  const body = normalised.slice(normalised.indexOf('\n', end + 1) + 1);

  /** @type {Record<string, string | string[]>} */
  const data = {};
  for (const line of block.split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) {
      continue;
    }

    const separator = line.indexOf(':');
    if (separator === -1) {
      throw new Error(`${filename}: cannot read frontmatter line "${line.trim()}".`);
    }

    const key = line.slice(0, separator).trim();
    data[key] = parseValue(line.slice(separator + 1).trim());
  }

  for (const field of REQUIRED_FIELDS) {
    if (!data[field]) {
      throw new Error(`${filename}: missing required frontmatter field "${field}".`);
    }
  }

  const date = String(data['date']);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    throw new Error(`${filename}: date "${date}" is not an ISO date such as 2026-03-14.`);
  }

  return { data, body };
}

/** Strips an optional date prefix: 2026-03-14-my-post.md becomes my-post. */
export function slugFromFilename(filename) {
  return filename
    .replace(/\.md$/, '')
    .replace(/^\d{4}-\d{2}-\d{2}-/, '')
    .toLowerCase();
}

/** First paragraph of the body, as one line. */
export function excerptFrom(body) {
  const paragraph = body
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .find((block) => block.length > 0 && !block.startsWith('#'));

  return (paragraph ?? '').replace(/\s+/g, ' ').trim();
}

/** Whole minutes, never zero. */
export function readingTimeMinutes(text) {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

function parseValue(value) {
  if (value.startsWith('[') && value.endsWith(']')) {
    return value
      .slice(1, -1)
      .split(',')
      .map((item) => unquote(item.trim()))
      .filter(Boolean);
  }

  return unquote(value);
}

function unquote(value) {
  return value.replace(/^['"]|['"]$/g, '');
}
