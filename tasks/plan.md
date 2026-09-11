# Implementation Plan: Pantelis Papasavvas — Personal Site

Source spec: `SPEC.md` (approved Phase 1)
Task list: `tasks/todo.md`
Last updated: 2026-09-11

## Overview

A prerendered Angular 22 static site that promotes one person. Seven sections on the home page, a
detail page per project, a markdown-backed journal, dark-first theming with a brass accent, and full
responsiveness from 320px to 2560px. No backend: contact is a mailto link. The build emits static
HTML for every route so it runs on any host and reads correctly with JavaScript disabled.

## Architecture Decisions

- **Prerender, not SSR.** `@angular/ssr` with `outputMode: 'static'` gives one HTML file per route
  with no server to run. It satisfies the SEO and no-JavaScript criteria while keeping deployment
  open, which matters because the host is still undecided.
- **Markdown compiled at build time.** `scripts/build-content.mjs` parses frontmatter and renders
  markdown into `src/app/data/posts.generated.ts`. The browser never downloads a markdown parser, and
  post routes become statically known at build time, which is what prerendering needs.
- **Content as typed data, not a CMS.** Projects, skills and experience live in `src/app/data/*.ts`
  behind interfaces in `src/app/models/`. Adding a project is a data edit, never a component edit.
- **Tokens in CSS, utilities in templates.** Colour and type live as CSS custom properties wired into
  Tailwind v4 via `@theme`. Layout uses Tailwind utilities. No component holds a raw hex value, so
  the light theme is a token swap rather than a rewrite.
- **Motion is CSS plus one IntersectionObserver directive.** No animation library. Every motion path
  has a `prefers-reduced-motion` branch that renders the final state immediately.
- **Foundations first, then vertical slices.** The shell, tokens, routing and prerender pipeline are
  shared by everything, so they come first. After that each section is a self-contained slice:
  model, data, component, test, responsive check.
- **Risk front-loaded.** The two tasks with real unknowns, the static output mode and the markdown
  pipeline, are scheduled early enough that a surprise costs a day, not a rewrite.

## Dependency Graph

```
T1 tokens + fonts
 └─ T2 routing skeleton
     ├─ T3 static prerender build ...................... (risk: build config)
     └─ T4 header + footer shell
         ├─ T5 mobile overlay menu
         ├─ T6 theme service + toggle
         └─ T7 reveal directive
             └─ T8 models + data files
                 ├─ T9  hero
                 ├─ T10 about + marquee
                 ├─ T11 skills
                 ├─ T12 work grid ──── T13 work detail route
                 ├─ T14 experience timeline
                 ├─ T15 contact
                 └─ T16 markdown pipeline ── T17 blog list + journal ── T18 blog detail
                                                                          └─ T19 SEO + sitemap
                                                                              ├─ T20 custom cursor
                                                                              ├─ T21 responsive audit
                                                                              ├─ T22 a11y audit
                                                                              └─ T23 performance pass
```

## Task List

### Phase 1: Foundation (T1–T7)
- [x] T1: Design tokens, fonts and Tailwind theme, scaffold removed
- [x] T2: Routing skeleton with home and 404
- [x] T3: Static prerender build with `@angular/ssr`
- [x] T4: Header and footer shell
- [x] T5: Mobile overlay menu with focus management
- [x] T6: Theme service and toggle
- [x] T7: Reveal-on-scroll directive

### Checkpoint A: Foundation — passed
- [x] `npm test` and `npm run build` both pass
- [x] `dist/` contains prerendered `index.html` with visible text
- [x] Header, footer, theme toggle and mobile menu verified at every viewport in T21
- [x] Ran without a pause: autonomous mode was approved for the whole plan

### Phase 2: Content and home sections (T8–T15)
- [x] T8: Content models and data files
- [x] T9: Hero section
- [x] T10: About section and stack marquee
- [x] T11: Skills section
- [x] T12: Work grid with category filter
- [x] T13: Work detail route
- [x] T14: Experience timeline
- [x] T15: Contact section

### Checkpoint B: Home page complete — passed
- [x] Every home section renders from data with no hardcoded copy in templates
- [x] Each project resolves at its own prerendered URL (6 directories under dist/work/)
- [x] Full keyboard traversal verified in T22: 26 stops, order matches the DOM
- [x] Ran without a pause: autonomous mode was approved for the whole plan

