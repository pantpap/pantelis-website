# Spec: Pantelis Papasavvas — Personal Site

Status: **awaiting approval** (Phase 1 of spec-driven development)
Owner: Pantelis Papasavvas
Last updated: 2026-09-11

## Scope check

One capability: a single static marketing site for one person. No capability map needed — the
sections share one content model, one design system and one deployment artifact, and none of them
ships or is verified independently.

## Objective

A personal site that makes a hiring manager or tech lead say "this person builds polished frontends"
within ten seconds, and gives them a reason to make contact within sixty.

**Primary user:** recruiters and engineering leads in Greece and the EU, mostly on desktop, often
skimming with twenty other tabs open.
**Secondary user:** peer developers arriving from LinkedIn or GitHub.

**Positioning:** frontend engineer specialising in Angular, comfortable across the stack with NestJS.
The site itself is the strongest work sample, so craft, performance and accessibility are part of the
message, not decoration.

**Success looks like:**

- A visitor can identify the role, stack and location without scrolling.
- The site is fully responsive: every section is usable and looks deliberate from a 320px
  phone to a 2560px desktop, in portrait and landscape.
- Every project is reachable at its own URL and renders without JavaScript.
- The site scores 95+ on Lighthouse performance, accessibility, best practices and SEO.
- Adding a project or a blog post means editing one data file or dropping in one markdown file.

## Tech Stack

| Concern | Choice | Note |
|---|---|---|
| Framework | Angular 22, standalone, signals, zoneless where the default allows | already scaffolded |
| Styling | Tailwind CSS v4 via PostCSS, design tokens as CSS custom properties | already scaffolded |
| Rendering | `@angular/ssr` in prerender-only mode (`outputMode: 'static'`) | **new dependency, needs approval** |
| Markdown | `marked` as a devDependency, run at build time only | **new dependency, needs approval** |
| Tests | Vitest via `@angular/build:unit-test` with jsdom | already scaffolded |
| Formatting | Prettier 3 with the existing `.prettierrc` | already scaffolded |
| Fonts | Google Fonts, self-hosted at build time if the request count matters | |
| Animation | CSS transitions plus IntersectionObserver. No GSAP, no animation library | |

Nothing else gets added without asking. The runtime bundle carries no markdown parser, no icon
package and no UI kit.

## Commands

```
Install:   npm ci
Dev:       npm start                      # ng serve, http://localhost:4200
Content:   npm run content                # markdown -> generated TS, runs as prebuild/prestart
Build:     npm run build                  # prerenders every route to static HTML
Test:      npm test                       # vitest, single run
Test watch: npm test -- --watch
Format:    npx prettier --write .
Preview:   npx http-server dist/personal-web-site1/browser
```

## Project Structure

```
content/posts/            Markdown blog posts, one file per post, YAML-ish frontmatter
scripts/build-content.mjs Build-time markdown -> src/app/data/posts.generated.ts
src/app/
  core/                   Layout shell, theme service, SEO service, reveal directive, cursor
  sections/               Home page sections: hero, about, skills, work, experience, journal, contact
  pages/                  Routed pages: home, work-detail, blog-list, blog-detail, not-found
  ui/                     Reusable primitives: button, tag, marquee, section-heading
  data/                   Typed content: profile.ts, projects.ts, experience.ts, skills.ts
  models/                 Interfaces for the above
src/styles.css            Tailwind import, design tokens, base typography
public/                   favicon, og image, cv.pdf, project images
SPEC.md                   This file
tasks/plan.md             Phase 2 output
tasks/todo.md             Phase 3 output
```

## Design System

Grounded in the ui-ux-pro-max database: product type Portfolio/Personal (primary style Motion-Driven
plus Minimalism), landing pattern Portfolio Grid, style Dark Mode. Visual direction is taken from the
Alaia template as a reference only — no markup, CSS or assets are copied from it.

### Colour tokens

Dark is the default. Light exists behind a toggle and is a real palette, not an inversion.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#0B0D10` | `#F4F2EC` | page ground |
| `--surface` | `#14181D` | `#FFFFFF` | cards |
| `--surface-2` | `#1C2128` | `#EAE7DE` | raised cards, hover |
| `--line` | `rgba(237,238,241,.10)` | `rgba(20,24,29,.10)` | hairlines |
| `--text` | `#EDEEF1` | `#14181D` | body copy |
| `--muted` | `#99A1AC` | `#545C66` | secondary copy |
| `--faint` | `#5C6470` | `#7A8089` | large numerals and meta only, never body text |
| `--accent` | `#D6A84C` | `#8A6A22` | brass: links, CTA, active state |
| `--accent-ink` | `#0B0D10` | `#F4F2EC` | text on accent |
| `--accent-2` | `#3FA08C` | `#186B56` | teal: tags, secondary signal |

Brass carries the personality, teal carries meaning (stack tags). Every pair above clears 4.5:1 for
body text and 3:1 for large text in both themes, and that gets verified, not assumed. The light
`--faint` was darkened from `#8A8F97` to `#7A8089` during Task 1 because the original measured 2.9:1
against the light background, below the 3:1 floor for large text.

