import { ChangeDetectionStrategy, Component } from '@angular/core';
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
export class Home {}
