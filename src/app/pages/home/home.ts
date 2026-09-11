import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SeoService } from '../../core/seo/seo.service';
import { SITE } from '../../core/seo/site.config';
import { About } from '../../sections/about/about';
import { Contact } from '../../sections/contact/contact';
import { Experience } from '../../sections/experience/experience';
import { Hero } from '../../sections/hero/hero';
import { Journal } from '../../sections/journal/journal';
import { Skills } from '../../sections/skills/skills';
import { Work } from '../../sections/work/work';

@Component({
  selector: 'app-home',
  imports: [Hero, About, Skills, Work, Experience, Journal, Contact],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  constructor() {
    inject(SeoService).apply({
      title: SITE.name,
      description: SITE.description,
      path: '/',
    });
  }
}
