import { EXPERIENCE } from './experience';
import { PROFILE } from './profile';
import { PROJECTS, PROJECTS_ARE_PLACEHOLDERS } from './projects';
import { POSTS } from './posts.generated';
import { SKILL_GROUPS } from './skills';

describe('content data', () => {
  describe('projects', () => {
    it('gives every project a unique kebab-case slug', () => {
      const slugs = PROJECTS.map((project) => project.slug);

      expect(new Set(slugs).size).toBe(slugs.length);
      for (const slug of slugs) {
        expect(slug, `"${slug}" should be kebab-case`).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      }
    });

    it('gives every project a summary, a role, a year and a stack', () => {
      for (const project of PROJECTS) {
        expect(project.title.length, project.slug).toBeGreaterThan(0);
        expect(project.summary.length, project.slug).toBeGreaterThan(0);
        expect(project.role.length, project.slug).toBeGreaterThan(0);
        expect(project.year, project.slug).toBeGreaterThan(2000);
        expect(project.stack.length, project.slug).toBeGreaterThan(0);
        expect(project.highlights.length, project.slug).toBeGreaterThan(0);
      }
    });

    it('describes every image it declares', () => {
      for (const project of PROJECTS) {
        if (project.image) {
          expect(project.image.alt.length, project.slug).toBeGreaterThan(0);
          expect(project.image.width, project.slug).toBeGreaterThan(0);
          expect(project.image.height, project.slug).toBeGreaterThan(0);
        }
      }
    });

    it('flags itself as placeholder content until real projects arrive', () => {
      expect(PROJECTS_ARE_PLACEHOLDERS).toBe(true);
    });
  });

  describe('skills', () => {
    it('gives every group a title and at least one item', () => {
      expect(SKILL_GROUPS.length).toBeGreaterThan(0);
      for (const group of SKILL_GROUPS) {
        expect(group.title.length, group.id).toBeGreaterThan(0);
        expect(group.items.length, group.id).toBeGreaterThan(0);
      }
    });

    it('uses unique group ids', () => {
      const ids = SKILL_GROUPS.map((group) => group.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  describe('profile', () => {
    it('carries the details every section reads', () => {
      expect(PROFILE.name).toBe('Pantelis Papasavvas');
      expect(PROFILE.role.length).toBeGreaterThan(0);
      expect(PROFILE.location.length).toBeGreaterThan(0);
      expect(PROFILE.intro.length).toBeGreaterThan(0);
      expect(PROFILE.linkedin).toContain('linkedin.com');
    });

    it('leaves unsupplied contact details null rather than inventing them', () => {
      for (const value of [PROFILE.email, PROFILE.github, PROFILE.cvPath]) {
        expect(value === null || value.length > 0).toBe(true);
      }
    });
  });

  describe('experience', () => {
    it('uses parseable dates and orders entries newest first', () => {
      const starts = EXPERIENCE.map((entry) => Date.parse(entry.start));

      for (const start of starts) {
        expect(Number.isNaN(start)).toBe(false);
      }

      const sorted = [...starts].sort((a, b) => b - a);
      expect(starts).toEqual(sorted);
    });

    it('gives every entry a company, a title and a line of impact', () => {
      for (const entry of EXPERIENCE) {
        expect(entry.company.length).toBeGreaterThan(0);
        expect(entry.title.length).toBeGreaterThan(0);
        expect(entry.impact.length).toBeGreaterThan(0);
      }
    });
  });

  describe('posts', () => {
    it('generates a complete record for every post', () => {
      for (const post of POSTS) {
        expect(post.slug, post.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        expect(post.title.length, post.slug).toBeGreaterThan(0);
        expect(Number.isNaN(Date.parse(post.date)), post.slug).toBe(false);
        expect(post.excerpt.length, post.slug).toBeGreaterThan(0);
        expect(post.readingTime, post.slug).toBeGreaterThan(0);
        expect(post.html, post.slug).toContain('<p>');
      }
    });

    it('uses unique slugs', () => {
      const slugs = POSTS.map((post) => post.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    });

    it('orders posts newest first', () => {
      const dates = POSTS.map((post) => Date.parse(post.date));
      expect(dates).toEqual([...dates].sort((a, b) => b - a));
    });
  });
});
