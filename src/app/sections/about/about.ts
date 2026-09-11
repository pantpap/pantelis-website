import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROFILE } from '../../data/profile';
import { SKILL_GROUPS } from '../../data/skills';
import { Reveal } from '../../core/motion/reveal.directive';
import { Marquee } from '../../ui/marquee/marquee';

@Component({
  selector: 'app-about',
  imports: [Marquee, Reveal],
  templateUrl: './about.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class About {
  protected readonly profile = PROFILE;
  protected readonly marqueeItems = SKILL_GROUPS.flatMap((group) => group.items).slice(0, 12);
}
