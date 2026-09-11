import { ExperienceEntry } from '../models/content';

/**
 * Taken from the CV in public/cv.pdf. Roles, companies, years and the line of
 * impact come from that document; nothing is added to it. Only years are
 * recorded because that is the granularity the CV uses.
 */
export const EXPERIENCE: readonly ExperienceEntry[] = [
  {
    company: 'CloudFin',
    title: 'Senior Frontend Web Developer, Team Lead',
    start: '2025',
    end: null,
    impact:
      'Designs and implements new Angular features, troubleshoots issues, and keeps code quality and maintainability improving. Mentors junior developers and promotes Angular practices across the team.',
  },
  {
    company: 'Antaeus Tech Solution',
    title: 'Senior Frontend Web Developer, Team Lead',
    start: '2024',
    end: '2025',
    impact:
      'Ran technical analysis and built web applications with Angular, Nx, Tailwind CSS and PrimeNG, and supported hiring through interviews and technical onboarding.',
  },
  {
    company: 'Netcompany-Intrasoft',
    title: 'Senior Software Engineer',
    start: '2019',
    end: '2024',
    impact:
      'Built features end to end for company products and client projects in React, Angular, React Native and NestJS, including reviews, fixes and mentoring newcomers.',
  },
  {
    company: 'Choes',
    title: 'Senior Frontend Web Developer',
    start: '2018',
    end: '2019',
    impact:
      'Built web applications with Angular and Kendo UI, and delivered tailored sites for the company and its clients.',
  },
  {
    company: 'i2s',
    title: 'Senior Frontend Web Developer',
    start: '2016',
    end: '2018',
    impact:
      'Ran technical analysis and built responsive web applications with Angular and Kendo UI, tailored to client needs.',
  },
  {
    company: 'Code Factory',
    title: 'Web Developer',
    start: '2015',
    end: '2016',
    impact:
      'Implemented websites and web applications with Drupal and Angular, focused on seamless user experiences.',
  },
  {
    company: 'Hellenic Island Services',
    title: 'Web Developer',
    start: '2013',
    end: '2015',
    impact:
      'Built web applications and websites for tourist agencies and hotels, most of them in PHP.',
  },
  {
    company: 'Amalko',
    title: 'Web Developer',
    start: '2012',
    end: '2013',
    impact:
      'Built the company website and ran its social media marketing to grow online presence and engagement.',
  },
  {
    company: 'Kafea SA',
    title: 'Web Developer',
    start: '2008',
    end: '2011',
    impact:
      'Frontend developer on web and mobile applications, most of them on a custom PHP CMS, and the support engineer for IT infrastructure and user training.',
  },
  {
    company: 'EIMmediating LTD',
    title: 'Software Developer',
    start: '2006',
    end: '2008',
    impact:
      'Built database-driven applications with Visual Basic 6 and MS SQL Server.',
  },
];
