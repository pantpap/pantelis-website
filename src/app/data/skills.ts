import { SkillGroup } from '../models/content';

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    description: 'Where most of the work happens.',
    items: ['Angular', 'TypeScript', 'RxJS', 'Signals', 'NgRx', 'HTML', 'CSS', 'Tailwind CSS'],
  },
  {
    id: 'backend',
    title: 'Backend',
    description: 'Enough to own a feature end to end.',
    items: ['NestJS', 'Node.js', 'REST APIs', 'Express', 'PostgreSQL'],
  },
  {
    id: 'tooling',
    title: 'Tooling',
    description: 'The parts that keep a codebase shippable.',
    items: ['Git', 'Angular CLI', 'Vite', 'Vitest', 'Jest', 'CI pipelines'],
  },
  {
    id: 'practices',
    title: 'Practices',
    description: 'How the work gets done.',
    items: [
      'Accessibility (WCAG 2.2)',
      'Core Web Vitals',
      'Design systems',
      'Code review',
      'Testing',
    ],
  },
];
