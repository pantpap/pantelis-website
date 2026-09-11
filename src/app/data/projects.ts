import { Project } from '../models/content';

/**
 * TODO: replace with real projects.
 *
 * These are placeholders written to exercise the layout, not claims about work
 * that was done. No employer, client, metric or testimonial is invented here.
 * Flip PROJECTS_ARE_PLACEHOLDERS to false once real entries land.
 */
export const PROJECTS_ARE_PLACEHOLDERS = true;

export const PROJECTS: readonly Project[] = [
  {
    slug: 'component-library',
    title: 'Component Library',
    summary: 'A shared Angular component library with design tokens and accessibility baked in.',
    role: 'Frontend lead',
    year: 2025,
    stack: ['Angular', 'TypeScript', 'Tailwind CSS', 'Storybook'],
    category: 'frontend',
    highlights: [
      'Token-driven theming so a brand change is a variable change.',
      'Every component keyboard operable and screen-reader labelled.',
      'Visual regression tests on each pull request.',
    ],
  },
  {
    slug: 'admin-dashboard',
    title: 'Admin Dashboard',
    summary: 'A data-dense operations console built around signals and virtual scrolling.',
    role: 'Frontend engineer',
    year: 2025,
    stack: ['Angular', 'Signals', 'NgRx', 'Chart.js'],
    category: 'frontend',
    highlights: [
      'Virtualised tables that stay smooth past ten thousand rows.',
      'State modelled as signals, with derived values instead of duplicated fields.',
      'Filters that survive a reload through the URL, not local storage.',
    ],
  },
  {
    slug: 'booking-platform',
    title: 'Booking Platform',
    summary: 'An end-to-end booking flow with an Angular client and a NestJS API.',
    role: 'Fullstack engineer',
    year: 2024,
    stack: ['Angular', 'NestJS', 'PostgreSQL', 'Prisma'],
    category: 'fullstack',
    highlights: [
      'One shared TypeScript contract between client and API.',
      'Availability checks that cannot double-book under concurrent requests.',
      'Payment webhooks made idempotent by design.',
    ],
  },
  {
    slug: 'design-tokens-cli',
    title: 'Design Tokens CLI',
    summary: 'A small command line tool that turns a token file into CSS, TypeScript and docs.',
    role: 'Author',
    year: 2024,
    stack: ['Node.js', 'TypeScript'],
    category: 'open source',
    highlights: [
      'One source of truth for colour, type and spacing.',
      'Fails the build when a token drops below its contrast floor.',
      'Zero runtime dependencies.',
    ],
  },
  {
    slug: 'realtime-notifications',
    title: 'Realtime Notifications',
    summary: 'A notification service with WebSocket delivery and an email fallback.',
    role: 'Fullstack engineer',
    year: 2023,
    stack: ['NestJS', 'WebSockets', 'Redis', 'Angular'],
    category: 'fullstack',
    highlights: [
      'Delivery guarantees that survive a dropped socket.',
      'Per-user preferences honoured before anything is sent.',
      'Backpressure handled rather than hoped away.',
    ],
  },
  {
    slug: 'marketing-site',
    title: 'Marketing Site',
    summary: 'A prerendered marketing site scoring in the high nineties on Core Web Vitals.',
    role: 'Frontend engineer',
    year: 2023,
    stack: ['Angular', 'SSR', 'Tailwind CSS'],
    category: 'frontend',
    highlights: [
      'Static HTML per route, readable with JavaScript disabled.',
      'Images sized and lazy loaded, so layout never shifts.',
      'Motion honoured the reduced-motion preference from the first commit.',
    ],
  },
];
