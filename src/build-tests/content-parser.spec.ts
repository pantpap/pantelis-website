// Tests for build-time code. The spec lives under src/ because the Angular
// unit-test builder only discovers specs inside the project source root.
import {
  excerptFrom,
  parseFrontmatter,
  readingTimeMinutes,
  slugFromFilename,
} from '../../scripts/content-parser.mjs';

describe('content parser', () => {
  const raw = [
    '---',
    'title: Signals in anger',
    'date: 2026-03-14',
    'tags: [angular, signals]',
    'excerpt: What changed once state stopped being observable.',
    '---',
    '',
    'First paragraph of the post.',
    '',
    'Second paragraph.',
  ].join('\n');

  it('reads the frontmatter fields', () => {
    const { data } = parseFrontmatter(raw, 'signals.md');

    expect(data['title']).toBe('Signals in anger');
    expect(data['date']).toBe('2026-03-14');
    expect(data['tags']).toEqual(['angular', 'signals']);
    expect(data['excerpt']).toBe('What changed once state stopped being observable.');
  });

  it('returns the body without the frontmatter block', () => {
    const { body } = parseFrontmatter(raw, 'signals.md');

    expect(body.trim().startsWith('First paragraph')).toBe(true);
    expect(body).not.toContain('title:');
  });

  it('names the file when the frontmatter block is missing', () => {
    expect(() => parseFrontmatter('# No frontmatter here', 'broken.md')).toThrowError(/broken\.md/);
  });

  it('names the file and the field when a required field is missing', () => {
    const missing = ['---', 'date: 2026-03-14', '---', 'body'].join('\n');

    expect(() => parseFrontmatter(missing, 'untitled.md')).toThrowError(/untitled\.md.*title/s);
  });

  it('rejects a date it cannot parse', () => {
    const bad = ['---', 'title: A post', 'date: last thursday', '---', 'body'].join('\n');

    expect(() => parseFrontmatter(bad, 'bad-date.md')).toThrowError(/bad-date\.md/);
  });

  it('derives the slug from the filename', () => {
    expect(slugFromFilename('2026-03-14-signals-in-anger.md')).toBe('signals-in-anger');
    expect(slugFromFilename('hello-world.md')).toBe('hello-world');
  });

  it('builds an excerpt from the first paragraph when none is given', () => {
    const excerpt = excerptFrom('First paragraph of the post.\n\nSecond paragraph.');

    expect(excerpt).toBe('First paragraph of the post.');
  });

  it('estimates reading time in whole minutes, never zero', () => {
    expect(readingTimeMinutes('one two three')).toBe(1);
    expect(readingTimeMinutes(new Array(450).fill('word').join(' '))).toBe(3);
  });
});
