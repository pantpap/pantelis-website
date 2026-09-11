import { Profile } from '../models/content';

// TODO(T15): email, github and cvPath stay null until Pantelis supplies them.
export const PROFILE: Profile = {
  name: 'Pantelis Papasavvas',
  role: 'Frontend Engineer',
  tagline: 'I build fast, accessible interfaces in Angular, and the NestJS services behind them.',
  location: 'Athens, Greece',
  intro: [
    'I work at the front of the stack, where an interface either earns a visitor’s patience or loses it. Most of that work is Angular: components, state, routing, and the performance budget that keeps it all honest.',
    'When a feature needs a service behind it, I write it in NestJS rather than waiting for someone else to. That makes me useful across a feature rather than only at its edge.',
  ],
  linkedin: 'https://www.linkedin.com/in/pantelis-papasavvas/',
  email: null,
  github: null,
  cvPath: null,
};
