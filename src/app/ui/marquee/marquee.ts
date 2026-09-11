import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Decorative scrolling band. Hidden from assistive technology: the words it
 * shows appear elsewhere on the page as real content.
 */
@Component({
  selector: 'app-marquee',
  templateUrl: './marquee.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Marquee {
  readonly items = input.required<readonly string[]>();
  /** Seconds for one full pass. Longer reads calmer. */
  readonly duration = input(38);
}
