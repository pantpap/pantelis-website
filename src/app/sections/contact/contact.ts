import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PROFILE } from '../../data/profile';
import { Profile } from '../../models/content';
import { Reveal } from '../../core/motion/reveal.directive';

@Component({
  selector: 'app-contact',
  imports: [Reveal],
  templateUrl: './contact.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  readonly profile = input<Profile>(PROFILE);

  protected readonly mailto = computed(() => {
    const email = this.profile().email;
    if (!email) {
      return null;
    }

    const subject = encodeURIComponent('Work enquiry from your site');
    return `mailto:${email}?subject=${subject}`;
  });
}