### Typography

- **Display:** Fraunces (variable, optical size axis) — editorial serif for headings and the hero.
- **Body:** Manrope 400/500/700 — geometric sans, high legibility at small sizes.
- **Mono:** JetBrains Mono 400/500 uppercase with wide tracking — eyebrows, dates, tags, numerals.

The mono face is the one deliberate move away from the reference: it reads engineer rather than
creative studio. If you want more distance from Alaia, swapping Fraunces for Instrument Serif is a
one-token change.

Scale: body 16px minimum, line-height 1.6 for prose. Hero clamps between 3rem and 7rem. Headings
carry tight tracking and a 0.95 line-height; body never does.

### Layout and motion

- Vertical scroll site. Sticky slim header, section eyebrows numbered `01`–`07`, generous whitespace.
- Section order on the home page: Hero → About → Skills → Work → Experience → Journal → Contact.
- Reveal on scroll: opacity and 16px translate, 600ms, staggered 60ms per child, via one
  IntersectionObserver directive. Fires once, never reverses.
- One marquee band of stack keywords between About and Work, CSS keyframes, paused on hover.
- Custom cursor dot and ring, enabled only under `(pointer: fine)`, never replacing native focus.
- `prefers-reduced-motion: reduce` disables reveal, marquee and cursor, and renders the final state
  immediately. This is a hard requirement, not a nicety.

### Cursor hover state

Status: **done** (2026-12-16)

**Objective:** the outer ring grows over anything clickable, so a visitor can tell there is an action
there.

**Behaviour**

- Interactive means `a, button, [role="button"], input, select, textarea, summary`, including any
  element nested inside one.
- Over an interactive element the ring scales from 40px to 60px (1.5x) with the existing 300ms
  ease-out. It returns to 40px on leaving.
- The dot keeps its size and stays visible, so the exact click point is never lost.
- The ring stays centred on the pointer while scaled, anywhere in the viewport.
- The ring resets when the element under the pointer disappears, such as after a route change, no
  later than the next time the pointer enters a non-interactive element.
- The existing gates are unchanged: fine pointer only, off under reduced motion, focus ring untouched.

**Implementation constraint:** position the dot and ring with the CSS `translate` property, not
`transform`. Tailwind v4 `scale-*` sets the separate `scale` property, which is applied outside
`transform` and therefore multiplies the pointer offset, throwing the ring away from the pointer.

**Files:** `src/app/core/motion/cursor.ts`, `cursor.html`, `cursor.spec.ts`. No new dependencies.

**Done when**

- Unit tests cover: grow on a link, grow on a child of a link, reset on leaving, reset without a
  `pointerout`, listeners removed on destroy.
- In a real browser at 1440px, the centre of the scaled ring is within 1px of the pointer once the
  transition settles, checked near the top left and the bottom right.
- `npm test` and `npm run build` pass.

### Responsive behaviour

Full responsiveness is a requirement, not a finishing touch. The site is built mobile-first: the base
styles target the narrowest screen and every breakpoint adds, never repairs.

**Breakpoints** (Tailwind v4 defaults, no custom ones without asking):

| Name | Width | Layout shift |
|---|---|---|
| base | 320–639px | single column, stacked nav, hero type at its floor |
| `sm` | 640px | two-column cards where content allows |
| `md` | 768px | inline header nav replaces the mobile menu, two-column about |
| `lg` | 1024px | three-column work grid, side-by-side experience timeline |
| `xl` | 1280px | content container caps at 1200px, margins grow |
| `2xl` | 1536px+ | container stays capped, whitespace absorbs the rest |

**Rules**

- Fluid typography with `clamp()` between a mobile floor and a desktop ceiling. No breakpoint-stepped
  font sizes for headings.
- Containers use `max-width` plus fluid padding. No fixed pixel widths and no fixed heights on
  anything that holds text.
- The work grid collapses three columns to two to one. Cards never shrink below a readable measure.
- Header navigation becomes a full-screen overlay menu below `md`, opened by a 44×44px button,
  closable with Escape, with focus trapped while open and returned to the trigger on close.
- Touch targets are at least 44×44px with 8px of separation on coarse pointers.
- The custom cursor and any hover-only affordance are disabled under `(pointer: coarse)`. Nothing is
  reachable by hover alone.
- Images carry explicit width and height, `srcset` where more than one size is worth shipping, and
  `loading="lazy"` below the fold.
- Long content that cannot wrap, such as code blocks and the stack marquee, scrolls inside its own
  container. The page body never scrolls horizontally.
- Respect `100dvh` rather than `100vh` so mobile browser chrome does not clip the hero, and apply
  `env(safe-area-inset-*)` padding on notched devices.
- Landscape phones at 640×360 are a tested case, not an afterthought.

## Content model

```ts
// src/app/models/project.ts
export interface Project {
  slug: string;          // url segment, unique, kebab-case
  title: string;
  summary: string;       // one sentence, shown on the card
  role: string;          // 'Frontend lead', 'Fullstack'
  year: number;
  stack: string[];       // 'Angular', 'NestJS', 'ngrx'
  category: ProjectCategory;
  highlights: string[];  // 3-5 bullets for the detail page
  links?: { live?: string; repo?: string };
  image?: { src: string; alt: string; width: number; height: number };
}
```

