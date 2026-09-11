export type ProjectCategory = 'frontend' | 'fullstack' | 'open source';

export interface ProjectImage {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

export interface Project {
  /** URL segment. Unique, kebab-case. */
  readonly slug: string;
  readonly title: string;
  /** One sentence, shown on the card. */
  readonly summary: string;
  readonly role: string;
  readonly year: number;
  readonly stack: readonly string[];
  readonly category: ProjectCategory;
  /** Three to five bullets for the detail page. */
  readonly highlights: readonly string[];
  readonly links?: {
    readonly live?: string;
    readonly repo?: string;
  };
  readonly image?: ProjectImage;
}

export interface SkillGroup {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly items: readonly string[];
}

export interface ExperienceEntry {
  readonly company: string;
  readonly title: string;
  /** Omitted when the CV does not record it. Nothing here is guessed. */
  readonly location?: string;
  /** ISO date: YYYY or YYYY-MM. */
  readonly start: string;
  /** ISO date, or null while the role is current. */
  readonly end: string | null;
  readonly impact: string;
}

export interface Profile {
  readonly name: string;
  readonly role: string;
  readonly tagline: string;
  readonly location: string;
  readonly intro: readonly string[];
  readonly linkedin: string;
  /** Null until supplied. Nothing here is invented. */
  readonly email: string | null;
  readonly github: string | null;
  readonly cvPath: string | null;
}

export interface BlogPost {
  /** URL segment, derived from the filename. */
  readonly slug: string;
  readonly title: string;
  /** ISO date, YYYY-MM-DD. */
  readonly date: string;
  readonly excerpt: string;
  readonly tags: readonly string[];
  /** Whole minutes, never zero. */
  readonly readingTime: number;
  /** Rendered at build time, never parsed in the browser. */
  readonly html: string;
}
