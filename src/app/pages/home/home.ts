import { ChangeDetectionStrategy, Component } from '@angular/core';
import { About } from '../../sections/about/about';
import { Hero } from '../../sections/hero/hero';
import { Skills } from '../../sections/skills/skills';
import { Work } from '../../sections/work/work';

@Component({
  selector: 'app-home',
  imports: [Hero, About, Skills, Work],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