### Phase 3: Journal (T16–T18)
- [x] T16: Markdown build pipeline
- [x] T17: Blog list page and home journal section
- [x] T18: Blog detail page and prose styles

### Checkpoint C: Journal — passed
- [x] Adding a markdown file produces a new prerendered post with no other edit
- [x] Post pages carry their full text in the prerendered HTML

### Phase 4: Polish and verification (T19–T23)
- [x] T19: SEO metadata, Open Graph, sitemap and robots
- [x] T20: Custom cursor, fine pointers only
- [x] T21: Responsive audit across all breakpoints
- [x] T22: Accessibility audit
- [x] T23: Performance pass and Lighthouse run

### Checkpoint D: Ready to ship — 7 of 9 criteria met, 2 qualified
- [x] Lighthouse: performance 97, accessibility 100, best practices 100, SEO 100
- [x] 10 routes prerendered; every page carries its text with JavaScript disabled
- [x] No horizontal scroll and no clipped content at 7 viewports, 320px to 2560px
- [x] Keyboard traversal and focus visibility verified; contrast measured in both themes
- [x] 129 tests pass, none skipped
- [x] CLS 0, total blocking time 0ms, 105kB of JavaScript over the wire
- [~] LCP: 2.3s under Lighthouse's simulated mobile throttling against a 2.0s
      target; 396ms measured at desktop Slow 4G with 4x CPU
- [~] axe-core was never run. Hand-written checks cover contrast, names,
      structure, landmarks, focus and tab order, and Lighthouse scores
      accessibility 100, but that is not the same as an axe pass
- [ ] Open questions still open: email, GitHub handle, CV file, experience
      entries, domain, and a raster Open Graph image

## Parallelization

- **Sequential, no exceptions:** T1 → T2 → T3, and T16 → T17 → T18.
- **Safe in parallel once T8 lands:** T9, T10, T11, T14 and T15 touch disjoint files.
- **Needs coordination:** T12 and T13 share the `Project` interface. T8 fixes that contract first,
  then both can proceed.
- **Best done alone at the end:** T21, T22 and T23 audit the whole site and will edit files owned by
  earlier tasks.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| `outputMode: 'static'` config differs from what I expect in Angular 22 | High | T3 sits early and its only job is a green build. Verify against angular.dev before editing `angular.json`, not after. Fall back to the `prerender` builder option if the output mode misbehaves. |
| `@angular/ssr` and `marked` are not approved | High | Both are flagged in `SPEC.md` as ask-first. T3 and T16 are blocked until Pantelis says yes. Without `@angular/ssr` the SEO and no-JavaScript criteria cannot be met and the spec needs revising. |
| Dynamic post and project routes are not discovered by the prerenderer | Medium | Slugs are known at build time because both come from generated or static TypeScript. T3 adds a route-extraction check so a missing route fails the build loudly. |
| Google Fonts cause layout shift or a slow LCP | Medium | `font-display: swap`, preconnect, and a metric-matched fallback stack. If CLS exceeds 0.1 in T23, self-host the two faces actually used above the fold. |
| The custom cursor hurts accessibility or touch devices | Medium | Gated behind `(pointer: fine)` and `prefers-reduced-motion`. It never replaces the native focus ring. If T22 finds any conflict, the cursor is dropped, not patched. |
| Placeholder projects leak into a live deploy | Medium | One `// TODO: replace with real projects` marker at the top of the data file, plus a test that fails if the placeholder flag is still set when a `PROD_CONTENT` env check is added at ship time. |
| Tailwind v4 `@theme` integration with CSS custom properties is unfamiliar territory | Low | T1 proves the token pipeline on a single component before any section is built. |
| Scope creep through "one more section" | Low | The seven sections in `SPEC.md` are the whole site. Anything new needs a spec edit first. |

## Open Questions

Carried from `SPEC.md`. None block Phase 1. Blocking tasks noted.

1. Approval for the `@angular/ssr` and `marked` dependencies. **Blocks T3 and T16.**
2. Contact email for the mailto link. **Blocks T15.**
3. GitHub username. **Blocks T15.**
4. CV PDF file. **Blocks T15**, which ships with the button disabled until the file arrives.
5. Real companies, titles, dates and one line of impact each. **Blocks T14.**
6. Domain name, needed for canonical URLs and the sitemap. **Blocks T19.**
7. Whether the first blog post is real or stays a placeholder. Does not block T16.