Projects, experience and skills live in typed `src/app/data/*.ts` files. Blog posts live as markdown
in `content/posts/` and are converted at build time into a generated TypeScript module, so no
markdown parser reaches the browser.

**Placeholder policy:** projects ship as realistic placeholders marked with a single
`// TODO: replace with real projects` at the top of the data file. No invented employers, no invented
metrics, no fake client logos. Experience entries stay empty until you supply the real titles and
dates.

## Code Style

```ts
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Project } from '../../models/project';

@Component({
  selector: 'app-project-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-card.html',
})
export class ProjectCard {
  readonly project = input.required<Project>();
}
```

- Standalone components only, `OnPush` everywhere, signal inputs over `@Input()`.
- Class names without a suffix (`ProjectCard`, not `ProjectCardComponent`), matching the Angular 22
  scaffold already in this repo.
- Separate `.html` files. Inline templates only under ten lines.
- Tailwind utilities in templates for layout; design tokens as CSS variables for colour and type.
  Raw hex values never appear in a component.
- Semantic elements first: `header`, `nav`, `main`, `section`, `article`, `footer`.
- Single quotes, 100 character width, Prettier decides everything else.

## Testing Strategy

Vitest with jsdom, tests colocated as `*.spec.ts`. This is a content site, so tests target the parts
that silently rot, not a coverage percentage.

| Level | What it covers |
|---|---|
| Data | Slugs are unique and kebab-case, every project has a summary and stack, dates parse |
| Directive | Reveal directive adds its class on intersection and stays inert under reduced motion |
| Service | Theme service persists the choice and honours the system preference on first visit |
| Component | Each section renders its data: card counts, headings, links, alt text present |
| Routing | Every project and post slug resolves, unknown slugs render the 404 page |
| Responsive | Manual pass at each breakpoint per task, plus a mobile-menu test for open, Escape and focus return |

The Definition of Done for every task: tests pass, `npm run build` succeeds, the affected section
verified in the browser at 320px, 375px, 768px, 1024px and 1440px.

## Boundaries

**Always**

- Run `npm test` and `npm run build` before calling a task done.
- Build mobile-first and verify every new section at 320px, 375px, 768px, 1024px and 1440px
  before it is considered done.
- Keep contrast at 4.5:1 for body text in both themes and verify it.
- Give every image explicit width and height, and real alt text.
- Honour `prefers-reduced-motion` in anything that moves.
- Keep keyboard focus visible and the tab order matching the visual order.

**Ask first**

- Adding any npm dependency beyond `@angular/ssr` and `marked`.
- Changing the colour tokens, the font stack or the section order.
- Writing biographical claims, job titles, dates or metrics not supplied by you.
- Any git commit, branch or push.
- Touching `angular.json` build budgets.

**Never**

- Copy markup, CSS, JavaScript or images from the Alaia template or any other commercial theme.
- Invent employers, clients, testimonials or numbers.
- Commit a CV, a photo or an email address you have not handed over for that purpose.
- Ship emoji as icons, or remove a focus ring.

## Success Criteria

1. `npm run build` emits prerendered HTML for `/`, every `/work/:slug`, `/blog`, every `/blog/:slug`
   and a 404 page.
2. Lighthouse on the production build: performance, accessibility, best practices and SEO all 95+.
3. Largest Contentful Paint under 2.0s on a simulated 4G connection, Cumulative Layout Shift under
   0.1, initial JavaScript transfer under 200kB.
4. Keyboard-only traversal reaches every link, control and the theme toggle, with a visible focus
   indicator at all times.
5. With JavaScript disabled, every page still shows its full text content.
6. No horizontal scrollbar at 320px, 375px, 768px, 1024px, 1440px and 2560px, in portrait and
   landscape. No content is clipped, overlapped or unreachable at any of them.
7. `npm test` passes with zero skipped tests.
8. Adding a blog post requires creating one markdown file and nothing else.
9. axe-core reports zero critical or serious violations on the home page in both themes.

## Open Questions

These block specific tasks, not the whole build. Placeholders go in until you answer.

1. **Contact email** for the mailto link and the footer.
2. **GitHub username** for the profile link.
3. **CV PDF** — send the file and I will place it at `public/cv.pdf`.
4. **Experience timeline** — companies, titles, dates and one line of impact each. CloudFin is the
   only current role I could read from your public LinkedIn.
5. **Headshot** — you said no photo for now. The About section is designed to work without one, so
   this stays open rather than blocking.
6. **Domain** — affects `base href` and the canonical URLs only, needed before the first deploy.
7. **First blog post** — the journal ships with one placeholder post so the plumbing is testable.

## Next phase

On approval: Phase 2 writes `tasks/plan.md` with the dependency graph and build order, Phase 3 writes
`tasks/todo.md` with sized tasks, Phase 4 implements them one at a time.
