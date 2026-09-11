import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { EXPERIENCE } from '../../data/experience';
import { ExperienceEntry } from '../../models/content';
import { Reveal } from '../../core/motion/reveal.directive';

@Component({
  selector: 'app-experience',
  imports: [Reveal],
  templateUrl: './experience.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Experience {
  /** Defaults to the real data; overridable so tests can drive both states. */
  readonly entries = input<readonly ExperienceEntry[]>(EXPERIENCE);

  /** The CV records years; a month is shown only when the data carries one. */
  protected label(value: string): string {
    const [year, month] = value.split('-');
    if (!month) {
      return year;
    }

    const date = new Date(Number(year), Number(month) - 1);
    return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  }
}
